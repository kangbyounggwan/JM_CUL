import { useId } from 'react';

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
export function Field({ label, opt, req, ai, hint, stack, children }) {
  return (
    <div className={'field-row' + (stack ? ' stack' : '')}>
      <span className="field-label">
        {label}
        {opt && <span className="opt">{opt}</span>}
        {req && <span className="req">●</span>}
        {ai && <span className="ai">{ai}</span>}
      </span>
      <div>
        {children}
        {hint && <div className="field-hint">{hint}</div>}
      </div>
    </div>
  );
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
  return (
    <div className={'step' + (isOpen ? ' open' : '') + (activeFlow ? ' active-flow' : '')}>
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
