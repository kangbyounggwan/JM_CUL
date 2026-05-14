import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuote } from '../context/QuoteContext.jsx';
import { parseRawSize } from '../utils/layout.js';
import KonvaCadCanvas from './KonvaCadCanvas.jsx';
import useBodyScrollLock from '../hooks/useBodyScrollLock.js';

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

// ─── CAD 스타일 치수선: 보조선(extension) + 화살표(arrow) + 라벨 ───
// side: 'top' | 'bottom' (수평) | 'left' | 'right' (수직)
// p1=(x1,y1), p2=(x2,y2)는 측정 대상의 두 끝점. offset만큼 떨어진 위치에 치수선이 그려짐.
// annoScale: 줌 스케일의 역수 (1/zoom) — 라벨/화살촉/획 두께가 줌과 무관하게 일정해지도록 사용
function DimLine({ x1, y1, x2, y2, label, offset = 40, side = 'top', fontSize: baseFontSize = 22, color = '#0066cc', annoScale = 1 }) {
  const horizontal = (side === 'top' || side === 'bottom');
  const sign = side === 'top' || side === 'left' ? -1 : 1;
  // 줌과 무관하게 일정한 시각 크기로 보이도록 inverse scale
  const fontSize = baseFontSize * annoScale;
  const dimStroke = 1.2 * annoScale;
  const extStroke = 0.8 * annoScale;
  // offset도 라벨 크기에 맞춰 살짝만 inverse — 너무 크면 도면 밖으로 나감
  const adjOffset = offset * annoScale;
  // 치수선의 양 끝점
  const dx1 = horizontal ? x1 : x1 + sign * adjOffset;
  const dx2 = horizontal ? x2 : x1 + sign * adjOffset;
  const dy1 = horizontal ? y1 + sign * adjOffset : y1;
  const dy2 = horizontal ? y1 + sign * adjOffset : y2;
  const midX = (dx1 + dx2) / 2;
  const midY = (dy1 + dy2) / 2;
  // 화살촉 크기 (도면에 맞게 적당히)
  const arrow = Math.max(8 * annoScale, fontSize * 0.55);
  // 보조선 (extension line): 측정 대상 점에서 치수선까지 살짝 넘어가게
  const extOver = arrow * 0.4;

  return (
    <g vectorEffect="non-scaling-stroke" fontFamily="inherit">
      {/* 보조선 (witness/extension lines) */}
      {horizontal ? (
        <>
          <line x1={x1} y1={y1 + sign * (arrow * 0.3)}
                x2={x1} y2={dy1 + sign * extOver}
                stroke={color} strokeWidth={0.8} opacity={0.65} vectorEffect="non-scaling-stroke" />
          <line x1={x2} y1={y1 + sign * (arrow * 0.3)}
                x2={x2} y2={dy2 + sign * extOver}
                stroke={color} strokeWidth={0.8} opacity={0.65} vectorEffect="non-scaling-stroke" />
        </>
      ) : (
        <>
          <line x1={x1 + sign * (arrow * 0.3)} y1={y1}
                x2={dx1 + sign * extOver}       y2={y1}
                stroke={color} strokeWidth={0.8} opacity={0.65} vectorEffect="non-scaling-stroke" />
          <line x1={x1 + sign * (arrow * 0.3)} y1={y2}
                x2={dx2 + sign * extOver}       y2={y2}
                stroke={color} strokeWidth={0.8} opacity={0.65} vectorEffect="non-scaling-stroke" />
        </>
      )}

      {/* 치수선 본체 */}
      <line x1={dx1} y1={dy1} x2={dx2} y2={dy2}
        stroke={color} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />

      {/* 화살촉 (양 끝, 안쪽으로) */}
      {horizontal ? (
        <>
          <polygon
            points={`${dx1},${dy1} ${dx1 + arrow},${dy1 - arrow * 0.3} ${dx1 + arrow},${dy1 + arrow * 0.3}`}
            fill={color} />
          <polygon
            points={`${dx2},${dy2} ${dx2 - arrow},${dy2 - arrow * 0.3} ${dx2 - arrow},${dy2 + arrow * 0.3}`}
            fill={color} />
        </>
      ) : (
        <>
          <polygon
            points={`${dx1},${dy1} ${dx1 - arrow * 0.3},${dy1 + arrow} ${dx1 + arrow * 0.3},${dy1 + arrow}`}
            fill={color} />
          <polygon
            points={`${dx2},${dy2} ${dx2 - arrow * 0.3},${dy2 - arrow} ${dx2 + arrow * 0.3},${dy2 - arrow}`}
            fill={color} />
        </>
      )}

      {/* 라벨 (흰색 배경 + 텍스트) */}
      <g transform={horizontal ? '' : `rotate(-90 ${midX} ${midY})`}>
        <rect
          x={midX - fontSize * 2.2}
          y={midY - fontSize * 0.7}
          width={fontSize * 4.4}
          height={fontSize * 1.4}
          fill="#ffffff"
          rx={fontSize * 0.2}
          opacity={0.96}
        />
        <text
          x={midX}
          y={midY}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fontSize}
          fill={color}
          fontWeight={600}
        >{label}</text>
      </g>
    </g>
  );
}

// CAD 격자 패턴 (기준 5mm/주기 50mm)
function CadGrid({ w, h }) {
  return (
    <>
      <defs>
        <pattern id="cad-grid-minor" width={5} height={5} patternUnits="userSpaceOnUse">
          <path d="M 5 0 L 0 0 0 5" fill="none" stroke="#e0e8f0" strokeWidth={0.3} vectorEffect="non-scaling-stroke" />
        </pattern>
        <pattern id="cad-grid-major" width={50} height={50} patternUnits="userSpaceOnUse">
          <rect width={50} height={50} fill="url(#cad-grid-minor)" />
          <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#c8d4e0" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
        </pattern>
      </defs>
      <rect x={0} y={0} width={w} height={h} fill="url(#cad-grid-major)" />
    </>
  );
}

// ─── Pure-rect SVG of a single packing layout (no nesting) ─────
function FlatSvg({ containerW, containerH, guide, items, labelW, labelH, annotated = false }) {
  const innerW = containerW - 2 * guide;
  const innerH = containerH - 2 * guide;
  const fontSize = Math.max(20, containerW * 0.022);
  const pad = annotated ? 90 : 32;

  return (
    <svg
      className="viz-svg"
      viewBox={`-${pad} -${pad} ${containerW + pad * 2} ${containerH + pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
    >
      {annotated && <CadGrid w={containerW} h={containerH} />}
      <rect x={0} y={0} width={containerW} height={containerH}
        fill={annotated ? 'transparent' : '#ffffff'} stroke="#1d1d1f" strokeWidth={2}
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

      {!annotated && (
        <>
          <text x={containerW / 2} y={-12} textAnchor="middle"
            fontSize={fontSize} fill="#6e6e73" fontFamily="inherit">{labelW}</text>
          <text x={-12} y={containerH / 2} textAnchor="end" dominantBaseline="middle"
            fontSize={fontSize} fill="#6e6e73" fontFamily="inherit"
            transform={`rotate(-90 -12 ${containerH / 2})`}>{labelH}</text>
        </>
      )}

      {annotated && (
        <>
          {/* Outer width / height */}
          <DimLine x1={0} y1={0} x2={containerW} y2={0} side="top"
            offset={50} label={labelW} fontSize={fontSize} />
          <DimLine x1={0} y1={0} x2={0} y2={containerH} side="left"
            offset={50} label={labelH} fontSize={fontSize} />
          {/* Inner margin/guide (visible only when there is a guide) */}
          {guide > 0 && (
            <>
              <DimLine x1={0} y1={containerH / 4} x2={guide} y2={containerH / 4}
                side="bottom" offset={-fontSize * 1.2} fontSize={fontSize * 0.85}
                label={`${guide}mm`} />
              <DimLine x1={containerW / 4} y1={0} x2={containerW / 4} y2={guide}
                side="right" offset={-fontSize * 2.2} fontSize={fontSize * 0.85}
                label={`${guide}mm`} />
            </>
          )}
          {/* First item dim (representative) */}
          {items.length > 0 && (() => {
            const k = items[0];
            return (
              <>
                <text x={k.x + k.w / 2} y={k.y + k.h / 2 + fontSize * 0.35}
                  textAnchor="middle" fontSize={fontSize * 0.9}
                  fontWeight={600} fill="#1d1d1f" fontFamily="inherit">
                  {k.w}×{k.h}
                </text>
              </>
            );
          })()}
        </>
      )}
    </svg>
  );
}

// ─── Combined SVG: panels nested in raw, kits nested in each panel ─────
function CombinedSvg({ annotated = false, onClick }) {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  const panelInRaw = derived.panelInRaw;
  const kitInPanel = derived.kitInPanel;
  const panelGuide = derived.effectivePanelGuide;
  const fontSize = Math.max(20, raw.w * 0.022);
  const pad = annotated ? 110 : 32;

  if (!panelInRaw) return <div className="viz-empty">판넬 사이즈 미입력</div>;

  const panelInnerW = raw.w - 2 * panelGuide;
  const panelInnerH = raw.h - 2 * panelGuide;

  return (
    <svg
      className={'viz-svg viz-svg-large' + (onClick ? ' clickable' : '')}
      viewBox={`-${pad} -${pad} ${raw.w + pad * 2} ${raw.h + pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
      onClick={onClick}
    >
      {annotated && <CadGrid w={raw.w} h={raw.h} />}
      {/* Raw outline */}
      <rect x={0} y={0} width={raw.w} height={raw.h}
        fill={annotated ? 'transparent' : '#fbfbfd'} stroke="#1d1d1f" strokeWidth={2}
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

      {!annotated && (
        <>
          <text x={raw.w / 2} y={-12} textAnchor="middle"
            fontSize={fontSize} fill="#6e6e73" fontFamily="inherit">{raw.w} mm</text>
          <text x={-12} y={raw.h / 2} textAnchor="end" dominantBaseline="middle"
            fontSize={fontSize} fill="#6e6e73" fontFamily="inherit"
            transform={`rotate(-90 -12 ${raw.h / 2})`}>{raw.h} mm</text>
        </>
      )}

      {annotated && (
        <>
          {/* 원판 전체 크기 */}
          <DimLine x1={0} y1={0} x2={raw.w} y2={0} side="top" offset={60}
            label={`${raw.w} mm`} fontSize={fontSize} />
          <DimLine x1={0} y1={0} x2={0} y2={raw.h} side="left" offset={60}
            label={`${raw.h} mm`} fontSize={fontSize} />
          {/* 판넬 마진 */}
          {panelGuide > 0 && (
            <>
              <DimLine x1={0} y1={raw.h / 6} x2={panelGuide} y2={raw.h / 6}
                side="bottom" offset={-fontSize * 0.9} fontSize={fontSize * 0.85}
                label={`마진 ${panelGuide}mm`} />
              <DimLine x1={raw.w / 6} y1={0} x2={raw.w / 6} y2={panelGuide}
                side="right" offset={-fontSize * 3} fontSize={fontSize * 0.85}
                label={`${panelGuide}mm`} />
            </>
          )}
          {/* 판넬 크기 (첫번째 판넬에 표시) */}
          {panelInRaw.best.kits[0] && (() => {
            const p = panelInRaw.best.kits[0];
            return (
              <text
                x={p.x + p.w / 2}
                y={p.y + p.h / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={fontSize * 0.9}
                fontWeight={700}
                fill="#0066cc"
                fontFamily="inherit"
              >
                판넬 {Math.round(p.w)}×{Math.round(p.h)}
              </text>
            );
          })()}
          {/* 킷트 간격 */}
          {kitInPanel && state.guideOn && state.guideSize > 0 && panelInRaw.best.kits[0] && (() => {
            const p = panelInRaw.best.kits[0];
            return (
              <text
                x={p.x + p.w / 2}
                y={p.y + p.h / 2 + fontSize * 1.1}
                textAnchor="middle"
                fontSize={fontSize * 0.7}
                fill="#1d1d1f"
                fontFamily="inherit"
              >
                킷트 간격 {state.guideSize}mm
              </text>
            );
          })()}
        </>
      )}
    </svg>
  );
}

export default function PanelLayoutViz() {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  const panelInRaw = derived.panelInRaw;
  const kitInPanel = derived.kitInPanel;
  const { update } = useQuote();

  const [view, setView] = useState('all');
  // viz의 킷트 방향 버튼은 QuoteContext.state.kitDirectionMode를 공유 (폼과 동기화)
  const kitMode = state.kitDirectionMode;
  const setKitMode = (v) => update('kitDirectionMode', v);
  const [panelMode, setPanelMode] = useState('auto');
  const [modalView, setModalView] = useState(null);  // null | 'all' | 'panel' | 'kit'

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

  const openModal = (v) => setModalView(v);
  const closeModal = () => setModalView(null);

  return (
    <div className="viz-stack">
      {modalView && (
        <LayoutModal
          view={modalView}
          onClose={closeModal}
          kitView={kitView}
          panelView={panelView}
        />
      )}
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
            <CombinedSvg onClick={() => openModal('all')} />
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
                <div onClick={() => openModal('panel')} className="viz-clickable-wrap">
                  <FlatSvg
                    containerW={raw.w}
                    containerH={raw.h}
                    guide={derived.effectivePanelGuide}
                    items={panelView.kits || []}
                    labelW={`${raw.w} mm`}
                    labelH={`${raw.h} mm`}
                  />
                </div>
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
                <div onClick={() => openModal('kit')} className="viz-clickable-wrap">
                  <FlatSvg
                    containerW={state.panelW}
                    containerH={state.panelH}
                    guide={state.guideOn ? state.guideSize : 0}
                    items={kitView.kits || []}
                    labelW={`${state.panelW} mm`}
                    labelH={`${state.panelH} mm`}
                  />
                </div>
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

// ─── Layout modal (CAD 도면 + zoom/pan) ─────────────
function LayoutModal({ view, onClose, kitView, panelView }) {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  useBodyScrollLock(true);
  const title =
    view === 'all'   ? '중첩 배치'
  : view === 'panel' ? '원판 → 판넬'
  :                    '판넬 → 킷트';
  const dim =
    view === 'all'   ? `${raw.label} · 판넬 ${state.panelW}×${state.panelH}`
  : view === 'panel' ? `${raw.label} · 마진 ${derived.effectivePanelGuide}mm`
  :                    `${state.panelW} × ${state.panelH} mm · 간격 ${state.guideOn ? state.guideSize : 0}mm`;

  return createPortal((
    <div className="layout-modal-overlay" onClick={onClose}>
      <div className="layout-modal" onClick={e => e.stopPropagation()}>
        <div className="layout-modal-header">
          <div>
            <h3>{title}</h3>
            <span className="layout-modal-sub">{dim}</span>
          </div>
          <button className="upload-close" onClick={onClose} aria-label="닫기">×</button>
        </div>
        <div className="layout-modal-body">
          <KonvaCadCanvas view={view} />
        </div>
        <div className="layout-modal-legend">
          <span><i className="dot dot-normal" /> 정방향</span>
          <span><i className="dot dot-rotated" /> 역방향</span>
          <span className="hint">— 파란 점선: 마진/간격 가이드 · 회색 격자 = 5mm/50mm</span>
        </div>
      </div>
    </div>
  ), document.body);
}
