import { useEffect, useRef, useState, useCallback, createContext, useContext } from 'react';
import { Stage, Layer, Rect, Line, Arrow, Text, Group } from 'react-konva';
import { useQuote } from '../context/QuoteContext.jsx';
import { parseRawSize } from '../utils/layout.js';

// ─── Hover context: 어느 요소 위에 마우스가 있는지 추적 ──
const HoverCtx = createContext({ hover: null, setHover: () => {} });

// ─── 캔버스 컨테이너 크기 추적 ─────────────────────
function useContainerSize(ref) {
  const [size, setSize] = useState({ w: 800, h: 600 });
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setSize({ w: Math.max(200, width), h: Math.max(200, height) });
      }
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// ─── CAD 치수선 (보조선 + 화살촉 + 라벨) ───────────
// 좌표는 mm(모델 좌표). 화살촉/라벨 크기는 스크린 픽셀 기준 → invScale로 보정.
// Konva 패턴: Stage가 scale로 모든 자식을 변환 → 모델 좌표 v는 화면 v*scale에 그려짐.
// 화면 픽셀 P로 일정하게 보이고 싶으면 모델 값 P*invScale 사용.
function Dimension({ x1, y1, x2, y2, side, offset, label, invScale, color = '#0066cc', fontSizePx = 24 }) {
  const horizontal = (side === 'top' || side === 'bottom');
  const sign = side === 'top' || side === 'left' ? -1 : 1;
  const arrow = 14 * invScale;
  const extOver = 6 * invScale;
  const dimStroke = 1.4 * invScale;
  const extStroke = 0.9 * invScale;

  // 치수선 위치
  const dx1 = horizontal ? x1 : x1 + sign * offset;
  const dx2 = horizontal ? x2 : x1 + sign * offset;
  const dy1 = horizontal ? y1 + sign * offset : y1;
  const dy2 = horizontal ? y1 + sign * offset : y2;
  const midX = (dx1 + dx2) / 2;
  const midY = (dy1 + dy2) / 2;

  // 화면 픽셀 단위 텍스트 크기 (라벨 안에서 직접 사용)
  // 부모 Group이 scaleX/scaleY=invScale로 Stage scale을 역보정하므로
  // fontSize를 화면 픽셀 그대로 지정 가능
  const screenFontPx = fontSizePx * (1 + Math.max(0, invScale - 1) * 0.15);
  const textWidth = label.length * screenFontPx * 1.3 + screenFontPx;

  return (
    <Group>
      {/* 보조선 */}
      {horizontal ? (
        <>
          <Line points={[x1, y1, x1, dy1 + sign * extOver]}
            stroke={color} strokeWidth={extStroke} opacity={0.65} listening={false} />
          <Line points={[x2, y2, x2, dy2 + sign * extOver]}
            stroke={color} strokeWidth={extStroke} opacity={0.65} listening={false} />
        </>
      ) : (
        <>
          <Line points={[x1, y1, dx1 + sign * extOver, y1]}
            stroke={color} strokeWidth={extStroke} opacity={0.65} listening={false} />
          <Line points={[x2, y2, dx2 + sign * extOver, y2]}
            stroke={color} strokeWidth={extStroke} opacity={0.65} listening={false} />
        </>
      )}

      {/* 치수선 본체 — 화살표 양방향 */}
      <Arrow
        points={[dx1, dy1, dx2, dy2]}
        stroke={color}
        fill={color}
        strokeWidth={dimStroke}
        pointerLength={arrow}
        pointerWidth={arrow * 0.7}
        pointerAtBeginning
        pointerAtEnding
        listening={false}
      />

      {/* 라벨 — 치수선 위에 위치
          이중 Group: 바깥은 위치/회전, 안쪽은 Stage scale 역보정(scaleX/Y=invScale).
          역보정 안에서는 모든 좌표/크기가 화면 픽셀 단위. */}
      <Group x={midX} y={midY} rotation={horizontal ? 0 : -90} listening={false}>
        <Group scaleX={invScale} scaleY={invScale} listening={false}>
          <Text
            x={-textWidth / 2}
            y={-screenFontPx - 4}
            width={textWidth}
            text={label}
            fontSize={screenFontPx}
            fontStyle="bold"
            fontFamily="inherit"
            fill={color}
            align="center"
            wrap="none"
            ellipsis={false}
            listening={false}
          />
        </Group>
      </Group>
    </Group>
  );
}

// ─── CAD 격자 (5mm / 50mm) ────────────────────────
function CadGrid({ w, h, invScale }) {
  const lines = [];
  // Minor 5mm
  for (let x = 0; x <= w; x += 5) {
    lines.push(
      <Line key={`vm-${x}`} points={[x, 0, x, h]}
        stroke="#e0e8f0" strokeWidth={0.3 * invScale} listening={false} />
    );
  }
  for (let y = 0; y <= h; y += 5) {
    lines.push(
      <Line key={`hm-${y}`} points={[0, y, w, y]}
        stroke="#e0e8f0" strokeWidth={0.3 * invScale} listening={false} />
    );
  }
  // Major 50mm
  for (let x = 0; x <= w; x += 50) {
    lines.push(
      <Line key={`vM-${x}`} points={[x, 0, x, h]}
        stroke="#c8d4e0" strokeWidth={0.5 * invScale} listening={false} />
    );
  }
  for (let y = 0; y <= h; y += 50) {
    lines.push(
      <Line key={`hM-${y}`} points={[0, y, w, y]}
        stroke="#c8d4e0" strokeWidth={0.5 * invScale} listening={false} />
    );
  }
  return <Group>{lines}</Group>;
}

// ─── 메인 CAD 캔버스 ──────────────────────────────
export default function KonvaCadCanvas({ view }) {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const { w: stageW, h: stageH } = useContainerSize(containerRef);

  // 모델 영역 (mm 단위)
  let modelW, modelH, content;
  if (view === 'all') {
    modelW = raw.w; modelH = raw.h;
    content = <CombinedContent />;
  } else if (view === 'panel') {
    modelW = raw.w; modelH = raw.h;
    content = <PanelContent />;
  } else {
    modelW = state.panelW; modelH = state.panelH;
    content = <KitContent />;
  }

  // 초기 스케일 — 모델을 캔버스에 맞춤 (여백 포함)
  const padding = 100;
  const fitScale = Math.min(
    (stageW - padding * 2) / modelW,
    (stageH - padding * 2) / modelH
  ) || 0.5;

  const [scale, setScale] = useState(fitScale);
  const [pos, setPos] = useState({ x: padding, y: padding });

  // 컨테이너 크기 변화 시 초기 위치 재계산
  useEffect(() => {
    const fit = Math.min(
      (stageW - padding * 2) / modelW,
      (stageH - padding * 2) / modelH
    );
    if (fit > 0 && Number.isFinite(fit)) {
      setScale(fit);
      // 중앙 정렬
      setPos({
        x: (stageW - modelW * fit) / 2,
        y: (stageH - modelH * fit) / 2,
      });
    }
  }, [stageW, stageH, modelW, modelH]);

  const handleWheel = useCallback((e) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    // 휠 1tick = +/- 5% (버튼과 동일 step)
    const factor = e.evt.deltaY > 0 ? 0.95 : 1.05;
    const newScale = Math.max(0.05, Math.min(20, oldScale * factor));
    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };
    setScale(newScale);
    setPos(newPos);
  }, []);

  const zoomBy = (factor) => {
    const stage = stageRef.current;
    if (!stage) return;
    const oldScale = stage.scaleX();
    const center = { x: stageW / 2, y: stageH / 2 };
    const modelPointAtCenter = {
      x: (center.x - stage.x()) / oldScale,
      y: (center.y - stage.y()) / oldScale,
    };
    const newScale = Math.max(0.05, Math.min(20, oldScale * factor));
    setScale(newScale);
    setPos({
      x: center.x - modelPointAtCenter.x * newScale,
      y: center.y - modelPointAtCenter.y * newScale,
    });
  };

  const resetView = () => {
    const fit = Math.min(
      (stageW - padding * 2) / modelW,
      (stageH - padding * 2) / modelH
    );
    setScale(fit);
    setPos({
      x: (stageW - modelW * fit) / 2,
      y: (stageH - modelH * fit) / 2,
    });
  };

  const invScale = 1 / Math.max(0.05, scale);
  const [hover, setHover] = useState(null);

  return (
    <div className="konva-cad-container">
      <div className="konva-cad-toolbar">
        <span className="toolbar-hint">
          마우스 호버 = 치수 표시 · 휠/드래그로 확대·이동 · 더블클릭 = 초기화
        </span>
        <div className="toolbar-actions">
          <button onClick={() => zoomBy(0.95)} title="축소">−</button>
          <button onClick={resetView} title="초기화">⤾</button>
          <button onClick={() => zoomBy(1.05)} title="확대">+</button>
        </div>
      </div>
      <div ref={containerRef} className="konva-cad-stage-wrap">
      <HoverCtx.Provider value={{ hover, setHover }}>
      <Stage
        ref={stageRef}
        width={stageW}
        height={stageH}
        scaleX={scale}
        scaleY={scale}
        x={pos.x}
        y={pos.y}
        draggable
        onDragMove={(e) => setPos({ x: e.target.x(), y: e.target.y() })}
        onDragEnd={(e) => setPos({ x: e.target.x(), y: e.target.y() })}
        onDblClick={resetView}
        onWheel={handleWheel}
      >
        {/* CAD 격자 */}
        <Layer listening={false}>
          <CadGrid w={modelW} h={modelH} invScale={invScale} />
        </Layer>
        {/* 본 콘텐츠 */}
        <Layer>
          {view === 'all' && <CombinedContent invScale={invScale} />}
          {view === 'panel' && <PanelContent invScale={invScale} />}
          {view === 'kit' && <KitContent invScale={invScale} />}
        </Layer>
      </Stage>
      </HoverCtx.Provider>
      </div>
    </div>
  );
}

// ─── 콘텐츠: 전체(원판+판넬+킷트 중첩) ─────────────
function CombinedContent({ invScale = 1 }) {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  const panelInRaw = derived.panelInRaw;
  const kitInPanel = derived.kitInPanel;
  const panelGuide = derived.effectivePanelGuide;
  const { hover, setHover } = useContext(HoverCtx);
  if (!panelInRaw) return null;

  return (
    <>
      {/* 원판 외곽 — hover 영역 */}
      <Rect x={0} y={0} width={raw.w} height={raw.h}
        fill="transparent" stroke="#1d1d1f" strokeWidth={2 * invScale}
        onMouseEnter={() => setHover({ type: 'raw' })}
        onMouseLeave={() => setHover(null)}
      />
      {/* 판넬 가이드 영역 (점선) */}
      {panelGuide > 0 && (
        <Rect
          x={panelGuide} y={panelGuide}
          width={raw.w - 2 * panelGuide} height={raw.h - 2 * panelGuide}
          fill="transparent" stroke="#0066cc"
          strokeWidth={1 * invScale} dash={[12 * invScale, 8 * invScale]}
          opacity={0.4} listening={false}
        />
      )}
      {/* 각 판넬 + 그 안의 킷트 */}
      {panelInRaw.best.kits.map((panel, i) => {
        const panelNormal = Math.abs(panel.w - state.panelW) < 0.5;
        const baseKits = kitInPanel ? kitInPanel.best.kits : [];
        const kits = panelNormal
          ? baseKits
          : baseKits.map(k => ({
              x: panel.w - k.y - k.h,
              y: k.x,
              w: k.h,
              h: k.w,
              orient: k.orient,
            }));
        const isPanelHovered = hover?.type === 'panel' && hover.idx === i;
        return (
          <Group key={i} x={panel.x} y={panel.y}>
            <Rect width={panel.w} height={panel.h}
              fill={panelNormal ? '#eaf2fe' : '#fbdde4'}
              stroke={panelNormal ? '#0066cc' : '#d93149'}
              strokeWidth={(isPanelHovered ? 3 : 1.5) * invScale}
              opacity={0.85}
              onMouseEnter={() => setHover({ type: 'panel', idx: i, panel })}
              onMouseLeave={() => setHover(null)}
            />
            {kits.map((kit, ki) => {
              const isKitRot = kit.orient === 'rotated';
              const isKitHovered = hover?.type === 'kit' && hover.panelIdx === i && hover.kitIdx === ki;
              return (
                <Rect key={ki}
                  x={kit.x} y={kit.y} width={kit.w} height={kit.h}
                  fill={isKitRot ? '#fde8ed' : '#ffffff'}
                  stroke={isKitRot ? '#d93149' : '#0066cc'}
                  strokeWidth={(isKitHovered ? 2 : 0.5) * invScale}
                  opacity={isKitHovered ? 0.95 : 0.55}
                  onMouseEnter={() => setHover({ type: 'kit', panelIdx: i, kitIdx: ki, panel, kit })}
                  onMouseLeave={() => setHover(null)}
                />
              );
            })}
          </Group>
        );
      })}
      {/* === Hover 시 치수 표시 === */}
      {hover?.type === 'raw' && (
        <>
          <Dimension x1={0} y1={0} x2={raw.w} y2={0} side="top" offset={50 * invScale}
            label={`${raw.w} mm`} invScale={invScale} fontSizePx={28} />
          <Dimension x1={0} y1={0} x2={0} y2={raw.h} side="left" offset={50 * invScale}
            label={`${raw.h} mm`} invScale={invScale} fontSizePx={28} />
        </>
      )}
      {hover?.type === 'panel' && hover.panel && (() => {
        const p = hover.panel;
        return (
          <>
            <Dimension x1={p.x} y1={p.y} x2={p.x + p.w} y2={p.y}
              side="top" offset={50 * invScale}
              label={`${Math.round(p.w)}mm`}
              invScale={invScale} fontSizePx={26} color="#0066cc" />
            <Dimension x1={p.x} y1={p.y} x2={p.x} y2={p.y + p.h}
              side="left" offset={50 * invScale}
              label={`${Math.round(p.h)}mm`}
              invScale={invScale} fontSizePx={26} color="#0066cc" />
            {panelGuide > 0 && (
              <Dimension x1={0} y1={p.y + p.h / 2} x2={panelGuide} y2={p.y + p.h / 2}
                side="bottom" offset={-30 * invScale}
                label={`${panelGuide}mm`}
                invScale={invScale} fontSizePx={22} color="#ff9500" />
            )}
          </>
        );
      })()}
      {hover?.type === 'kit' && hover.panel && hover.kit && (() => {
        const p = hover.panel;
        const k = hover.kit;
        return (
          <>
            <Dimension
              x1={p.x + k.x} y1={p.y + k.y}
              x2={p.x + k.x + k.w} y2={p.y + k.y}
              side="top" offset={40 * invScale}
              label={`${k.w}mm`}
              invScale={invScale} fontSizePx={24} color="#d93149" />
            <Dimension
              x1={p.x + k.x} y1={p.y + k.y}
              x2={p.x + k.x} y2={p.y + k.y + k.h}
              side="left" offset={40 * invScale}
              label={`${k.h}mm`}
              invScale={invScale} fontSizePx={24} color="#d93149" />
            {state.guideOn && state.guideSize > 0 && (
              <Dimension
                x1={p.x + k.x + k.w} y1={p.y + k.y + k.h / 2}
                x2={p.x + k.x + k.w + state.guideSize} y2={p.y + k.y + k.h / 2}
                side="bottom" offset={-25 * invScale}
                label={`${state.guideSize}mm`}
                invScale={invScale} fontSizePx={20} color="#ff9500" />
            )}
          </>
        );
      })()}
    </>
  );
}

// ─── 콘텐츠: 원판 → 판넬 ──────────────────────────
function PanelContent({ invScale = 1 }) {
  const { state, derived } = useQuote();
  const raw = parseRawSize(state.rawSize);
  const panelInRaw = derived.panelInRaw;
  const panelGuide = derived.effectivePanelGuide;
  const { hover, setHover } = useContext(HoverCtx);
  if (!panelInRaw) return null;
  const items = panelInRaw.best.kits || [];

  return (
    <>
      <Rect x={0} y={0} width={raw.w} height={raw.h}
        fill="transparent" stroke="#1d1d1f" strokeWidth={2 * invScale}
        onMouseEnter={() => setHover({ type: 'raw' })}
        onMouseLeave={() => setHover(null)} />
      {panelGuide > 0 && (
        <Rect
          x={panelGuide} y={panelGuide}
          width={raw.w - 2 * panelGuide} height={raw.h - 2 * panelGuide}
          fill="transparent" stroke="#0066cc"
          strokeWidth={1 * invScale} dash={[12 * invScale, 8 * invScale]}
          opacity={0.5} listening={false}
        />
      )}
      {items.map((k, i) => {
        const isRot = k.orient === 'rotated';
        const isHov = hover?.type === 'panel' && hover.idx === i;
        return (
          <Rect key={i}
            x={k.x} y={k.y} width={k.w} height={k.h}
            fill={isRot ? '#fde8ed' : '#e8f1fe'}
            stroke={isRot ? '#d93149' : '#0066cc'}
            strokeWidth={(isHov ? 3 : 0.8) * invScale}
            opacity={isHov ? 0.95 : 0.7}
            onMouseEnter={() => setHover({ type: 'panel', idx: i, panel: k })}
            onMouseLeave={() => setHover(null)}
          />
        );
      })}
      {/* Hover 시 치수 */}
      {hover?.type === 'raw' && (
        <>
          <Dimension x1={0} y1={0} x2={raw.w} y2={0} side="top" offset={50 * invScale}
            label={`${raw.w} mm`} invScale={invScale} fontSizePx={28} />
          <Dimension x1={0} y1={0} x2={0} y2={raw.h} side="left" offset={50 * invScale}
            label={`${raw.h} mm`} invScale={invScale} fontSizePx={28} />
        </>
      )}
      {hover?.type === 'panel' && hover.panel && (() => {
        const p = hover.panel;
        return (
          <>
            <Dimension x1={p.x} y1={p.y} x2={p.x + p.w} y2={p.y}
              side="top" offset={50 * invScale}
              label={`${Math.round(p.w)}mm`}
              invScale={invScale} fontSizePx={26} color="#0066cc" />
            <Dimension x1={p.x} y1={p.y} x2={p.x} y2={p.y + p.h}
              side="left" offset={50 * invScale}
              label={`${Math.round(p.h)}mm`}
              invScale={invScale} fontSizePx={26} color="#0066cc" />
          </>
        );
      })()}
    </>
  );
}

// ─── 콘텐츠: 판넬 → 킷트 ──────────────────────────
function KitContent({ invScale = 1 }) {
  const { state, derived } = useQuote();
  const kitInPanel = derived.kitInPanel;
  const { hover, setHover } = useContext(HoverCtx);
  if (!kitInPanel) return null;
  const guide = state.guideOn ? state.guideSize : 0;
  const items = kitInPanel.best.kits || [];

  return (
    <>
      <Rect x={0} y={0} width={state.panelW} height={state.panelH}
        fill="transparent" stroke="#1d1d1f" strokeWidth={2 * invScale}
        onMouseEnter={() => setHover({ type: 'raw' })}
        onMouseLeave={() => setHover(null)} />
      {guide > 0 && (
        <Rect
          x={guide} y={guide}
          width={state.panelW - 2 * guide} height={state.panelH - 2 * guide}
          fill="transparent" stroke="#0066cc"
          strokeWidth={1 * invScale} dash={[12 * invScale, 8 * invScale]}
          opacity={0.5} listening={false}
        />
      )}
      {items.map((k, i) => {
        const isRot = k.orient === 'rotated';
        const isHov = hover?.type === 'kit' && hover.kitIdx === i;
        return (
          <Rect key={i}
            x={k.x} y={k.y} width={k.w} height={k.h}
            fill={isRot ? '#fde8ed' : '#e8f1fe'}
            stroke={isRot ? '#d93149' : '#0066cc'}
            strokeWidth={(isHov ? 3 : 0.8) * invScale}
            opacity={isHov ? 0.95 : 0.7}
            onMouseEnter={() => setHover({ type: 'kit', kitIdx: i, kit: k })}
            onMouseLeave={() => setHover(null)}
          />
        );
      })}
      {/* Hover 시 치수 */}
      {hover?.type === 'raw' && (
        <>
          <Dimension x1={0} y1={0} x2={state.panelW} y2={0} side="top" offset={50 * invScale}
            label={`판넬 ${state.panelW} mm`} invScale={invScale} fontSizePx={28} />
          <Dimension x1={0} y1={0} x2={0} y2={state.panelH} side="left" offset={50 * invScale}
            label={`판넬 ${state.panelH} mm`} invScale={invScale} fontSizePx={28} />
          {guide > 0 && (
            <Dimension x1={0} y1={state.panelH / 4} x2={guide} y2={state.panelH / 4}
              side="bottom" offset={-25 * invScale}
              label={`마진 ${guide}mm`} invScale={invScale} fontSizePx={22} color="#ff9500" />
          )}
        </>
      )}
      {hover?.type === 'kit' && hover.kit && (() => {
        const k = hover.kit;
        return (
          <>
            <Dimension x1={k.x} y1={k.y} x2={k.x + k.w} y2={k.y}
              side="top" offset={40 * invScale}
              label={`${k.w}mm`} invScale={invScale} fontSizePx={24} color="#d93149" />
            <Dimension x1={k.x} y1={k.y} x2={k.x} y2={k.y + k.h}
              side="left" offset={40 * invScale}
              label={`${k.h}mm`} invScale={invScale} fontSizePx={24} color="#d93149" />
            {guide > 0 && (
              <Dimension
                x1={k.x + k.w} y1={k.y + k.h / 2}
                x2={k.x + k.w + guide} y2={k.y + k.h / 2}
                side="bottom" offset={-25 * invScale}
                label={`${guide}mm`} invScale={invScale} fontSizePx={20} color="#ff9500" />
            )}
          </>
        );
      })()}
    </>
  );
}
