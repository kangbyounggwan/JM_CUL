import { useState } from 'react';
import { useQuote } from '../context/QuoteContext.jsx';
import { parseRawSize } from '../utils/layout.js';

const VIEW_TABS = [
  { v: 'all',   label: '전체' },
  { v: 'panel', label: '원판 → 판넬' },
  { v: 'kit',   label: '판넬 → 킷트' },
];

const KIT_MODES = [
  { v: 'auto',    label: '자동' },
  { v: 'normal',  label: '정방향' },
  { v: 'rotated', label: '역방향' },
  { v: 'mixed',   label: '혼합' },
];

// ─── Pure-rect SVG of a single packing layout (no nesting) ─────
function FlatSvg({ containerW, containerH, guide, items, labelW, labelH }) {
  const innerW = containerW - 2 * guide;
  const innerH = containerH - 2 * guide;
  const fontSize = Math.max(20, containerW * 0.022);

  return (
    <svg
      className="viz-svg"
      viewBox={`-32 -32 ${containerW + 64} ${containerH + 64}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <rect x={0} y={0} width={containerW} height={containerH}
        fill="#ffffff" stroke="#1d1d1f" strokeWidth={2}
        vectorEffect="non-scaling-stroke" />
      {guide > 0 && (
        <rect x={guide} y={guide} width={innerW} height={innerH}
          fill="none" stroke="#0066cc" strokeWidth={1}
          strokeDasharray="12 8" vectorEffect="non-scaling-stroke" opacity={0.5} />
      )}
      {items.map((k, i) => {
        const isRot = k.orient === 'rotated';
        return (
          <rect key={i}
            x={k.x} y={k.y} width={k.w} height={k.h}
            fill={isRot ? '#fde8ed' : '#e8f1fe'}
            stroke={isRot ? '#d93149' : '#0066cc'}
            strokeWidth={0.8} strokeOpacity={0.7}
            vectorEffect="non-scaling-stroke" />
        );
      })}
      <text x={containerW / 2} y={-12} textAnchor="middle"
        fontSize={fontSize} fill="#6e6e73" fontFamily="inherit">{labelW}</text>
      <text x={-12} y={containerH / 2} textAnchor="end" dominantBaseline="middle"
        fontSize={fontSize} fill="#6e6e73" fontFamily="inherit"
        transform={`rotate(-90 -12 ${containerH / 2})`}>{labelH}</text>
    </svg>
  );
}

// ─── Combined SVG: panels nested in raw, kits nested in each panel ─────
function CombinedSvg() {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  const panelInRaw = derived.panelInRaw;
  const kitInPanel = derived.kitInPanel;
  const panelGuide = derived.effectivePanelGuide;
  const fontSize = Math.max(20, raw.w * 0.022);

  if (!panelInRaw) return <div className="viz-empty">판넬 사이즈 미입력</div>;

  const panelInnerW = raw.w - 2 * panelGuide;
  const panelInnerH = raw.h - 2 * panelGuide;

  return (
    <svg
      className="viz-svg viz-svg-large"
      viewBox={`-32 -32 ${raw.w + 64} ${raw.h + 64}`}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Raw outline */}
      <rect x={0} y={0} width={raw.w} height={raw.h}
        fill="#fbfbfd" stroke="#1d1d1f" strokeWidth={2}
        vectorEffect="non-scaling-stroke" />

      {/* Panel-level guide */}
      {panelGuide > 0 && (
        <rect x={panelGuide} y={panelGuide} width={panelInnerW} height={panelInnerH}
          fill="none" stroke="#0066cc" strokeWidth={1}
          strokeDasharray="12 8" vectorEffect="non-scaling-stroke" opacity={0.4} />
      )}

      {/* Each panel + its kits (rotated panels rotate the kit pattern to fit) */}
      {panelInRaw.best.kits.map((panel, i) => {
        const panelNormal = Math.abs(panel.w - state.panelW) < 0.5;
        const baseKits = kitInPanel ? kitInPanel.best.kits : [];
        // For rotated panels, transform kit coords: (x,y,w,h) → (panelW - y - h, x, h, w)
        // (panel.h is panelW in rotated panel; panel.w is panelH)
        const kitsToDraw = panelNormal
          ? baseKits
          : baseKits.map(k => ({
              x: panel.w - k.y - k.h,
              y: k.x,
              w: k.h,
              h: k.w,
              orient: k.orient,
            }));
        return (
          <g key={i} transform={`translate(${panel.x}, ${panel.y})`}>
            <rect width={panel.w} height={panel.h}
              fill={panelNormal ? '#eaf2fe' : '#fbdde4'}
              stroke={panelNormal ? '#0066cc' : '#d93149'}
              strokeWidth={1.5} strokeOpacity={0.85}
              vectorEffect="non-scaling-stroke" />
            {kitsToDraw.map((kit, ki) => {
              const isKitRot = kit.orient === 'rotated';
              return (
                <rect key={ki}
                  x={kit.x} y={kit.y} width={kit.w} height={kit.h}
                  fill={isKitRot ? '#fde8ed' : '#ffffff'}
                  stroke={isKitRot ? '#d93149' : '#0066cc'}
                  strokeWidth={0.5} strokeOpacity={0.55}
                  vectorEffect="non-scaling-stroke" />
              );
            })}
          </g>
        );
      })}

      <text x={raw.w / 2} y={-12} textAnchor="middle"
        fontSize={fontSize} fill="#6e6e73" fontFamily="inherit">{raw.w} mm</text>
      <text x={-12} y={raw.h / 2} textAnchor="end" dominantBaseline="middle"
        fontSize={fontSize} fill="#6e6e73" fontFamily="inherit"
        transform={`rotate(-90 -12 ${raw.h / 2})`}>{raw.h} mm</text>
    </svg>
  );
}

export default function PanelLayoutViz() {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  const panelInRaw = derived.panelInRaw;
  const kitInPanel = derived.kitInPanel;

  const [view, setView] = useState('all');
  const [kitMode, setKitMode] = useState('auto');
  const [panelMode, setPanelMode] = useState('auto');

  let kitView = null;
  if (kitInPanel) {
    kitView =
      kitMode === 'auto'    ? kitInPanel.best
    : kitMode === 'normal'  ? kitInPanel.normal
    : kitMode === 'rotated' ? kitInPanel.rotated
    : kitInPanel.mixed;
  }

  let panelView = null;
  if (panelInRaw) {
    panelView =
      panelMode === 'auto'    ? panelInRaw.best
    : panelMode === 'normal'  ? panelInRaw.normal
    : panelMode === 'rotated' ? panelInRaw.rotated
    : panelInRaw.mixed;
  }

  return (
    <div className="viz-stack">
      {/* ── Summary card ────────────────────────── */}
      <div className="viz-card">
        <div className="viz-card-header">
          <span className="viz-title">생산 요약</span>
        </div>
        <div className="viz-summary">
          <div className="viz-summary-row">
            <span className="label">발주 + Loss</span>
            <span className="value">
              {state.pcsQty.toLocaleString()} × (1+{state.lossPct}%) ={' '}
              <strong>{derived.pcsWithLoss.toLocaleString()}</strong> Pcs
            </span>
          </div>
          <div className="viz-summary-row">
            <span className="label">원판 1매 → 판넬</span>
            <span className="value"><strong>{derived.panelsPerRaw}</strong> 판넬</span>
          </div>
          <div className="viz-summary-row">
            <span className="label">판넬 1매 → 킷트</span>
            <span className="value">
              <strong>{derived.kitsPerPanel}</strong> 킷트
              {state.panelKitMode === 'manual' && (
                <span style={{ color: 'var(--color-body-muted)', fontSize: 11, marginLeft: 6 }}>
                  (수동)
                </span>
              )}
            </span>
          </div>
          <div className="viz-summary-row hero">
            <span className="label">필요 원판</span>
            <span className="value">
              <strong>{derived.requiredRawPanels.toLocaleString()}</strong> 매
            </span>
          </div>
          <div className="viz-summary-row subtle">
            <span className="label">원판당 {derived.kitsPerRawPanel.toLocaleString()} 킷트 · 잉여</span>
            <span className="value">+{derived.surplusKits.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* ── Tabbed viz card ─────────────────────── */}
      <div className="viz-card">
        <div className="viz-tabs">
          {VIEW_TABS.map(t => (
            <button key={t.v}
              className={view === t.v ? 'active' : ''}
              onClick={() => setView(t.v)}
            >{t.label}</button>
          ))}
        </div>

        {/* ── 전체 view ──────────────────────────── */}
        {view === 'all' && (
          <>
            <div className="viz-card-header" style={{ marginTop: 12 }}>
              <span className="viz-title">중첩 배치</span>
              <span className="viz-dim">{raw.label} · 판넬 {state.panelW}×{state.panelH}</span>
            </div>
            <CombinedSvg />
            <div className="viz-legend">
              <span><i className="dot dot-normal" /> 정방향 판넬·킷트</span>
              <span><i className="dot dot-rotated" /> 역방향 판넬·킷트</span>
            </div>
            <div className="viz-stats">
              <div className="viz-stat-row best">
                <span className="label">원판당 총 킷트</span>
                <span className="value">{derived.kitsPerRawPanel.toLocaleString()} 킷트</span>
              </div>
              <div className="viz-stat-row">
                <span className="label">판넬 / 원판</span>
                <span className="value">{derived.panelsPerRaw} · 킷트/판넬 {derived.kitsPerPanel}</span>
              </div>
            </div>
          </>
        )}

        {/* ── 원판 → 판넬 view ───────────────────── */}
        {view === 'panel' && (
          <>
            <div className="viz-card-header" style={{ marginTop: 12 }}>
              <span className="viz-title">원판 → 판넬</span>
              <span className="viz-dim">{raw.label} · 마진 {derived.effectivePanelGuide}mm</span>
            </div>
            {panelInRaw && panelView ? (
              <>
                <FlatSvg
                  containerW={raw.w}
                  containerH={raw.h}
                  guide={derived.effectivePanelGuide}
                  items={panelView.kits || []}
                  labelW={`${raw.w} mm`}
                  labelH={`${raw.h} mm`}
                />
                <div className="viz-orientation">
                  {KIT_MODES.map(o => (
                    <button
                      key={o.v}
                      className={panelMode === o.v ? 'active' : ''}
                      onClick={() => setPanelMode(o.v)}
                    >{o.label}</button>
                  ))}
                </div>
                <div className="viz-legend">
                  <span><i className="dot dot-normal" /> 정방향 ({state.panelW}×{state.panelH})</span>
                  <span><i className="dot dot-rotated" /> 역방향 ({state.panelH}×{state.panelW})</span>
                </div>
                <div className="viz-stats">
                  <div className={'viz-stat-row' + (panelInRaw.better === 'normal' ? ' best' : '')}>
                    <span className="label">정방향</span>
                    <span className="value">{panelInRaw.normal.total} 판넬 · {panelInRaw.normal.cols}×{panelInRaw.normal.rows}</span>
                  </div>
                  <div className={'viz-stat-row' + (panelInRaw.better === 'rotated' ? ' best' : '')}>
                    <span className="label">역방향</span>
                    <span className="value">{panelInRaw.rotated.total} 판넬 · {panelInRaw.rotated.cols}×{panelInRaw.rotated.rows}</span>
                  </div>
                  <div className={'viz-stat-row' + (panelInRaw.better === 'mixed' ? ' best' : '')}>
                    <span className="label">{panelInRaw.mixed.label || '혼합'}</span>
                    <span className="value">{panelInRaw.mixed.total} 판넬 · {panelInRaw.mixed.normalCount}+{panelInRaw.mixed.rotatedCount}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="viz-empty">판넬 사이즈 미입력</div>
            )}
          </>
        )}

        {/* ── 판넬 → 킷트 view ───────────────────── */}
        {view === 'kit' && (
          <>
            <div className="viz-card-header" style={{ marginTop: 12 }}>
              <span className="viz-title">판넬 → 킷트</span>
              <span className="viz-dim">{state.panelW} × {state.panelH} mm</span>
            </div>
            {kitInPanel && kitView ? (
              <>
                <FlatSvg
                  containerW={state.panelW}
                  containerH={state.panelH}
                  guide={state.guideOn ? state.guideSize : 0}
                  items={kitView.kits || []}
                  labelW={`${state.panelW} mm`}
                  labelH={`${state.panelH} mm`}
                />
                <div className="viz-orientation">
                  {KIT_MODES.map(o => (
                    <button key={o.v}
                      className={kitMode === o.v ? 'active' : ''}
                      onClick={() => setKitMode(o.v)}
                    >{o.label}</button>
                  ))}
                </div>
                <div className="viz-legend">
                  <span><i className="dot dot-normal" /> 정방향 ({state.kitW}×{state.kitH})</span>
                  <span><i className="dot dot-rotated" /> 역방향 ({state.kitH}×{state.kitW})</span>
                </div>
                <div className="viz-stats">
                  <div className={'viz-stat-row' + (kitInPanel.better === 'normal' ? ' best' : '')}>
                    <span className="label">정방향만</span>
                    <span className="value">{kitInPanel.normal.total} 킷트 · {kitInPanel.normal.cols}×{kitInPanel.normal.rows}</span>
                  </div>
                  <div className={'viz-stat-row' + (kitInPanel.better === 'rotated' ? ' best' : '')}>
                    <span className="label">역방향만</span>
                    <span className="value">{kitInPanel.rotated.total} 킷트 · {kitInPanel.rotated.cols}×{kitInPanel.rotated.rows}</span>
                  </div>
                  <div className={'viz-stat-row' + (kitInPanel.better === 'mixed' ? ' best' : '')}>
                    <span className="label">{kitInPanel.mixed.label || '혼합'}</span>
                    <span className="value">{kitInPanel.mixed.total} 킷트 · {kitInPanel.mixed.normalCount}+{kitInPanel.mixed.rotatedCount}</span>
                  </div>
                  {state.panelKitMode === 'manual' && (
                    <div className="viz-stat-row">
                      <span className="label">고객사 직접 입력</span>
                      <span className="value">{state.kitsPerPanelManual} 킷트/판넬 적용</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="viz-empty">킷트 사이즈 미입력 또는 판넬에 들어가지 않음</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
