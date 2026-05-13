// ─── 원판 ↔ 킷트 패킹 ───────────────────────────────
// gap: 컨테이너 가장자리 마진 + 인접 아이템 사이 간격 (둘 다 같은 값으로 적용)
//   · 컨테이너 폭 W, 아이템 폭 w, gap g → cols = floor((W - g) / (w + g))
//   · 아이템 위치: x = g + col * (w + g)

export function parseRawSize(rawSize) {
  if (rawSize === '1240x1040') return { w: 1240, h: 1040, label: '1240 × 1040' };
  if (rawSize === '1240x1090') return { w: 1240, h: 1090, label: '1240 × 1090 (특수)' };
  if (rawSize === '1090')      return { w: 1240, h: 1090, label: '1240 × 1090 (특수)' };
  const m = /^(\d+)x(\d+)$/.exec(rawSize);
  if (m) return { w: +m[1], h: +m[2], label: `${m[1]} × ${m[2]}` };
  return { w: 1240, h: 1040, label: rawSize };
}

function empty(w, h, orient) {
  return { cols: 0, rows: 0, total: 0, kits: [], w, h, orient };
}

function packPure(containerW, containerH, w, h, gap, orient) {
  if (w <= 0 || h <= 0) return empty(w, h, orient);
  const cols = Math.max(0, Math.floor((containerW - gap) / (w + gap)));
  const rows = Math.max(0, Math.floor((containerH - gap) / (h + gap)));
  if (cols === 0 || rows === 0) return empty(w, h, orient);
  const kits = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      kits.push({
        x: gap + c * (w + gap),
        y: gap + r * (h + gap),
        w, h, orient,
      });
    }
  }
  return { cols, rows, total: cols * rows, kits, w, h, orient };
}

// 수평 스트립 혼합: 위 k행 정방향, 아래 역방향
function packMixedHorizontal(containerW, containerH, w, h, gap) {
  const nCols = Math.max(0, Math.floor((containerW - gap) / (w + gap)));
  const rCols = Math.max(0, Math.floor((containerW - gap) / (h + gap)));
  const maxK  = Math.max(0, Math.floor((containerH - gap) / (h + gap)));
  let best = null;
  for (let k = 0; k <= maxK; k++) {
    // y_rot_start: 정방향 영역 종료 + gap
    const yRotStart = k > 0 ? (k + 1) * gap + k * h : gap;
    const remainH = containerH - yRotStart - gap;
    const m = remainH >= 0 ? Math.max(0, Math.floor((remainH + gap) / (w + gap))) : 0;
    const total = k * nCols + m * rCols;
    if (!best || total > best.total) {
      const kits = [];
      for (let r = 0; r < k; r++) {
        for (let c = 0; c < nCols; c++) {
          kits.push({ x: gap + c * (w + gap), y: gap + r * (h + gap), w, h, orient: 'normal' });
        }
      }
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < rCols; c++) {
          kits.push({
            x: gap + c * (h + gap),
            y: yRotStart + r * (w + gap),
            w: h, h: w,
            orient: 'rotated',
          });
        }
      }
      best = { total, normalCount: k * nCols, rotatedCount: m * rCols, kits, strategy: 'mixedH' };
    }
  }
  return best;
}

// 수직 스트립 혼합: 좌 k열 정방향, 우 역방향
function packMixedVertical(containerW, containerH, w, h, gap) {
  const nRows = Math.max(0, Math.floor((containerH - gap) / (h + gap)));
  const rRows = Math.max(0, Math.floor((containerH - gap) / (w + gap)));
  const maxK  = Math.max(0, Math.floor((containerW - gap) / (w + gap)));
  let best = null;
  for (let k = 0; k <= maxK; k++) {
    const xRotStart = k > 0 ? (k + 1) * gap + k * w : gap;
    const remainW = containerW - xRotStart - gap;
    const m = remainW >= 0 ? Math.max(0, Math.floor((remainW + gap) / (h + gap))) : 0;
    const total = k * nRows + m * rRows;
    if (!best || total > best.total) {
      const kits = [];
      for (let r = 0; r < nRows; r++) {
        for (let c = 0; c < k; c++) {
          kits.push({ x: gap + c * (w + gap), y: gap + r * (h + gap), w, h, orient: 'normal' });
        }
      }
      for (let r = 0; r < rRows; r++) {
        for (let c = 0; c < m; c++) {
          kits.push({
            x: xRotStart + c * (h + gap),
            y: gap + r * (w + gap),
            w: h, h: w,
            orient: 'rotated',
          });
        }
      }
      best = { total, normalCount: k * nRows, rotatedCount: m * rRows, kits, strategy: 'mixedV' };
    }
  }
  return best;
}

export function computeKitLayout({ rawW, rawH, kitW, kitH, guide = 0 }) {
  const normal  = packPure(rawW, rawH, kitW, kitH, guide, 'normal');
  const rotated = packPure(rawW, rawH, kitH, kitW, guide, 'rotated');
  const mixedH  = packMixedHorizontal(rawW, rawH, kitW, kitH, guide) || empty(kitW, kitH);
  const mixedV  = packMixedVertical(rawW, rawH, kitW, kitH, guide)   || empty(kitW, kitH);
  const mixed   = mixedH.total >= mixedV.total
    ? { ...mixedH, label: '혼합 (가로 분할)', normalCount: mixedH.normalCount || 0, rotatedCount: mixedH.rotatedCount || 0 }
    : { ...mixedV, label: '혼합 (세로 분할)', normalCount: mixedV.normalCount || 0, rotatedCount: mixedV.rotatedCount || 0 };

  const candidates = [
    { key: 'normal',  total: normal.total },
    { key: 'rotated', total: rotated.total },
    { key: 'mixed',   total: mixed.total },
  ];
  candidates.sort((a, b) => b.total - a.total);
  const better = candidates[0].key;
  const best = better === 'normal' ? normal : better === 'rotated' ? rotated : mixed;

  const totalArea = rawW * rawH;
  const usedArea = best.total * kitW * kitH;
  const efficiency = totalArea > 0 ? usedArea / totalArea : 0;

  return {
    rawW, rawH, guide,
    innerW: Math.max(0, rawW - 2 * guide),
    innerH: Math.max(0, rawH - 2 * guide),
    normal, rotated, mixed,
    best, better,
    totalArea, usedArea, efficiency,
  };
}
