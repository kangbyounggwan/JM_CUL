// ─── Gerber ZIP 파서 ──────────────────────────────
// 업체에서 받은 거버 zip을 풀어 stackup CSV / 드릴 .dat / 외곽 .gbr 을 분석.
// QuoteContext state로 매핑 가능한 값들을 derived 객체로 돌려준다.

import JSZip from 'jszip';

// CSV의 "Surface Finish" 값을 state.surface 키로 매핑
const SURFACE_MAP = [
  { match: /ENIG/i,            surface: 'ENIG3' },   // 기본 0.03μm로 (사용자 변경 가능)
  { match: /ENEPIG/i,          surface: 'ENEPIG' },
  { match: /HASL/i,            surface: 'HASL' },
  { match: /OSP/i,             surface: 'OSP' },
  { match: /(Tin|TIN|Sn)/,     surface: 'TIN' },
];

// PSR/마킹 색상 → state.psrColor 키
const PSR_COLOR_MAP = [
  { match: /^green/i,  v: 'green'  },
  { match: /^black/i,  v: 'black'  },
  { match: /^white/i,  v: 'white'  },
  { match: /^blue/i,   v: 'blue'   },
  { match: /^red/i,    v: 'red'    },
];

// CSV 한 줄을 키=값으로 (간단 처리: 항목별 1행)
function parseStackupCsv(text) {
  const lines = text.split(/\r?\n/);
  const data = {};
  for (const line of lines) {
    if (!line.trim()) continue;
    // No, Items, Value 형식: "1,Date,..." / "3,Bare PCB P/N,..."
    const m = line.match(/^\s*\d+\s*,\s*([^,]+?)\s*,\s*"?([^"]*?)"?\s*$/);
    if (m) {
      data[m[1].trim()] = m[2].trim();
    }
  }
  return data;
}

// Excellon 드릴 파일 — 툴 테이블 + 좌표 라인 카운트
function parseDrillDat(text) {
  const lines = text.split(/\r?\n/);
  // T<n>C<diameter> 형식. 예: T09C0.3000, T01C2.3000
  const tools = {};
  let holeCount = 0;
  for (const line of lines) {
    const t = line.match(/^T(\d+)C([\d.]+)/);
    if (t) {
      tools[t[1]] = parseFloat(t[2]);
      continue;
    }
    // 좌표 라인 — X로 시작하는 행을 hole 1개로 카운트
    if (/^X\d/.test(line) || /^X-?\d/.test(line)) holeCount++;
  }
  const diameters = Object.values(tools).filter(d => d > 0);
  const holeMin = diameters.length ? Math.min(...diameters) : null;
  const holeMax = diameters.length ? Math.max(...diameters) : null;
  return { tools, holeCount, holeMin, holeMax };
}

// Gerber 외곽 — coord format 파싱해서 bounding box 계산
function parseOutlineGbr(text) {
  // %FSLAX44Y44*% — 정수 4, 소수 4 자리. unit %MOMM*% = mm
  const fsMatch = text.match(/%FS[LT]?[AI]?X(\d)(\d)Y(\d)(\d)/);
  const intDigits = fsMatch ? parseInt(fsMatch[1], 10) : 4;
  const decDigits = fsMatch ? parseInt(fsMatch[2], 10) : 4;
  const divisor = Math.pow(10, decDigits);
  const isMM = /%MOMM/.test(text);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  // X / Y 좌표가 나오는 모든 라인에서 값을 뽑음 (정수 형태)
  const re = /X(-?\d+)|Y(-?\d+)/g;
  let lastX = null, lastY = null;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m[1] !== undefined) lastX = parseInt(m[1], 10) / divisor;
    if (m[2] !== undefined) lastY = parseInt(m[2], 10) / divisor;
    if (lastX !== null) { if (lastX < minX) minX = lastX; if (lastX > maxX) maxX = lastX; }
    if (lastY !== null) { if (lastY < minY) minY = lastY; if (lastY > maxY) maxY = lastY; }
  }
  if (!Number.isFinite(minX)) return null;
  const w = +(maxX - minX).toFixed(2);
  const h = +(maxY - minY).toFixed(2);
  // mm가 아니면 inch → mm 변환
  const factor = isMM ? 1 : 25.4;
  return { w: +(w * factor).toFixed(2), h: +(h * factor).toFixed(2), unit: 'mm' };
}

// CSV 의 "Single PCB Size" 텍스트(예: "134x69mm") → { w, h }
function parsePcbSizeString(s) {
  if (!s) return null;
  const m = s.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/i);
  if (!m) return null;
  return { w: parseFloat(m[1]), h: parseFloat(m[2]) };
}

// 외부 진입점 — file (Blob/File) 받아서 파싱 결과 반환
export async function parseGerberZip(file) {
  const zip = await JSZip.loadAsync(file);
  const fileNames = Object.keys(zip.files);

  // 카테고리별 파일 분리
  const csvFile = fileNames.find(n => /pcb_stackup.*\.csv$/i.test(n));
  const outlineFile = fileNames.find(n => /pcb_outline.*\.gbr$/i.test(n));
  const drillPthFile = fileNames.find(n => /pcb_drill_pth.*\.dat$/i.test(n))
                    || fileNames.find(n => /pcb_drill_pth.*\.gbr$/i.test(n));
  const drillNthFile = fileNames.find(n => /pcb_drill_nth.*\.dat$/i.test(n));
  const layerFiles = fileNames.filter(n => /pcb_layer_\d+.*\.gbr$/i.test(n));

  // 비동기 텍스트 읽기
  const readText = async (name) => name ? zip.files[name].async('string') : null;
  const [csvText, outlineText, drillPthText, drillNthText] = await Promise.all([
    readText(csvFile),
    readText(outlineFile),
    readText(drillPthFile),
    readText(drillNthFile),
  ]);

  const stackup = csvText ? parseStackupCsv(csvText) : {};
  const outline = outlineText ? parseOutlineGbr(outlineText) : null;
  const drillPth = drillPthText ? parseDrillDat(drillPthText) : null;
  const drillNth = drillNthText ? parseDrillDat(drillNthText) : null;

  // 통합 hole 정보
  const allDia = [
    ...(drillPth ? Object.values(drillPth.tools) : []),
    ...(drillNth ? Object.values(drillNth.tools) : []),
  ].filter(d => d > 0);
  const totalHoles = (drillPth?.holeCount || 0) + (drillNth?.holeCount || 0);
  const holeMin = allDia.length ? +Math.min(...allDia).toFixed(2) : null;
  const holeMax = allDia.length ? +Math.max(...allDia).toFixed(2) : null;

  // ── State 매핑 후보값 ───────────────────────────
  const proposed = {};
  const meta = {};

  // 두께
  const thickness = parseFloat(stackup['PCB Thickness']);
  if (Number.isFinite(thickness) && thickness > 0) {
    proposed.thickness = thickness;
  }

  // 레이어 수 / 구조
  const layer = parseInt(stackup['Layer Count'], 10) || layerFiles.length;
  if (layer) {
    proposed.layer = layer;
    proposed.structure = layer > 2 ? 'multi' : 'double';
  }

  // 재질
  const mat = (stackup['PCB Material'] || '').toUpperCase();
  if (/HIGH.*TG|HTG|TG\s*1[5-9]\d/.test(mat))      proposed.material = 'FR4-HTG';
  else if (/FR.?4/.test(mat))                      proposed.material = 'FR4-N';
  else if (/CEM/.test(mat))                        proposed.material = 'CEM3';

  // 표면처리
  const surf = stackup['Surface Finish'] || '';
  for (const m of SURFACE_MAP) {
    if (m.match.test(surf)) { proposed.surface = m.surface; break; }
  }

  // PSR 색상
  const sr = stackup['Solder Resist Color'] || '';
  for (const m of PSR_COLOR_MAP) {
    if (m.match.test(sr)) { proposed.psrColor = m.v; break; }
  }

  // 킷트 크기 (Single PCB Size 우선, 없으면 outline에서)
  const cs = parsePcbSizeString(stackup['Single PCB Size']);
  if (cs) {
    proposed.kitW = cs.w;
    proposed.kitH = cs.h;
    proposed.kitOn = true;
  } else if (outline) {
    proposed.kitW = outline.w;
    proposed.kitH = outline.h;
    proposed.kitOn = true;
  }

  // 빌드업
  const pcbType = stackup['PCB Type'] || '';
  if (/build.?up/i.test(pcbType)) {
    proposed.buildupOn = true;
  }

  // 비아 플러깅 (Yes 면 VIAFILL ON 추정)
  const viaPlug = stackup['Via Plugging'] || '';
  if (/yes/i.test(viaPlug)) {
    proposed.viafillOn = true;
  }

  // 드릴 — 홀 수, 최소/최대 홀 사이즈
  if (totalHoles > 0)    proposed.holeCount = totalHoles;
  if (holeMin != null)   proposed.holeMin = holeMin;
  if (holeMax != null)   proposed.holeMax = holeMax;

  // BBT 포인트 추정 (PTH 양쪽 = ×2)
  if (drillPth?.holeCount) proposed.bbtPoints = drillPth.holeCount * 2;

  // ── 사용자에게 보여줄 메타정보 ─────────────────
  meta.fileNames = fileNames;
  meta.modelName = stackup['Model Name'];
  meta.partNo = stackup['Bare PCB P/N'];
  meta.date = stackup['Date'];
  meta.rawStackup = stackup;
  meta.layerFileCount = layerFiles.length;
  meta.tools = { pth: drillPth?.tools || {}, nth: drillNth?.tools || {} };
  meta.outline = outline;
  meta.totalHoles = totalHoles;
  meta.pthHoles = drillPth?.holeCount || 0;
  meta.nthHoles = drillNth?.holeCount || 0;

  return { proposed, meta };
}
