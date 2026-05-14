import { useId, useEffect, useRef, useState } from 'react';
import { useQuote } from '../context/QuoteContext.jsx';
import FieldHelpDialog from './FieldHelpDialog.jsx';
import { getFieldHelp } from '../data/fieldHelp.js';

// ─── ease-out-quart 빠른 스크롤 (반응 즉시 + 짧은 애니메이션) ───
function smoothScrollTo(targetY, duration = 220) {
  const startY = window.scrollY;
  const delta = targetY - startY;
  if (Math.abs(delta) < 2) return;
  const startTime = performance.now();
  const easeOutQuart = t => 1 - Math.pow(1 - t, 4);

  function step(now) {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);
    window.scrollTo(0, startY + delta * easeOutQuart(t));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ─── Segmented control (radio group) ─────────────────
export function Segmented({ name, value, onChange, options }) {
  return (
    <div className="segmented">
      {options.map(opt => {
        const id = `${name}-${opt.value}`;
        return (
          <span key={opt.value}>
            <input
              type="radio"
              id={id}
              name={name}
              value={opt.value}
              checked={String(value) === String(opt.value)}
              onChange={() => onChange(opt.value)}
            />
            <label htmlFor={id}>{opt.label}</label>
          </span>
        );
      })}
    </div>
  );
}

// ─── Number input with optional unit ─────────────────
export function NumInput({ value, onChange, step = 1, min, max, unit, width }) {
  return (
    <span className="input-with-unit">
      <input
        type="number"
        className="num-input"
        value={value}
        step={step}
        min={min}
        max={max}
        style={width ? { width } : undefined}
        onChange={e => {
          const v = e.target.value;
          if (v === '') {
            onChange(0);
            return;
          }
          const n = Number(v);
          onChange(Number.isFinite(n) ? n : 0);
        }}
      />
      {unit && <span className="unit">{unit}</span>}
    </span>
  );
}

// ─── Switch (toggle) ─────────────────────────────────
export function Switch({ checked, onChange }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="switch-slider" />
    </label>
  );
}

// ─── Check row (labeled checkbox card) ───────────────
export function CheckRow({ label, meta, checked, onChange }) {
  return (
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span>{label}</span>
      {meta && <span className="check-meta">{meta}</span>}
    </label>
  );
}

// ─── Field row (label + control) ─────────────────────
// gerberKey: state 키. 거버 업로드로 자동 채워졌다면 "거버 자동" 배지 표시.
// helpKey: fieldHelp 데이터 키. 있으면 ⓘ 아이콘 → 상세 도움말 모달.
export function Field({ label, opt, req, ai, gerberKey, helpKey, hint, stack, children }) {
  const quote = useQuoteSafe();
  const gerberAuto = gerberKey && quote?.isGerberAuto?.(gerberKey);
  const [helpOpen, setHelpOpen] = useState(false);
  const hasHelp = !!(helpKey && getFieldHelp(helpKey));
  return (
    <div className={'field-row' + (stack ? ' stack' : '') + (gerberAuto ? ' gerber-auto' : '')}>
      <span className="field-label">
        <span className="field-label-main">
          {label}
          {hasHelp && (
            <button
              type="button"
              className="help-icon"
              onClick={() => setHelpOpen(true)}
              aria-label={`${label} 설명`}
              title="설명 보기"
            >ⓘ</button>
          )}
          {req && <span className="req">●</span>}
          {ai && <span className="ai">{ai}</span>}
          {gerberAuto && <span className="gerber-badge">거버 자동</span>}
        </span>
        {opt && <span className="opt">{opt}</span>}
      </span>
      <div>
        {children}
        {hint && <div className="field-hint">{hint}</div>}
      </div>
      {hasHelp && helpOpen && (
        <FieldHelpDialog helpKey={helpKey} onClose={() => setHelpOpen(false)} />
      )}
    </div>
  );
}

// Quote context를 옵션처럼 안전하게 (Provider 밖에서도 안 깨지게)
function useQuoteSafe() {
  try { return useQuote(); } catch { return null; }
}

// ─── AI suggestion card ──────────────────────────────
export function AICard({ html, children }) {
  return (
    <div className="ai-card">
      <div className="ai-icon">AI</div>
      {html ? (
        <div className="ai-content" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div className="ai-content">{children}</div>
      )}
    </div>
  );
}

// ─── Step wrapper ────────────────────────────────────
export function Step({ n, title, sub, statusText, statusSet, isOpen, onToggle, activeFlow, children }) {
  const ref = useRef(null);
  const wasOpen = useRef(isOpen);

  // 열릴 때마다 스텝이 화면 중앙에 오도록 부드럽게 스크롤
  useEffect(() => {
    if (isOpen && !wasOpen.current && ref.current) {
      // 레이아웃이 펼쳐진 후 측정하도록 두 프레임 대기 (body 애니메이션 종료 시점)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const topbarHeight = 64;
        // step 중앙이 viewport 중앙 (단, topbar 영역 제외)에 오도록
        const visibleH = window.innerHeight - topbarHeight;
        const targetCenterY = topbarHeight + visibleH / 2;
        const stepCenterY = rect.top + rect.height / 2;
        const delta = stepCenterY - targetCenterY;
        // step이 viewport보다 크면 상단을 topbar 바로 아래에
        if (rect.height > visibleH - 40) {
          const topAlign = window.scrollY + rect.top - topbarHeight - 12;
          smoothScrollTo(topAlign);
        } else {
          smoothScrollTo(window.scrollY + delta);
        }
      }));
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  return (
    <div
      ref={ref}
      className={'step' + (isOpen ? ' open' : '') + (activeFlow ? ' active-flow' : '')}
    >
      <div className="step-header" onClick={onToggle}>
        <div className="step-num">{n}</div>
        <div className="step-title">
          {title} <span className="step-sub">{sub}</span>
          {activeFlow && <span className="active-chip">{activeFlow} 공정</span>}
        </div>
        <div className={'step-status' + (statusSet ? ' set' : '')}>{statusText}</div>
        <div className="step-chevron">⌄</div>
      </div>
      <div className="step-body">{children}</div>
    </div>
  );
}

// ─── Conditional block ───────────────────────────────
export function Conditional({ show, children }) {
  if (!show) return null;
  return <div className="conditional">{children}</div>;
}

// ─── Hover hint (작은 ⓘ + 마우스 호버 시 툴팁) ────────
export function HoverHint({ text, label = 'ⓘ' }) {
  if (!text) return null;
  return (
    <span className="hover-hint">
      <span className="hover-hint-trigger">{label}</span>
      <span className="hover-hint-tip">{text}</span>
    </span>
  );
}
