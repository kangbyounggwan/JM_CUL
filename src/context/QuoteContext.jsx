import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { LAMINATION, areaToRange, rankDrillVendors, pickBestFilm } from '../data/pricing.js';
import { parseRawSize, computeKitLayout } from '../utils/layout.js';
import { usePricing } from './PricingContext.jsx';

const QuoteContext = createContext(null);

const INITIAL = {
  // Step 1
  rawSize: '1240x1040',

  // Step 2 — 발주
  pcsQty: 1300,
  lossPct: 5,

  // Step 2 — 판넬 (Working Panel)
  panelW: 508,            // 판넬 가로
  panelH: 406.4,          // 판넬 세로 (필름 구간 1 기본)
  panelGuide: 10,         // 원판 ↔ 판넬 가이드

  // Step 2 — 킷트 (Production Kit)
  kitOn: true,
  kitW: 127.1,
  kitH: 45.5,
  guideOn: true,          // true: 킷트 자체 가이드 有 → 2mm / false: 가이드 無 → 3mm
  guideSize: 2,           // 킷트 사이 간격 (가장자리 마진 = 인접 킷트 사이 간격)
  panelKitMode: 'auto',   // 'auto' 자동 계산 | 'manual' 고객사 직접 제공
  kitsPerPanelManual: 24, // manual 일 때 사용
  kitDirectionMode: 'auto',  // auto | normal | rotated | mixed
  vCut: false,
  missingHole: false,

  // Step 3
  structure: 'multi',
  layer: 4,
  thickness: 1.6,
  material: 'FR4-N',       // FR4-N | FR4-HTG | CEM3
  copperOuter: 1,          // oz: 0.5 | 1 | 2

  // Step 4
  surface: 'OSP',          // OSP | TIN | ENIG3 | ENIG5 | ENEPIG | HASL
  surfUnit: 3000,

  // Step 5
  bbtMode: 'moving',
  bbtPoints: 850,
  bbtPointPrice: 5,
  bbtJig: 150000,

  // Step 6
  hpOn: false,
  hplOn: false,
  viafillOn: false,
  hpPrice: 10000,
  buildupOn: false,
  laserPrice: 50000,
  windowPrice: 30000,
  buildupCycles: 0,

  // Step 7
  routerKits: 650,
  routerPrice: 50,

  // Step 8
  holeMin: 0.3,
  holeMax: 6.0,
  annualRingAuto: true,  // true: holeMin × 2 자동 / false: 수동 입력
  annualRing: 0.6,
  stack: '2',
  holeCount: 3000,
  desmear: 'chemical',
  desmearPrice: 8000,
  drillVendorOverride: null,   // null = 자동 (최저가), 그 외 = 사용자 지정 업체명

  // Step 9
  plateType: 'normal',
  plateCycles: 1,
  platePrice: 15000,

  // Step 10
  brush: 'jet',
  brushPrice: 5000,
  dfPrice: 12000,
  psrColor: 'green',
  psrPrice: 8000,

  // Quote
  taxRate: 10,
  marginRate: 10,
};

export function QuoteProvider({ children }) {
  const [state, setState] = useState(INITIAL);
  const [openStep, setOpenStep] = useState(1);
  const [gerberAutoKeys, setGerberAutoKeys] = useState(() => new Set());
  const { drillVendors, drillPrices, filmVendors, filmPrices } = usePricing();

  // 단일 키 업데이트 — 거버로 채워졌던 키를 수동 편집하면 자동 마크 해제
  const update = useCallback((key, value) => {
    setState(prev => ({ ...prev, [key]: value }));
    setGerberAutoKeys(prev => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  }, []);

  // 거버 일괄 적용 — 키들을 자동 마크 set에 추가
  const applyGerber = useCallback((values) => {
    setState(prev => ({ ...prev, ...values }));
    setGerberAutoKeys(prev => {
      const next = new Set(prev);
      Object.keys(values).forEach(k => next.add(k));
      return next;
    });
  }, []);

  const isGerberAuto = useCallback((key) => gerberAutoKeys.has(key), [gerberAutoKeys]);

  const toggleStep = useCallback(n => {
    setOpenStep(prev => (prev === n ? 0 : n));
  }, []);

  // ─── Derived values ─────────────────────────────────
  const derived = useMemo(() => {
    const s = state;
    const isMulti = s.structure === 'multi';

    // ─── 계층: 원판 → 판넬 → 킷트 ──────────────────────
    const raw = parseRawSize(s.rawSize);
    // 양면: 판넬 마진 20mm 고정 / 다층: 사용자 입력
    const effectivePanelGuide = isMulti ? s.panelGuide : 20;

    // Level 1: 원판 → 판넬
    const panelInRaw = (s.panelW > 0 && s.panelH > 0)
      ? computeKitLayout({
          rawW: raw.w, rawH: raw.h,
          kitW: s.panelW, kitH: s.panelH,
          guide: effectivePanelGuide,
        })
      : null;
    const panelsPerRaw = panelInRaw ? panelInRaw.best.total : 0;

    // Level 2: 판넬 → 킷트
    // 가이드 사이즈는 항상 적용 (체크 2mm · 미체크 3mm · 직접 수정 가능)
    const kitGuide = s.guideSize;
    const kitInPanel = (s.kitOn && s.kitW > 0 && s.kitH > 0 && s.panelW > 0 && s.panelH > 0)
      ? computeKitLayout({
          rawW: s.panelW, rawH: s.panelH,
          kitW: s.kitW, kitH: s.kitH,
          guide: kitGuide,
        })
      : null;
    // 사용자가 킷트 방향을 강제 선택했으면 그 모드의 결과 사용 (없으면 best 자동)
    const chosenKitLayout = (() => {
      if (!kitInPanel) return null;
      switch (s.kitDirectionMode) {
        case 'normal':  return kitInPanel.normal;
        case 'rotated': return kitInPanel.rotated;
        case 'mixed':   return kitInPanel.mixed;
        default:        return kitInPanel.best;
      }
    })();
    const kitsPerPanel = (s.panelKitMode === 'manual' && s.kitsPerPanelManual > 0)
      ? s.kitsPerPanelManual
      : (chosenKitLayout ? chosenKitLayout.total : 0);

    const kitsPerRawPanel = kitsPerPanel * panelsPerRaw;

    // 발주 PCB 수량 + Loss
    const pcsWithLoss = Math.ceil(s.pcsQty * (1 + s.lossPct / 100));

    // 필요한 원판 매수
    const requiredRawPanels = kitsPerRawPanel > 0
      ? Math.ceil(pcsWithLoss / kitsPerRawPanel)
      : Math.max(1, Math.ceil(s.pcsQty / 26));

    const totalKitsProduced = requiredRawPanels * kitsPerRawPanel;
    const surplusKits = Math.max(0, totalKitsProduced - pcsWithLoss);

    // panelQty는 비용 계산용 — 처리될 "판넬" 수 (원판 매수 × 원판당 판넬)
    const panelQty = Math.max(1, requiredRawPanels * Math.max(1, panelsPerRaw));
    const kitQty = Math.max(1, Math.ceil(s.pcsQty / 2));

    // ── Step 4 — 표면처리
    const surfLabel = ({
      'OSP': 'OSP', 'TIN': 'TIN',
      'ENIG3': 'ENIG 0.03μm', 'ENIG5': 'ENIG 0.05μm',
      'ENEPIG': 'ENEPIG', 'HASL': 'HASL',
    })[s.surface] || s.surface;
    const isOspTin = s.surface === 'OSP' || s.surface === 'TIN';
    const isSmallKit = s.kitW < 150 && s.kitH < 150;
    const surfCost = s.surfUnit * panelQty;
    const surfHint = isOspTin
      ? `◆ ${surfLabel} — 킷트 사이즈 ${isSmallKit ? '<150 → 판넬 단위 처리' : '≥150 → 킷트 단위 처리'}`
      : `◆ ${surfLabel} — 판넬 수 × 가로 × 세로 × 수량 단가 적용`;

    // ── Step 5 — BBT
    const bbtCost =
      s.bbtMode === 'universal'
        ? s.bbtJig + s.bbtPointPrice * s.bbtPoints * kitQty
        : s.bbtPointPrice * s.bbtPoints * kitQty;

    // ── Step 6 — 특수공정
    const holePlugCount = [s.hpOn, s.hplOn, s.viafillOn].filter(Boolean).length;
    const specialHoleCost = holePlugCount * s.hpPrice * panelQty;
    const buildupCost = s.buildupOn
      ? (s.laserPrice + s.windowPrice) * panelQty + s.buildupCycles * 50000 * panelQty
      : 0;
    const specialCost = specialHoleCost + buildupCost;
    const specialItems = [];
    if (s.hpOn) specialItems.push('HP');
    if (s.hplOn) specialItems.push('HPL');
    if (s.viafillOn) specialItems.push('VIA');
    if (s.buildupOn) specialItems.push('빌드업');

    // ── Step 7 — 라우터
    const routerCost = s.routerKits * s.routerPrice;

    // ── Step 8 — 드릴 + Desmear (업로드된 단가표 사용, 사용자 override 가능)
    const drillCandidates = rankDrillVendors(
      isMulti ? 'multi' : 'double',
      parseInt(s.stack, 10) || 1,
      s.holeCount,
      panelQty,
      drillVendors,
      drillPrices,
    );
    const overriddenDrill = s.drillVendorOverride
      ? drillCandidates.find(c => c.vendor === s.drillVendorOverride) || null
      : null;
    const bestDrill = overriddenDrill || drillCandidates[0] || null;
    const drillIsOverride = !!overriddenDrill;
    let drillCost = 0;
    let drillSpec = '';
    let drillVendor = '미정';
    if (bestDrill) {
      drillCost = bestDrill.total;
      drillVendor = bestDrill.vendor;
      drillSpec = `${bestDrill.vendor} · ${isMulti ? 'Multi' : 'Double'} Stack ${bestDrill.stack} · ${bestDrill.eh}원/홀 × ${s.holeCount}홀 × ${panelQty}판 (구간${bestDrill.tier})`;
    }
    drillCost += s.desmearPrice * panelQty;

    // ── Step 9 — 도금
    const plateCost = s.platePrice * s.plateCycles * panelQty;

    // ── Step 10 — 회로
    const circuitCost = (s.brushPrice + s.dfPrice + s.psrPrice) * panelQty;

    // ── 적층 (다층 시)
    let lamCost = 0;
    let lamSpec = '';
    let lamVendor = '';
    if (isMulti) {
      const totalArea = (0.33412 * s.pcsQty) / 1000;
      const range = areaToRange(totalArea);
      const lamKey = `${s.layer}_${s.thickness}`;
      let best = null;
      Object.entries(LAMINATION).forEach(([name, data]) => {
        const p = data.prices[lamKey]?.[range.idx];
        if (p && (!best || p < best.price)) best = { name, price: p };
      });
      if (best) {
        lamCost = best.price * panelQty;
        lamVendor = best.name;
        lamSpec = `${s.layer}L · ${s.thickness}mm · ${range.label} · ${best.name}`;
      }
    }

    // ── 필름 — 패널 사이즈에 맞는 최저가 업체 자동 선정
    const filmCandidates = pickBestFilm(s.panelW, s.panelH, 'normal', filmVendors, filmPrices);
    const bestFilm = filmCandidates[0] || null;
    const filmCount = isMulti ? Math.max(4, s.layer + 2) : 4; // 다층은 층수 + 솔더마스크
    const filmCost = bestFilm ? bestFilm.unit * filmCount : 0;
    const filmVendor = bestFilm?.vendor || '미정';
    const filmSpec = bestFilm
      ? `${bestFilm.sizeW}×${bestFilm.sizeH} 구간${bestFilm.sizeIdx} 일반`
      : '미정';

    // ── 견적서 아이템
    const items = [];
    if (isMulti) {
      items.push({
        name: '적층',
        spec: lamSpec || `${s.layer}L ${s.thickness}mm`,
        vendor: lamVendor || '제이아이매스램',
        unit: lamCost / Math.max(1, panelQty),
        qty: panelQty,
        total: lamCost,
      });
    }
    items.push({
      name: '필름',
      spec: filmSpec,
      vendor: filmVendor,
      unit: bestFilm?.unit || 0,
      qty: filmCount,
      total: filmCost,
    });
    items.push({
      name: '드릴',
      spec: drillSpec,
      vendor: drillVendor,
      unit: drillCost / Math.max(1, panelQty),
      qty: panelQty,
      total: drillCost,
    });
    items.push({
      name: '도금',
      spec: `${s.plateType === 'normal' ? '일반' : '펄스'} × ${s.plateCycles}회`,
      vendor: '미정',
      unit: s.platePrice * s.plateCycles,
      qty: panelQty,
      total: plateCost,
    });
    items.push({
      name: '회로 (정면+D/F+PSR)',
      spec: `${s.brush} / PSR ${s.psrColor}`,
      vendor: '미정',
      unit: s.brushPrice + s.dfPrice + s.psrPrice,
      qty: panelQty,
      total: circuitCost,
    });
    items.push({
      name: '표면처리',
      spec: surfLabel,
      vendor: '미정',
      unit: s.surfUnit,
      qty: panelQty,
      total: surfCost,
    });
    items.push({
      name: 'BBT',
      spec: s.bbtMode === 'universal' ? '유니버셜 (지그)' : '무빙',
      vendor: '미정',
      unit: s.bbtPointPrice * s.bbtPoints,
      qty: kitQty,
      total: bbtCost,
    });
    items.push({
      name: '라우터',
      spec: '킷트 가공',
      vendor: '한라인테크',
      unit: s.routerPrice,
      qty: s.routerKits,
      total: routerCost,
    });
    if (specialCost > 0) {
      items.push({
        name: '특수공정',
        spec: specialItems.join(', '),
        vendor: '미정',
        unit: 0,
        qty: 0,
        total: specialCost,
      });
    }

    // 합계
    const subtotal = items.reduce((sum, it) => sum + it.total, 0);
    const tax = subtotal * (s.taxRate / 100);
    const margin = subtotal * (s.marginRate / 100);
    const grand = Math.round((subtotal + tax + margin) / 1000) * 1000;

    // ── 필름 최대 사이즈 제약 검증 ──
    // 모든 업체의 최대 사이즈 중 가장 큰 값 = 시스템 최대치
    let maxFilmW = 0, maxFilmH = 0;
    Object.values(filmPrices).forEach(sizes => {
      (sizes || []).forEach(sz => {
        if (sz.w > maxFilmW) maxFilmW = sz.w;
        if (sz.h > maxFilmH) maxFilmH = sz.h;
      });
    });
    const exceedsFilm = (s.panelW > maxFilmW || s.panelH > maxFilmH);
    const filmConstraintWarn = exceedsFilm
      ? `⚠ 판넬 ${s.panelW}×${s.panelH}이 가용 필름 최대 ${maxFilmW}×${maxFilmH}을 초과합니다. 가장 큰 필름 사이즈로 처리되며 추가비가 발생할 수 있습니다.`
      : null;

    // AI 추천 — 두 단계 패킹 결과 요약
    let kitDirectionAI;
    if (kitInPanel && kitsPerPanel > 0 && panelsPerRaw > 0) {
      const dir =
        kitInPanel.better === 'normal'  ? '정방향'
      : kitInPanel.better === 'rotated' ? '역방향'
      : '혼합';
      kitDirectionAI = `<strong>${dir}</strong> 최적 · 판넬 1매당 <strong>${kitsPerPanel}</strong> 킷트 · 원판 1매당 <strong>${panelsPerRaw}</strong> 판넬 = <strong>${kitsPerRawPanel.toLocaleString()}</strong> 킷트/원판.`;
    } else if (panelsPerRaw > 0) {
      kitDirectionAI = `원판 1매당 <strong>${panelsPerRaw}</strong> 판넬. 킷트 사이즈를 입력하면 판넬당 킷트 수가 자동 계산됩니다.`;
    } else {
      kitDirectionAI = `판넬 사이즈(${s.panelW}×${s.panelH})가 원판(${raw.label})에 들어가지 않습니다.`;
    }

    // Step 상태 텍스트  (Step 2 = 제품구조, Step 3 = 판넬사이즈 — 스왑됨)
    const statuses = {
      1: {
        text: `${s.rawSize} · ${s.thickness}mm · ${s.copperOuter === 0.5 ? '1/2' : s.copperOuter}oz`,
        set: true,
      },
      2: {
        text: (() => {
          const mat = ({ 'FR4-N': 'FR-4 N', 'FR4-HTG': 'FR-4 HTG', 'CEM3': 'CEM-3' })[s.material] || s.material;
          const base = isMulti ? `다층 ${s.layer}L` : '양면';
          return `${base} · ${mat} · 마진 ${effectivePanelGuide}mm`;
        })(),
        set: true,
      },
      3: { text: `${s.pcsQty.toLocaleString()} Pcs (+${s.lossPct}%) · ${requiredRawPanels}원판`, set: true },
      4: { text: surfLabel, set: true },
      5: { text: s.bbtMode === 'universal' ? '유니버셜' : '무빙', set: true },
      6: {
        text: specialItems.length ? specialItems.join(', ') : '없음',
        set: specialItems.length > 0,
      },
      7: { text: `${s.routerKits} Kit`, set: true },
      L: {
        text: isMulti && lamCost > 0
          ? `${lamVendor} · ${Math.round(lamCost).toLocaleString()}원`
          : '미적용',
        set: isMulti && lamCost > 0,
      },
      8: { text: `Stack ${s.stack} / ${s.holeCount.toLocaleString()}홀`, set: true },
      9: { text: `${s.plateType === 'normal' ? '일반' : '펄스'} × ${s.plateCycles}회`, set: true },
      10: { text: `${s.brush} · PSR ${s.psrColor}`, set: true },
    };

    return {
      isMulti, panelQty, kitQty,
      // 두 단계 패킹
      panelInRaw, kitInPanel,
      panelsPerRaw, kitsPerPanel, kitsPerRawPanel,
      effectivePanelGuide,
      // 발주 / 원판
      pcsWithLoss, requiredRawPanels, totalKitsProduced, surplusKits,
      // 비용
      surfCost, surfHint, bbtCost, specialCost, specialItems,
      routerCost, drillCost, drillSpec, drillVendor, drillCandidates, drillIsOverride,
      plateCost, circuitCost,
      lamCost, lamSpec, lamVendor,
      filmCost, filmVendor, filmSpec, filmCount, filmCandidates,
      items, subtotal, tax, margin, grand,
      kitDirectionAI, statuses,
      filmConstraintWarn, maxFilmW, maxFilmH,
    };
  }, [state, drillVendors, drillPrices, filmVendors, filmPrices]);

  const value = {
    state,
    update,
    applyGerber,
    isGerberAuto,
    openStep,
    toggleStep,
    derived,
    reset: () => { setState(INITIAL); setGerberAutoKeys(new Set()); },
  };

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote must be used inside QuoteProvider');
  return ctx;
}
