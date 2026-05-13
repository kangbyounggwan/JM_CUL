// ─── 단가 데이터 (확정된 것만 자동) ─────────────────

export const LAMINATION = {
  '제이아이매스램': {
    priority: 1,
    prices: {
      '4_1.6':  [105000, 100000,  83000,  72000],
      '4_2.0':  [114000, 109000,  92000,  84000],
      '4_2.4':  [126000, 116000, 110000, 102000],
      '4_3.2':  [147000, 142000, 127000, 120000],
      '6_1.6':  [168000, 163000, 138000, 113000],
      '6_2.0':  [177000, 172000, 147000, 126000],
      '6_2.4':  [209000, 199000, 169000, 161000],
      '6_3.2':  [230000, 220000, 215000, 205000],
      '8_1.6':  [252000, 232000, 202000, 162000],
      '8_2.4':  [274000, 254000, 229000, 220000],
      '8_3.2':  [316000, 296000, 251000, 245000],
      '10_1.6': [356000, 336000, 296000, 266000],
      '10_2.4': [378000, 358000, 333000, 320000],
      '10_3.2': [420000, 400000, 355000, 347000],
    },
  },
};

// ─── 드릴 단가표 (출처: 02_드릴_단가표.xlsx) ─────────────
// 업체: 정원 / JK / 대한 / 나노
// 단가 구간: 소수량(구간1) / 대수량(구간2) — qtySplit 매수 기준
//   · 정원: 5매 이상 / · JK: 3매 이상 / · 대한: 구간 없음 / · 나노: 10매 이상 (Double만)
// eh = Each Hole (원/홀), sh = Sheet (원/판)

export const DRILL_VENDORS = {
  '정원': { priority: 1, qtySplit: 5,    supportsMulti: true  },
  'JK':   { priority: 2, qtySplit: 3,    supportsMulti: true  },
  '대한': { priority: 3, qtySplit: null, supportsMulti: true  },
  '나노': { priority: 4, qtySplit: 10,   supportsMulti: false },
};

export const DRILL_PRICES = {
  '정원': {
    double: {
      1: { eh1: 0.32, eh2: 0.26, sh1: 10000, sh2: 9000,  sample: 20000, extra: 5000 },
      2: { eh1: 0.16, eh2: 0.15, sh1: 7500,  sh2: 7000,  sample: null,  extra: null },
      3: { eh1: 0.12, eh2: 0.12, sh1: 6500,  sh2: 6000,  sample: null,  extra: null },
    },
    multi: {
      1: { eh1: 0.34, eh2: 0.26, sh1: 11000, sh2: 10000, sample: 25000, extra: null },
      2: { eh1: 0.20, eh2: 0.15, sh1: 8500,  sh2: 7500,  sample: null,  extra: null },
      3: { eh1: 0.16, eh2: 0.12, sh1: 7500,  sh2: 6000,  sample: null,  extra: null },
    },
  },
  'JK': {
    double: {
      1: { eh1: 0.40, eh2: 0.25, sh1: 9000, sh2: null, sample: 30000, extra: 5000 },
      2: { eh1: 0.20, eh2: 0.14, sh1: 7000, sh2: null, sample: null,  extra: null },
      3: { eh1: 0.18, eh2: 0.11, sh1: 5500, sh2: null, sample: null,  extra: null },
    },
    multi: {
      1: { eh1: 0.40, eh2: 0.26, sh1: 11000, sh2: null, sample: 30000, extra: null },
      2: { eh1: 0.20, eh2: 0.15, sh1: 8000,  sh2: null, sample: null,  extra: null },
      3: { eh1: 0.18, eh2: 0.12, sh1: 6500,  sh2: null, sample: null,  extra: null },
    },
  },
  '대한': {
    double: {
      1: { eh1: 0.25, eh2: null, sh1: 11000, sh2: null, sample: 25000, extra: 5000 },
      2: { eh1: 0.14, eh2: null, sh1: 9000,  sh2: null, sample: null,  extra: null },
      3: { eh1: 0.11, eh2: null, sh1: 7000,  sh2: null, sample: null,  extra: null },
    },
    multi: {
      1: { eh1: 0.26, eh2: null, sh1: 12000, sh2: null, sample: 30000, extra: null },
      2: { eh1: 0.15, eh2: null, sh1: 10000, sh2: null, sample: null,  extra: null },
      3: { eh1: 0.12, eh2: null, sh1: 7500,  sh2: null, sample: null,  extra: null },
    },
  },
  '나노': {
    double: {
      1: { eh1: 0.40, eh2: 0.35, sh1: 11000, sh2: null, sample: 20000, extra: 5000 },
      2: { eh1: 0.20, eh2: 0.18, sh1: 9000,  sh2: null, sample: null,  extra: null },
      3: { eh1: 0.18, eh2: 0.16, sh1: 7000,  sh2: null, sample: null,  extra: null },
    },
    // multi: 나노는 다층 미지원 (capability)
  },
};

// 단일 업체 비용 계산 (vendors + prices 주입 가능 — 업로드된 데이터 지원)
export function drillCostForVendor(vendor, layer, stack, holes, panels, vendors = DRILL_VENDORS, prices = DRILL_PRICES) {
  const meta = vendors[vendor];
  if (!meta) return null;
  if (layer === 'multi' && !meta.supportsMulti) return null;
  const p = prices[vendor]?.[layer]?.[String(stack)];
  if (!p) return null;

  const tier2 = meta.qtySplit !== null && meta.qtySplit !== undefined && panels >= meta.qtySplit;
  const eh = tier2 && p.eh2 != null ? p.eh2 : p.eh1;
  const sh = tier2 && p.sh2 != null ? p.sh2 : p.sh1;
  if (eh == null || sh == null) return null;
  const ehCost = eh * holes * panels;
  const shCost = sh * panels;
  const total = ehCost + shCost;

  return {
    vendor, layer, stack, tier: tier2 ? 2 : 1,
    eh, sh, ehCost, shCost, total,
    sample: p.sample, extra: p.extra,
  };
}

export function rankDrillVendors(layer, stack, holes, panels, vendors = DRILL_VENDORS, prices = DRILL_PRICES) {
  return Object.keys(vendors)
    .map(v => drillCostForVendor(v, layer, stack, holes, panels, vendors, prices))
    .filter(c => c !== null)
    .sort((a, b) => a.total - b.total);
}

// 레거시 호환 (사용 안 함, 점진적 폐기 예정)
export const DRILL = {
  '정원': {
    priority: 1, qtySplit: 5,
    table: {
      'double_1': { eh1: 0.32, eh2: 0.26, sh1: 10000, sh2: 9000 },
      'double_2': { eh1: 0.16, eh2: 0.15, sh1: 7500,  sh2: 7000 },
      'double_3': { eh1: 0.12, eh2: 0.12, sh1: 6500,  sh2: 6000 },
      'multi_1':  { eh1: 0.34, eh2: 0.26, sh1: 11000, sh2: 10000 },
      'multi_2':  { eh1: 0.20, eh2: 0.15, sh1: 8500,  sh2: 7500 },
      'multi_3':  { eh1: 0.16, eh2: 0.12, sh1: 7500,  sh2: 6000 },
    },
  },
};

// ─── 필름 단가표 (출처: 03_필름_단가표.xlsx) ───────────
export const FILM_VENDORS = {
  '씨앤제이': { priority: 1 },
  '피에스캠': { priority: 2 },
};

export const FILM_PRICES = {
  '씨앤제이': [
    { idx: 1, w: 508,   h: 406.4, normal: 6700,  coat: 11700 },
    { idx: 2, w: 609.6, h: 508,   normal: 8800,  coat: 13800 },
    { idx: 3, w: 762,   h: 609.6, normal: 12000, coat: 18000 },
  ],
  '피에스캠': [
    { idx: 1, w: 508,   h: 406.4, normal: 7920,  coat: 12920 },
    { idx: 2, w: 609.6, h: 508,   normal: 10560, coat: 15560 },
    { idx: 3, w: 762,   h: 609.6, normal: 14520, coat: 20520 },
  ],
};

// 패널 사이즈에 맞는 가장 작은 필름 구간을 골라, 그 안에서 최저가 업체를 선정
export function pickBestFilm(panelW, panelH, filmType = 'normal', vendors = FILM_VENDORS, prices = FILM_PRICES) {
  const candidates = [];
  Object.keys(vendors).forEach(vendor => {
    const sizes = prices[vendor] || [];
    // 가장 작은(idx 낮은) 사이즈로 패널이 들어가는 것 선택
    const fit = sizes.find(s => s.w >= panelW && s.h >= panelH) || sizes[sizes.length - 1];
    if (!fit) return;
    const unit = fit[filmType];
    if (unit == null) return;
    candidates.push({
      vendor, sizeIdx: fit.idx, sizeW: fit.w, sizeH: fit.h, unit, filmType,
    });
  });
  candidates.sort((a, b) => a.unit - b.unit);
  return candidates;
}

// 레거시 호환
export const FILM = {
  '씨앤제이': { priority: 1, sizes: FILM_PRICES['씨앤제이'] },
  '피에스캠': { priority: 2, sizes: FILM_PRICES['피에스캠'] },
};

export function areaToRange(area) {
  if (area <= 1) return { idx: 0, label: '1㎥ 이하' };
  if (area <= 3) return { idx: 1, label: '1~3㎥' };
  if (area <= 5) return { idx: 2, label: '3~5㎥' };
  return { idx: 3, label: '5㎥ 이상' };
}
