// ─── 단가표 Excel 파서 ─────────────────────────────
// 입력: ArrayBuffer (xlsx 파일)
// 출력: { vendors: {...}, prices: {...} } — DRILL_VENDORS / DRILL_PRICES 형태

import * as XLSX from 'xlsx';

export function parseDrillExcel(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { type: 'array' });
  if (!wb.SheetNames.includes('드릴 단가')) {
    throw new Error('"드릴 단가" 시트를 찾을 수 없습니다.');
  }
  const ws = wb.Sheets['드릴 단가'];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  // Header row index (찾기)
  let headerIdx = -1;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i][0] === '업체' && rows[i][1] === 'Layer' && rows[i][2] === 'Stack') {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx < 0) throw new Error('드릴 단가 헤더(업체|Layer|Stack)를 찾을 수 없습니다.');

  // qtySplit 매핑 (기본값 — '구간 정의' 시트가 있으면 덮어쓸 수도 있음)
  const defaultMeta = {
    '정원': { priority: 1, qtySplit: 5,    supportsMulti: true  },
    'JK':   { priority: 2, qtySplit: 3,    supportsMulti: true  },
    '대한': { priority: 3, qtySplit: null, supportsMulti: true  },
    '나노': { priority: 4, qtySplit: 10,   supportsMulti: false },
  };

  const prices = {};
  let currentVendor = null;
  let currentLayer = null;

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const [vendorCell, layerCell, stackCell, eh1, eh2, sh1, sh2, sample, extra] = rows[i];
    if (vendorCell) currentVendor = String(vendorCell).trim();
    if (layerCell)  currentLayer  = String(layerCell).trim().toLowerCase(); // 'double' | 'multi'
    if (!currentVendor || !currentLayer || !stackCell) continue;

    const stack = String(stackCell).trim();
    if (!prices[currentVendor]) prices[currentVendor] = {};
    if (!prices[currentVendor][currentLayer]) prices[currentVendor][currentLayer] = {};
    prices[currentVendor][currentLayer][stack] = {
      eh1: cleanNum(eh1),
      eh2: cleanNum(eh2),
      sh1: cleanNum(sh1),
      sh2: cleanNum(sh2),
      sample: cleanNum(sample),
      extra: cleanNum(extra),
    };
  }

  // 발견된 업체만 vendors에 포함
  const vendors = {};
  Object.keys(prices).forEach(v => {
    vendors[v] = defaultMeta[v] || { priority: 99, qtySplit: null, supportsMulti: Object.keys(prices[v]).includes('multi') };
  });

  return { vendors, prices };
}

function cleanNum(v) {
  if (v === '' || v === null || v === undefined || v === '-') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function parseFilmExcel(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { type: 'array' });
  if (!wb.SheetNames.includes('필름 단가')) {
    throw new Error('"필름 단가" 시트를 찾을 수 없습니다.');
  }
  const ws = wb.Sheets['필름 단가'];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  // 헤더 위치 찾기 (업체 / 구간 / 사이즈... / 단가...)
  let headerIdx = -1;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i][0] === '업체' && rows[i][1] === '구간') {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx < 0) throw new Error('필름 단가 헤더(업체|구간)를 찾을 수 없습니다.');

  const vendors = {};
  const prices = {};
  let currentVendor = null;
  for (let i = headerIdx + 2; i < rows.length; i++) {
    const row = rows[i];
    const vendorCell = row[0];
    const tier = row[1];
    const mmW = row[2];
    const mmH = row[3];
    const normalPrice = row[6];
    const coatPrice = row[7];
    const priority = row[8];

    if (vendorCell) currentVendor = String(vendorCell).trim();
    if (!currentVendor || !tier) continue;

    if (!vendors[currentVendor]) {
      vendors[currentVendor] = { priority: priority ? Number(priority) : 99 };
      prices[currentVendor] = [];
    }
    const w = cleanNum(mmW);
    const h = cleanNum(mmH);
    if (w == null || h == null) continue;
    prices[currentVendor].push({
      idx: Number(tier),
      w, h,
      normal: cleanNum(normalPrice),
      coat:   cleanNum(coatPrice),
    });
  }

  return { vendors, prices };
}
