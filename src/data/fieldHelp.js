// ─── 필드 도움말 콘텐츠 ─────────────────────────
// 각 항목은 title, subtitle, sections[] 로 구성.
// sections[].kind = 'text' | 'table' | 'list' | 'compare' | 'callout' | 'svg' | 'swatches' | 'image'
// 이미지는 외부 URL(referenced) 또는 인라인 SVG로 표시.

// ─── 재사용 SVG 일러스트레이션 (문자열) ──────────

// 동박 두께 비교 — oz별 단면 + 트레이스 폭 비교
const SVG_COPPER_COMPARE = `
<svg viewBox="0 0 880 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="동박 두께 비교">
  <defs>
    <linearGradient id="cu-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbbf24"/><stop offset="0.5" stop-color="#d97706"/><stop offset="1" stop-color="#7c2d12"/>
    </linearGradient>
    <pattern id="fr4-grid" patternUnits="userSpaceOnUse" width="10" height="10">
      <rect width="10" height="10" fill="#fde68a"/>
      <circle cx="2" cy="2" r="0.7" fill="#92400e" opacity="0.45"/>
      <circle cx="7" cy="7" r="0.7" fill="#92400e" opacity="0.45"/>
    </pattern>
  </defs>

  <text x="440" y="34" font-size="17" font-weight="800" fill="#0066cc" text-anchor="middle" font-family="inherit">동박 무게 (oz) ↔ 실제 두께 비교</text>

  <!-- 4개 카드: 1/2oz, 1oz, 2oz, 3oz -->
  <!-- 카드 너비 200, 간격 20, 시작 x=30 -->
  <g font-family="inherit">

    <!-- 1/2 oz -->
    <g transform="translate(30,80)">
      <rect width="200" height="280" fill="#fafbfc" stroke="#d2d2d7" stroke-width="1.2" rx="10"/>
      <text x="100" y="32" font-size="22" font-weight="800" fill="#1d1d1f" text-anchor="middle">1/2 oz</text>
      <text x="100" y="52" font-size="13" fill="#6e6e73" text-anchor="middle">미세 회로 · BGA</text>

      <!-- 단면 — FR-4 + Cu trace -->
      <rect x="30" y="160" width="140" height="44" fill="url(#fr4-grid)" stroke="#92400e" stroke-width="0.8"/>
      <rect x="30" y="154" width="140" height="6"  fill="url(#cu-grad)" stroke="#7c2d12" stroke-width="0.6"/>
      <!-- 두께 화살표 -->
      <line x1="20" y1="154" x2="20" y2="160" stroke="#0066cc" stroke-width="1.4"/>
      <polygon points="20,154 16,158 24,158" fill="#0066cc"/>
      <polygon points="20,160 16,156 24,156" fill="#0066cc"/>
      <text x="14" y="159" font-size="11" font-weight="700" fill="#0066cc" text-anchor="end">18μm</text>
      <!-- 캡션 -->
      <text x="100" y="232" font-size="13" font-weight="600" fill="#1d1d1f" text-anchor="middle">두께 0.7 mil</text>
      <text x="100" y="252" font-size="12" fill="#6e6e73" text-anchor="middle">최소 선폭/간격</text>
      <text x="100" y="268" font-size="13" font-weight="700" fill="#0066cc" text-anchor="middle">0.075 mm</text>
    </g>

    <!-- 1 oz (표준) -->
    <g transform="translate(250,80)">
      <rect width="200" height="280" fill="#eaf2fe" stroke="#0066cc" stroke-width="2.2" rx="10"/>
      <text x="14" y="22" font-size="11" font-weight="700" fill="#0066cc">★ 표준</text>
      <text x="100" y="32" font-size="22" font-weight="800" fill="#1d1d1f" text-anchor="middle">1 oz</text>
      <text x="100" y="52" font-size="13" fill="#0066cc" text-anchor="middle">일반 회로 대부분</text>

      <rect x="30" y="160" width="140" height="44" fill="url(#fr4-grid)" stroke="#92400e" stroke-width="0.8"/>
      <rect x="30" y="148" width="140" height="12" fill="url(#cu-grad)" stroke="#7c2d12" stroke-width="0.6"/>
      <line x1="20" y1="148" x2="20" y2="160" stroke="#0066cc" stroke-width="1.4"/>
      <polygon points="20,148 16,152 24,152" fill="#0066cc"/>
      <polygon points="20,160 16,156 24,156" fill="#0066cc"/>
      <text x="14" y="158" font-size="11" font-weight="700" fill="#0066cc" text-anchor="end">35μm</text>
      <text x="100" y="232" font-size="13" font-weight="600" fill="#1d1d1f" text-anchor="middle">두께 1.37 mil</text>
      <text x="100" y="252" font-size="12" fill="#6e6e73" text-anchor="middle">최소 선폭/간격</text>
      <text x="100" y="268" font-size="13" font-weight="700" fill="#0066cc" text-anchor="middle">0.075 mm</text>
    </g>

    <!-- 2 oz -->
    <g transform="translate(470,80)">
      <rect width="200" height="280" fill="#fafbfc" stroke="#d2d2d7" stroke-width="1.2" rx="10"/>
      <text x="100" y="32" font-size="22" font-weight="800" fill="#1d1d1f" text-anchor="middle">2 oz</text>
      <text x="100" y="52" font-size="13" fill="#6e6e73" text-anchor="middle">전원 · 고전류</text>

      <rect x="30" y="160" width="140" height="44" fill="url(#fr4-grid)" stroke="#92400e" stroke-width="0.8"/>
      <rect x="30" y="136" width="140" height="24" fill="url(#cu-grad)" stroke="#7c2d12" stroke-width="0.6"/>
      <line x1="20" y1="136" x2="20" y2="160" stroke="#0066cc" stroke-width="1.4"/>
      <polygon points="20,136 16,140 24,140" fill="#0066cc"/>
      <polygon points="20,160 16,156 24,156" fill="#0066cc"/>
      <text x="14" y="152" font-size="11" font-weight="700" fill="#0066cc" text-anchor="end">70μm</text>
      <text x="100" y="232" font-size="13" font-weight="600" fill="#1d1d1f" text-anchor="middle">두께 2.74 mil</text>
      <text x="100" y="252" font-size="12" fill="#6e6e73" text-anchor="middle">최소 선폭/간격</text>
      <text x="100" y="268" font-size="13" font-weight="700" fill="#0066cc" text-anchor="middle">0.125 mm</text>
    </g>

    <!-- 3 oz -->
    <g transform="translate(690,80)">
      <rect width="200" height="280" fill="#fafbfc" stroke="#d2d2d7" stroke-width="1.2" rx="10"/>
      <text x="100" y="32" font-size="22" font-weight="800" fill="#1d1d1f" text-anchor="middle">3 oz</text>
      <text x="100" y="52" font-size="13" fill="#6e6e73" text-anchor="middle">Heavy copper</text>

      <rect x="30" y="160" width="140" height="44" fill="url(#fr4-grid)" stroke="#92400e" stroke-width="0.8"/>
      <rect x="30" y="124" width="140" height="36" fill="url(#cu-grad)" stroke="#7c2d12" stroke-width="0.6"/>
      <line x1="20" y1="124" x2="20" y2="160" stroke="#0066cc" stroke-width="1.4"/>
      <polygon points="20,124 16,128 24,128" fill="#0066cc"/>
      <polygon points="20,160 16,156 24,156" fill="#0066cc"/>
      <text x="14" y="146" font-size="11" font-weight="700" fill="#0066cc" text-anchor="end">105μm</text>
      <text x="100" y="232" font-size="13" font-weight="600" fill="#1d1d1f" text-anchor="middle">두께 4.1 mil</text>
      <text x="100" y="252" font-size="12" fill="#6e6e73" text-anchor="middle">최소 선폭/간격</text>
      <text x="100" y="268" font-size="13" font-weight="700" fill="#0066cc" text-anchor="middle">0.20 mm</text>
    </g>
  </g>

  <!-- 하단 범례 / 캡션 -->
  <g font-family="inherit">
    <rect x="30" y="385" width="20" height="12" fill="url(#cu-grad)" stroke="#7c2d12" stroke-width="0.6"/>
    <text x="58" y="395" font-size="13" fill="#1d1d1f">Cu (동박)</text>
    <rect x="160" y="385" width="20" height="12" fill="url(#fr4-grid)" stroke="#92400e" stroke-width="0.6"/>
    <text x="188" y="395" font-size="13" fill="#1d1d1f">FR-4 (기재)</text>
    <text x="850" y="395" font-size="12" fill="#6e6e73" text-anchor="end">단면 척도는 비교용 — 실제 두께와 비율은 다를 수 있음</text>
  </g>
</svg>`;

// CCL 측정 기준 — 0.8T 이상 / 0.6T 이하 비교
const SVG_CCL_MEASURE = `
<svg viewBox="0 0 800 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CCL 측정 기준">
  <!-- 헤더 -->
  <rect x="20" y="20" width="760" height="36" fill="#fff" stroke="#0066cc" stroke-width="2"/>
  <text x="400" y="44" font-size="18" font-weight="800" fill="#0066cc" text-anchor="middle" font-family="inherit">CCL</text>

  <!-- 왼쪽: 0.8T 이상 (Copper 포함) -->
  <g transform="translate(60,80)">
    <rect x="0" y="0"   width="280" height="34" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
    <text x="140" y="22" font-size="15" font-weight="700" fill="white" text-anchor="middle" font-family="inherit">Copper</text>
    <rect x="0" y="34"  width="280" height="42" fill="#fde68a" stroke="#92400e" stroke-width="1.2"/>
    <text x="140" y="60" font-size="15" font-weight="700" fill="#92400e" text-anchor="middle" font-family="inherit">Prepreg</text>
    <rect x="0" y="76"  width="280" height="34" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
    <text x="140" y="98" font-size="15" font-weight="700" fill="white" text-anchor="middle" font-family="inherit">Copper</text>
    <!-- 측정 화살표 (Copper 포함 전체) -->
    <line x1="294" y1="0" x2="294" y2="110" stroke="#94a3b8" stroke-width="2.4"/>
    <polygon points="294,0 288,12 300,12" fill="#94a3b8"/>
    <polygon points="294,110 288,98 300,98" fill="#94a3b8"/>
    <!-- 캡션 -->
    <text x="140" y="148" font-size="14" fill="#1d1d1f" text-anchor="middle" font-family="inherit">0.8T 이상 — Copper 포함 두께</text>
  </g>

  <!-- 오른쪽: 0.6T 이하 (Copper 불포함) -->
  <g transform="translate(460,80)">
    <rect x="0" y="0"   width="280" height="34" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
    <text x="140" y="22" font-size="15" font-weight="700" fill="white" text-anchor="middle" font-family="inherit">Copper</text>
    <rect x="0" y="34"  width="280" height="42" fill="#fde68a" stroke="#92400e" stroke-width="1.2"/>
    <text x="140" y="60" font-size="15" font-weight="700" fill="#92400e" text-anchor="middle" font-family="inherit">Prepreg</text>
    <rect x="0" y="76"  width="280" height="34" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
    <text x="140" y="98" font-size="15" font-weight="700" fill="white" text-anchor="middle" font-family="inherit">Copper</text>
    <!-- 측정 화살표 (Prepreg만) -->
    <line x1="294" y1="34" x2="294" y2="76" stroke="#94a3b8" stroke-width="2.4"/>
    <polygon points="294,34 288,46 300,46" fill="#94a3b8"/>
    <polygon points="294,76 288,64 300,64" fill="#94a3b8"/>
    <!-- 캡션 -->
    <text x="140" y="148" font-size="14" fill="#1d1d1f" text-anchor="middle" font-family="inherit">0.6T 이하 — Copper 불포함 두께</text>
  </g>
</svg>`;

// 두께별 PCB 비교 — 옆에서 본 단면 5장 비교
const SVG_THICKNESS_COMPARE = `
<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="두께별 PCB 비교">
  <!-- 5장의 보드를 두께비를 살려 그림 -->
  <g font-family="inherit">
    <!-- 0.4mm -->
    <g transform="translate(40,200)">
      <rect x="0" y="-6" width="100" height="6" fill="#10b981" stroke="#047857" stroke-width="0.6"/>
      <line x1="-14" y1="-6" x2="-6" y2="-6" stroke="#0066cc" stroke-width="1.4"/>
      <line x1="-14" y1="0" x2="-6" y2="0" stroke="#0066cc" stroke-width="1.4"/>
      <line x1="-10" y1="-6" x2="-10" y2="0" stroke="#0066cc" stroke-width="1.4"/>
      <polygon points="-10,-6 -13,-2 -7,-2" fill="#0066cc"/>
      <polygon points="-10,0 -13,-4 -7,-4" fill="#0066cc"/>
      <text x="50" y="22" font-size="15" font-weight="700" fill="#1d1d1f" text-anchor="middle">0.4 mm</text>
      <text x="50" y="40" font-size="12" fill="#6e6e73" text-anchor="middle">박판</text>
    </g>
    <!-- 0.8mm -->
    <g transform="translate(190,200)">
      <rect x="0" y="-12" width="100" height="12" fill="#10b981" stroke="#047857" stroke-width="0.6"/>
      <text x="50" y="22" font-size="15" font-weight="700" fill="#1d1d1f" text-anchor="middle">0.8 mm</text>
      <text x="50" y="40" font-size="12" fill="#6e6e73" text-anchor="middle">박판</text>
    </g>
    <!-- 1.6mm 표준 (강조) -->
    <g transform="translate(340,200)">
      <rect x="0" y="-24" width="100" height="24" fill="#10b981" stroke="#0066cc" stroke-width="2.4"/>
      <text x="50" y="22" font-size="15" font-weight="800" fill="#0066cc" text-anchor="middle">1.6 mm</text>
      <text x="50" y="40" font-size="12" fill="#0066cc" text-anchor="middle">★ 표준</text>
    </g>
    <!-- 2.4mm -->
    <g transform="translate(490,200)">
      <rect x="0" y="-36" width="100" height="36" fill="#10b981" stroke="#047857" stroke-width="0.6"/>
      <text x="50" y="22" font-size="15" font-weight="700" fill="#1d1d1f" text-anchor="middle">2.4 mm</text>
      <text x="50" y="40" font-size="12" fill="#6e6e73" text-anchor="middle">두꺼움</text>
    </g>
    <!-- 3.2mm -->
    <g transform="translate(640,200)">
      <rect x="0" y="-48" width="100" height="48" fill="#10b981" stroke="#047857" stroke-width="0.6"/>
      <text x="50" y="22" font-size="15" font-weight="700" fill="#1d1d1f" text-anchor="middle">3.2 mm</text>
      <text x="50" y="40" font-size="12" fill="#6e6e73" text-anchor="middle">후판</text>
    </g>
  </g>
  <!-- 베이스라인 -->
  <line x1="30" y1="201" x2="760" y2="201" stroke="#cbd5e1" stroke-width="1"/>
  <!-- 영향 화살표 -->
  <g font-family="inherit" font-size="13">
    <line x1="40" y1="80" x2="760" y2="80" stroke="#d93149" stroke-width="1.4" stroke-dasharray="4 3"/>
    <polygon points="760,80 752,76 752,84" fill="#d93149"/>
    <text x="40" y="70" fill="#d93149" font-weight="700">두께 ↑</text>
    <text x="760" y="70" fill="#d93149" font-weight="700" text-anchor="end">강성 ↑ · 가격 ↑ · 드릴 Stack ↓ · 가공성 ↓</text>
  </g>
  <text x="400" y="295" font-size="13" fill="#6e6e73" text-anchor="middle">두께가 다른 5종 보드 비교 (실제 비율)</text>
</svg>`;

const SVG_PCB_LAYERS = `
<svg viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PCB 단면도">
  <defs>
    <!-- Prepreg: 사선 해칭 -->
    <pattern id="prepreg-hatch" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
      <rect width="8" height="8" fill="#fde68a"/>
      <line x1="0" y1="0" x2="0" y2="8" stroke="#d97706" stroke-width="1"/>
    </pattern>
    <!-- Core: 점박이 패턴 (FR-4 유리섬유 느낌) -->
    <pattern id="core-dots" patternUnits="userSpaceOnUse" width="10" height="10">
      <rect width="10" height="10" fill="#fbbf24"/>
      <circle cx="2" cy="2" r="0.8" fill="#92400e"/>
      <circle cx="7" cy="7" r="0.8" fill="#92400e"/>
    </pattern>
    <!-- 동박: 그라데이션 -->
    <linearGradient id="cu" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f59e0b"/><stop offset="0.5" stop-color="#d97706"/><stop offset="1" stop-color="#92400e"/>
    </linearGradient>
    <!-- 솔더마스크 -->
    <linearGradient id="psr" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#16a34a"/><stop offset="1" stop-color="#065f46"/>
    </linearGradient>
  </defs>

  <!-- 보드 영역 (boardX=140, width=340) -->
  <!-- 레이어 정의 (y좌표 + 높이 + 라벨) -->
  <!-- 1) 상단 Solder Mask -->
  <rect x="140" y="50"  width="340" height="14" fill="url(#psr)" stroke="#047857" stroke-width="0.6"/>
  <!-- 2) 외층 Cu -->
  <rect x="140" y="64"  width="340" height="12" fill="url(#cu)" stroke="#7c2d12" stroke-width="0.4"/>
  <!-- 3) Prepreg -->
  <rect x="140" y="76"  width="340" height="34" fill="url(#prepreg-hatch)" stroke="#92400e" stroke-width="0.4"/>
  <!-- 4) 내층 Cu -->
  <rect x="140" y="110" width="340" height="6"  fill="url(#cu)" stroke="#7c2d12" stroke-width="0.4"/>
  <!-- 5) Core (FR-4) -->
  <rect x="140" y="116" width="340" height="80" fill="url(#core-dots)" stroke="#92400e" stroke-width="0.4"/>
  <!-- 6) 내층 Cu -->
  <rect x="140" y="196" width="340" height="6"  fill="url(#cu)" stroke="#7c2d12" stroke-width="0.4"/>
  <!-- 7) Prepreg -->
  <rect x="140" y="202" width="340" height="34" fill="url(#prepreg-hatch)" stroke="#92400e" stroke-width="0.4"/>
  <!-- 8) 외층 Cu -->
  <rect x="140" y="236" width="340" height="12" fill="url(#cu)" stroke="#7c2d12" stroke-width="0.4"/>
  <!-- 9) 하단 Solder Mask -->
  <rect x="140" y="248" width="340" height="14" fill="url(#psr)" stroke="#047857" stroke-width="0.6"/>

  <!-- 라벨 영역 (오른쪽) — 각 레이어 중심과 정확히 정렬 -->
  <g font-family="inherit" font-size="15" fill="#1d1d1f">
    <!-- 가이드: y좌표는 각 레이어의 중심 -->
    <line x1="480" y1="57"  x2="540" y2="57"  stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="57" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="61" font-weight="600">Solder Mask</text>
    <text x="550" y="76" font-size="12" fill="#6e6e73">상단 보호 잉크 · 10~25μm</text>

    <line x1="480" y1="70"  x2="540" y2="90"  stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="90" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="94" font-weight="600">Cu — 외층 (L1)</text>
    <text x="550" y="109" font-size="12" fill="#6e6e73">동박 35μm (1oz 기준)</text>

    <line x1="480" y1="93" x2="540" y2="123" stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="123" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="127" font-weight="600">Prepreg</text>
    <text x="550" y="142" font-size="12" fill="#6e6e73">미경화 수지 + 유리섬유</text>

    <line x1="480" y1="113" x2="540" y2="156" stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="156" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="160" font-weight="600">Cu — 내층 (L2)</text>
    <text x="550" y="175" font-size="12" fill="#6e6e73">내층 회로 동박 17~35μm</text>

    <line x1="480" y1="156" x2="540" y2="189" stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="189" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="193" font-weight="600">Core (FR-4)</text>
    <text x="550" y="208" font-size="12" fill="#6e6e73">경화 수지 + 유리섬유 (기재)</text>

    <line x1="480" y1="199" x2="540" y2="222" stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="222" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="226" font-weight="600">Cu — 내층 (L3)</text>

    <line x1="480" y1="219" x2="540" y2="255" stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="255" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="259" font-weight="600">Prepreg</text>

    <line x1="480" y1="242" x2="540" y2="288" stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="288" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="292" font-weight="600">Cu — 외층 (L4)</text>

    <line x1="480" y1="255" x2="540" y2="321" stroke="#1d1d1f" stroke-width="0.8"/>
    <circle cx="540" cy="321" r="2.5" fill="#1d1d1f"/>
    <text x="550" y="325" font-weight="600">Solder Mask</text>
    <text x="550" y="340" font-size="12" fill="#6e6e73">하단 보호 잉크</text>
  </g>

  <!-- 왼쪽 전체 두께 치수선 -->
  <line x1="100" y1="50" x2="100" y2="262" stroke="#0066cc" stroke-width="1.8"/>
  <line x1="92" y1="50" x2="108" y2="50" stroke="#0066cc" stroke-width="1.8"/>
  <line x1="92" y1="262" x2="108" y2="262" stroke="#0066cc" stroke-width="1.8"/>
  <polygon points="100,50 94,62 106,62" fill="#0066cc"/>
  <polygon points="100,262 94,250 106,250" fill="#0066cc"/>
  <text x="74" y="156" font-size="17" fill="#0066cc" font-weight="700" transform="rotate(-90 74 156)" text-anchor="middle">전체 두께 1.6 mm</text>

  <!-- 캡션 -->
  <text x="400" y="400" font-size="15" fill="#1d1d1f" font-weight="600" text-anchor="middle">4-layer PCB 단면도</text>
  <text x="400" y="422" font-size="13" fill="#6e6e73" text-anchor="middle">동박(Cu) ↔ 절연체(Prepreg / Core)가 교대로 적층 → 압착·경화 후 회로 완성</text>

  <!-- 범례 (좌하단) -->
  <g transform="translate(140,430)" font-family="inherit" font-size="12" fill="#1d1d1f">
    <rect width="18" height="10" fill="url(#cu)"/><text x="24" y="9">Cu (동박)</text>
    <rect x="100" width="18" height="10" fill="url(#prepreg-hatch)"/><text x="124" y="9">Prepreg</text>
    <rect x="210" width="18" height="10" fill="url(#core-dots)"/><text x="234" y="9">Core (FR-4)</text>
    <rect x="330" width="18" height="10" fill="url(#psr)"/><text x="354" y="9">Solder Mask</text>
  </g>
</svg>`;

const SVG_VCUT = `
<svg viewBox="0 0 640 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="V-cut 단면도">
  <!-- PCB 두 장 -->
  <rect x="40"  y="100" width="260" height="120" fill="#10b981" stroke="#047857" stroke-width="1.2"/>
  <rect x="340" y="100" width="260" height="120" fill="#10b981" stroke="#047857" stroke-width="1.2"/>
  <!-- 위 V홈 -->
  <polygon points="290,100 350,100 320,140" fill="#fff" stroke="#1d1d1f" stroke-width="1.2"/>
  <!-- 아래 V홈 -->
  <polygon points="290,220 350,220 320,180" fill="#fff" stroke="#1d1d1f" stroke-width="1.2"/>
  <!-- 잔여 두께 표시 -->
  <line x1="270" y1="140" x2="270" y2="180" stroke="#d93149" stroke-width="1.8"/>
  <polygon points="270,140 265,148 275,148" fill="#d93149"/>
  <polygon points="270,180 265,172 275,172" fill="#d93149"/>
  <text x="260" y="165" font-size="14" fill="#d93149" font-weight="700" text-anchor="end">잔여 두께</text>
  <text x="260" y="183" font-size="12" fill="#d93149" text-anchor="end">(≥ 1/4 board)</text>

  <!-- V각도 라벨 (위 V홈 옆) -->
  <text x="320" y="90" font-size="13" fill="#0066cc" font-weight="600" text-anchor="middle">V 각도 30°/45°/60°</text>
  <line x1="306" y1="110" x2="320" y2="135" stroke="#0066cc" stroke-width="0.8"/>
  <line x1="334" y1="110" x2="320" y2="135" stroke="#0066cc" stroke-width="0.8"/>

  <!-- 전체 보드 두께 (오른쪽 끝 외부) -->
  <line x1="620" y1="100" x2="620" y2="220" stroke="#0066cc" stroke-width="1.6"/>
  <polygon points="620,100 614,110 626,110" fill="#0066cc"/>
  <polygon points="620,220 614,210 626,210" fill="#0066cc"/>
  <text x="606" y="164" font-size="14" fill="#0066cc" font-weight="700" transform="rotate(-90 606 164)" text-anchor="middle">전체 두께</text>

  <!-- PCB 라벨 -->
  <text x="170" y="240" font-size="14" fill="#1d1d1f" font-weight="600" text-anchor="middle">PCB 1</text>
  <text x="470" y="240" font-size="14" fill="#1d1d1f" font-weight="600" text-anchor="middle">PCB 2</text>
  <text x="320" y="285" font-size="12" fill="#6e6e73" text-anchor="middle">두 V홈 사이 얇은 잔여층 → 손으로 눌러 분리 가능</text>
</svg>`;

const SVG_ANNUAL_RING = `
<svg viewBox="0 0 560 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Annual Ring">
  <!-- 패드 -->
  <circle cx="280" cy="160" r="110" fill="#d97706" stroke="#92400e" stroke-width="1.5"/>
  <!-- 홀 -->
  <circle cx="280" cy="160" r="55" fill="#ffffff" stroke="#1d1d1f" stroke-width="1.5"/>
  <!-- Annual Ring 음영 (4분할 1조각) -->
  <path d="M 280,50 A 110,110 0 0,1 390,160 L 335,160 A 55,55 0 0,0 280,105 Z" fill="#0066cc" opacity="0.18"/>
  <!-- 홀 직경 치수선 -->
  <line x1="225" y1="160" x2="335" y2="160" stroke="#0066cc" stroke-width="1.4"/>
  <polygon points="225,160 232,155 232,165" fill="#0066cc"/>
  <polygon points="335,160 328,155 328,165" fill="#0066cc"/>
  <text x="280" y="152" font-size="15" fill="#0066cc" font-weight="700" text-anchor="middle">홀</text>

  <!-- Annual Ring 치수선 -->
  <line x1="335" y1="160" x2="390" y2="160" stroke="#d93149" stroke-width="1.8"/>
  <text x="362" y="148" font-size="15" fill="#d93149" font-weight="700" text-anchor="middle">Ring</text>

  <!-- 패드 전체 직경 치수선 -->
  <line x1="170" y1="310" x2="390" y2="310" stroke="#1d1d1f" stroke-width="1.4"/>
  <polygon points="170,310 178,304 178,316" fill="#1d1d1f"/>
  <polygon points="390,310 382,304 382,316" fill="#1d1d1f"/>
  <text x="280" y="335" font-size="15" fill="#1d1d1f" font-weight="700" text-anchor="middle">패드 = 홀 + 2 × Annual Ring</text>

  <!-- 보조 라벨 -->
  <text x="430" y="100" font-size="13" fill="#0066cc">Annual Ring</text>
  <text x="430" y="118" font-size="11" fill="#6e6e73">(IPC 권장 0.05~0.1mm)</text>
  <line x1="385" y1="115" x2="425" y2="105" stroke="#0066cc" stroke-width="0.6" stroke-dasharray="3 2"/>
</svg>`;

const SVG_BBT_FLYING = `
<svg viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BBT 무빙">
  <!-- PCB -->
  <rect x="40" y="120" width="560" height="120" fill="#10b981" stroke="#047857" stroke-width="1.2"/>
  <!-- 패드 -->
  <g fill="#fbbf24" stroke="#92400e" stroke-width="0.8">
    <circle cx="120" cy="170" r="7"/>
    <circle cx="220" cy="200" r="7"/>
    <circle cx="320" cy="150" r="7"/>
    <circle cx="420" cy="210" r="7"/>
    <circle cx="520" cy="170" r="7"/>
  </g>
  <!-- 두 프로브 (위에서 PCB로 내려감) -->
  <line x1="180" y1="40" x2="120" y2="170" stroke="#0066cc" stroke-width="2.5"/>
  <line x1="380" y1="40" x2="320" y2="150" stroke="#0066cc" stroke-width="2.5"/>
  <circle cx="180" cy="40" r="10" fill="#0066cc"/>
  <circle cx="380" cy="40" r="10" fill="#0066cc"/>
  <text x="180" y="44" font-size="12" fill="white" font-weight="700" text-anchor="middle">P1</text>
  <text x="380" y="44" font-size="12" fill="white" font-weight="700" text-anchor="middle">P2</text>
  <!-- 이동 화살표 -->
  <path d="M 200,30 Q 290,10 360,30" fill="none" stroke="#6e6e73" stroke-width="1.5" stroke-dasharray="5 3"/>
  <polygon points="360,30 354,26 354,34" fill="#6e6e73"/>
  <text x="280" y="14" font-size="14" fill="#0066cc" font-weight="700" text-anchor="middle">Flying Probe — X·Y 이동하며 패드 측정</text>
  <text x="320" y="265" font-size="12" fill="#6e6e73" text-anchor="middle">지그 불필요 · 소량 생산 적합 · 검사 시간 길음</text>
</svg>`;

const SVG_BBT_BED = `
<svg viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BBT 유니버셜">
  <!-- PCB -->
  <rect x="40" y="170" width="560" height="80" fill="#10b981" stroke="#047857" stroke-width="1.2"/>
  <!-- 핀 지그 본체 -->
  <rect x="60" y="50" width="520" height="60" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.2"/>
  <!-- 다수 핀 -->
  <g stroke="#0066cc" stroke-width="2.2">
    ${Array.from({ length: 18 }, (_, i) => `<line x1="${80 + i * 30}" y1="110" x2="${80 + i * 30}" y2="170"/>`).join('')}
  </g>
  <!-- 패드 -->
  <g fill="#fbbf24" stroke="#92400e" stroke-width="0.7">
    ${Array.from({ length: 18 }, (_, i) => `<circle cx="${80 + i * 30}" cy="180" r="5"/>`).join('')}
  </g>
  <text x="320" y="38" font-size="14" fill="#0066cc" font-weight="700" text-anchor="middle">Bed-of-Nails — 모든 패드 위치에 핀 배치</text>
  <text x="320" y="80" font-size="13" fill="#475569" text-anchor="middle">Jig Fixture (PCB 모양 전용 제작)</text>
  <text x="320" y="270" font-size="12" fill="#6e6e73" text-anchor="middle">지그 제작비 발생 · 한 번에 전체 측정 · 대량 생산 적합</text>
</svg>`;

const SVG_SURFACE_FINISH = `
<svg viewBox="0 0 720 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="표면처리 비교">
  <!-- 4개 카드 (HASL / OSP / ENIG / ENEPIG) -->
  <g transform="translate(20,40)">
    <text x="80" y="0" font-size="16" font-weight="700" text-anchor="middle" fill="#1d1d1f">HASL</text>
    <rect x="0" y="20" width="160" height="36" fill="#fbbf24" stroke="#92400e" stroke-width="1.2"/>
    <path d="M0,20 Q20,4 40,20 T80,20 T120,20 T160,20 L160,56 L0,56 Z" fill="#94a3b8" stroke="#475569" stroke-width="1"/>
    <text x="80" y="80" font-size="12" text-anchor="middle" fill="#6e6e73">Sn/Pb 25~50μm</text>
    <text x="80" y="96" font-size="12" text-anchor="middle" fill="#6e6e73">요철 표면</text>
  </g>
  <g transform="translate(200,40)">
    <text x="80" y="0" font-size="16" font-weight="700" text-anchor="middle" fill="#1d1d1f">OSP</text>
    <rect x="0" y="20" width="160" height="36" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
    <rect x="0" y="20" width="160" height="6" fill="#fde68a" opacity="0.9"/>
    <text x="80" y="80" font-size="12" text-anchor="middle" fill="#6e6e73">유기막 0.2~0.5μm</text>
    <text x="80" y="96" font-size="12" text-anchor="middle" fill="#6e6e73">매우 평탄</text>
  </g>
  <g transform="translate(380,40)">
    <text x="80" y="0" font-size="16" font-weight="700" text-anchor="middle" fill="#1d1d1f">ENIG</text>
    <rect x="0" y="20" width="160" height="36" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
    <rect x="0" y="20" width="160" height="10" fill="#94a3b8"/>
    <rect x="0" y="20" width="160" height="4" fill="#fbbf24"/>
    <text x="80" y="80" font-size="12" text-anchor="middle" fill="#6e6e73">Ni 5μm + Au 0.03~0.05μm</text>
    <text x="80" y="96" font-size="12" text-anchor="middle" fill="#6e6e73">BGA · 미세 피치</text>
  </g>
  <g transform="translate(560,40)">
    <text x="80" y="0" font-size="16" font-weight="700" text-anchor="middle" fill="#1d1d1f">ENEPIG</text>
    <rect x="0" y="20" width="160" height="36" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
    <rect x="0" y="20" width="160" height="12" fill="#94a3b8"/>
    <rect x="0" y="20" width="160" height="7" fill="#a3a3a3"/>
    <rect x="0" y="20" width="160" height="3" fill="#fbbf24"/>
    <text x="80" y="80" font-size="12" text-anchor="middle" fill="#6e6e73">Ni + Pd + Au 3중</text>
    <text x="80" y="96" font-size="12" text-anchor="middle" fill="#6e6e73">와이어본딩 가능</text>
  </g>

  <!-- 범례 -->
  <g transform="translate(60,180)">
    <rect y="2" width="16" height="12" fill="#d97706"/><text x="24" y="13" font-size="13" fill="#1d1d1f">Cu (구리)</text>
    <rect x="160" y="2" width="16" height="12" fill="#94a3b8"/><text x="184" y="13" font-size="13" fill="#1d1d1f">Ni (니켈)</text>
    <rect x="320" y="2" width="16" height="12" fill="#a3a3a3"/><text x="344" y="13" font-size="13" fill="#1d1d1f">Pd (팔라듐)</text>
    <rect x="500" y="2" width="16" height="12" fill="#fbbf24"/><text x="524" y="13" font-size="13" fill="#1d1d1f">Au (금)</text>
  </g>
  <text x="360" y="270" font-size="13" fill="#6e6e73" text-anchor="middle">방식별 솔더 패드 표면 마감 단면 모식도</text>
</svg>`;

const SVG_SOLDER_MASK_DAM = `
<svg viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Solder Mask Dam">
  <!-- 보드 (녹색 PSR) -->
  <rect x="40" y="60" width="560" height="160" fill="#10b981" opacity="0.85"/>
  <!-- 패드 3개 -->
  <rect x="90"  y="120" width="100" height="60" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
  <rect x="270" y="120" width="100" height="60" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
  <rect x="450" y="120" width="100" height="60" fill="#d97706" stroke="#92400e" stroke-width="1.2"/>
  <!-- Dam 치수선 -->
  <line x1="190" y1="150" x2="270" y2="150" stroke="#d93149" stroke-width="2.4"/>
  <polygon points="190,150 198,144 198,156" fill="#d93149"/>
  <polygon points="270,150 262,144 262,156" fill="#d93149"/>
  <text x="230" y="200" font-size="15" fill="#d93149" font-weight="700" text-anchor="middle">Mask Dam</text>
  <text x="230" y="218" font-size="13" fill="#d93149" text-anchor="middle">≥ 0.10 mm</text>
  <!-- 패드 라벨 -->
  <text x="140" y="112" font-size="14" fill="#1d1d1f" text-anchor="middle" font-weight="700">Pad</text>
  <text x="320" y="112" font-size="14" fill="#1d1d1f" text-anchor="middle" font-weight="700">Pad</text>
  <text x="500" y="112" font-size="14" fill="#1d1d1f" text-anchor="middle" font-weight="700">Pad</text>
  <text x="320" y="260" font-size="13" fill="#6e6e73" text-anchor="middle">두 패드 사이를 덮는 솔더 잉크 폭 — 너무 좁으면 박리/단락 위험</text>
</svg>`;


export const FIELD_HELP = {
  // ── 재질 (Base Material) ─────────────────────
  material: {
    title: '재질',
    subtitle: 'Base Material — 베이스 원판 소재',
    sections: [
      {
        kind: 'text',
        body: 'PCB 베이스 보드의 절연 재질입니다. 유리섬유 직조와 에폭시 수지를 압착해 만들며, 등급에 따라 내열성·전기적 특성이 달라집니다.',
      },
      {
        kind: 'table',
        title: '재질별 비교',
        rows: [
          ['항목', 'FR-4 Normal', 'FR-4 High-TG', 'CEM-3'],
          ['Tg (유리전이온도)', '130~140 °C', '170~180 °C', '110~130 °C'],
          ['주 용도', '일반 소비자/산업용', '자동차·항공·고전력', '저가형, 단순 회로'],
          ['내열성', '보통', '높음 (납땜 반복 가능)', '낮음'],
          ['가격', '표준', '20~40% 비쌈', '저렴'],
          ['휘어짐', '있음', '적음', '많음'],
        ],
      },
    ],
  },

  // ── 두께 (PCB Thickness) ─────────────────────
  thickness: {
    title: '보유 원자재 두께',
    subtitle: 'Copper Clad Laminate, CCL',
    sections: [
      {
        kind: 'svg',
        title: '원판 두께 측정기준',
        caption: '0.8T 이상은 Copper 포함, 0.6T 이하는 Copper 불포함 기준',
        svg: SVG_CCL_MEASURE,
      },
      {
        kind: 'table',
        title: '원자재 두께 공차 (IPC-4101B Class BL 기준)',
        rows: [
          ['CCL 두께(mm)', '공차'],
          ['0.1',  '± 0.018'],
          ['0.15', '± 0.025'],
          ['0.2',  '± 0.038'],
          ['0.3',  '± 0.05'],
          ['0.4',  '± 0.05'],
          ['0.5',  '± 0.064'],
          ['0.6',  '± 0.064'],
          ['0.8',  '± 0.1'],
          ['1.0',  '± 0.1'],
          ['1.1',  '± 0.13'],
          ['1.2',  '± 0.13'],
          ['1.6',  '± 0.13'],
          ['2.0',  '± 0.18'],
          ['2.4',  '± 0.18'],
          ['3.2',  '± 0.23'],
        ],
      },
      {
        kind: 'text',
        body: '※ 제작 가능 두께: 0.2 ~ 5.0T',
      },
    ],
  },

  // ── 동박 (Copper Foil Thickness) ─────────────
  copperOuter: {
    title: '동박 두께',
    subtitle: 'Copper Foil Thickness — 외층 동박',
    sections: [
      {
        kind: 'svg',
        title: 'oz별 두께 단면 비교',
        caption: '1oz = 35μm. 동박이 두꺼울수록 트레이스를 그릴 때 최소 선폭/간격이 커짐.',
        svg: SVG_COPPER_COMPARE,
      },
      {
        kind: 'table',
        title: '두께 환산표',
        rows: [
          ['표기', '두께(μm)', '두께(mil)', '최소 선폭/간격', '주 용도'],
          ['1/2 oz', '18 μm', '0.7 mil', '0.075 mm', 'BGA · 미세 피치 · 고밀도'],
          ['1 oz', '35 μm', '1.37 mil', '0.075 mm', '표준 — 일반 회로 대부분'],
          ['2 oz', '70 μm', '2.74 mil', '0.125 mm', '전원 · 고전류 라인'],
          ['3 oz', '105 μm', '4.1 mil', '0.20 mm', 'Heavy copper · 모터 드라이브'],
        ],
      },
      {
        kind: 'table',
        title: '전류 용량 (1mm 선폭, 외층 25℃ 기준)',
        rows: [
          ['동박', '허용 전류'],
          ['1/2 oz', '약 12 A'],
          ['1 oz', '약 23 A'],
          ['2 oz', '약 46 A'],
          ['3 oz', '약 65 A'],
        ],
      },
      {
        kind: 'text',
        body: '※ 도금 후 외층은 +20~30μm 증가 (최종 두께 계산 시 고려)',
      },
    ],
    sources: [
      { label: 'PCBPrime — How thick is 1 oz copper', url: 'https://pcbprime.com/pcb-tips/how-thick-is-1oz-copper/' },
      { label: 'NCAB Group — Finished copper thickness', url: 'https://www.ncabgroup.com/faq/how-much-finished-copper-can-be-expected/' },
      { label: 'Saturn Electronics — Cu Trace Thickness', url: 'https://saturnelectronics.com/technology_hub/heavy_copper_resource_center/cu_trace_thickness.php' },
    ],
  },

  // ── 솔더색 (PSR Color) ─────────────────────
  psrColor: {
    title: '솔더색 (PSR)',
    subtitle: 'Solder Resist / Solder Mask — 솔더 마스크 잉크 색상',
    sections: [
      {
        kind: 'text',
        body: '동박을 보호하고 단락을 방지하는 절연 잉크입니다. 보호 성능(내열·내습·내약품성)은 잉크 조성으로 결정되며 색상 자체는 회로 동작에 영향을 주지 않습니다.',
      },
      {
        kind: 'swatches',
        title: '주요 색상 미리보기',
        items: [
          { color: '#0e7a39', label: 'Green', sub: '표준' },
          { color: '#0a5e2b', label: 'Matt Green', sub: '+10~15%' },
          { color: '#1a1a1a', label: 'Black', sub: '+30~50%' },
          { color: '#0a0a0a', label: 'Matt Black', sub: '+40~50%' },
          { color: '#f5f5f5', label: 'White', sub: '+20~30%', dark: true },
          { color: '#143d8a', label: 'Blue', sub: '+15~25%' },
          { color: '#a8121e', label: 'Red', sub: '+15~25%' },
          { color: '#d4a017', label: 'Yellow', sub: '+20~40%', dark: true },
        ],
      },
      {
        kind: 'svg',
        caption: 'Solder Mask Dam — 패드 사이 잉크 폭 (최소 권장값)',
        svg: SVG_SOLDER_MASK_DAM,
      },
      {
        kind: 'table',
        title: '색상별 특징과 비용',
        rows: [
          ['색상', '특징', '비용', 'Mask Dam 최소'],
          ['Green (녹색)', '업계 표준. AOI 호환성 최고, 4 mil dam 가능', '기본', '0.10 mm'],
          ['Matt Green', '무광. 광반사 적음, 디자인 시인성 ↑', '+10~15%', '0.10 mm'],
          ['Black (검정)', '고급감, 열 흡수 ↑, 검사 어려움, 큐어링 시간 길음', '+30~50%', '0.12 mm'],
          ['Matt Black', '무광 검정. 매우 고급, 가장 비용 높음', '+40~50%', '0.12 mm'],
          ['White (백색)', 'LED 보드 — 반사율 ↑, 황변 가능', '+20~30%', '0.12 mm'],
          ['Blue (청색)', '디자인용, 일부 산업 표준 (Arduino 등)', '+15~25%', '0.10 mm'],
          ['Red (적색)', '디자인용. 명도 차이로 검사 양호', '+15~25%', '0.10 mm'],
          ['Yellow / LED White / Clear', '특수 용도 — 디스플레이, 인테리어', '+20~50%', '0.10~0.12 mm'],
        ],
      },
    ],
    sources: [
      { label: 'AllPCB — Solder Mask Color Impact on Cost & Lead Time', url: 'https://www.allpcb.com/blog/pcb-knowledge/the-impact-of-solder-mask-color-on-pcb-manufacturing-cost-and-lead-time.html' },
      { label: 'High Quality PCB — Solder Mask Color Selection Guide', url: 'https://highqualitypcb.com/blog/pcb-solder-mask-color-selection-complete-guide/' },
      { label: 'Aivon — Solder Mask Color and Thermal Performance', url: 'https://www.aivon.com/blog/pcb-assembly/solder-mask-color-and-thermal-performance-an-in-depth-analysis/' },
    ],
  },

  // ── 표면처리 (Surface Finish) ─────────────────
  surface: {
    title: '표면처리',
    subtitle: 'Surface Finish — 솔더 패드 표면 마감',
    sections: [
      {
        kind: 'text',
        body: '노출된 솔더 패드(동박)가 산화되지 않도록 보호하고, SMT 부품 솔더링 시 접착력을 높이는 마감 처리입니다.',
      },
      {
        kind: 'svg',
        caption: '주요 표면처리 방식 단면 비교',
        svg: SVG_SURFACE_FINISH,
      },
      {
        kind: 'table',
        title: '주요 공정 방식',
        rows: [
          ['방식', '공정 요약'],
          ['HASL', '용융 솔더 dipping + hot air knife로 잉여 제거. 저렴하나 평탄도 낮아 미세 피치 부적합'],
          ['OSP', '동박 위에 얇은 유기 보호막을 도포해 산화 방지. 매우 평탄, 수명 6개월'],
          ['ENIG', '무전해 Ni + 침지 Au. 평탄도·내식성·납땜성 우수, BGA·미세 피치 적합'],
          ['ENEPIG', 'Ni + Pd + Au 3중 다층. THT/SMT/BGA/와이어본딩/Press-fit 모두 대응'],
        ],
      },
      {
        kind: 'table',
        title: '방식별 비교',
        rows: [
          ['방식', '두께', '평탄도', '수명', '적합 부품', '단가'],
          ['HASL', 'Pb/Sn 25~50μm', '낮음 (요철)', '12개월', '관통홀, 일반 SMD', '★'],
          ['OSP', 'Cu 0.2~0.5μm', '매우 평탄', '6개월', '일반 SMD', '★'],
          ['ImSn (TIN)', 'Sn 0.8~1.2μm', '평탄', '6개월', 'Press-fit', '★★'],
          ['ENIG 0.03μm', 'Au 0.03 / Ni 5μm', '평탄', '12개월+', 'BGA, Edge', '★★★★'],
          ['ENIG 0.05μm', 'Au 0.05 / Ni 5μm', '평탄', '12개월+', '고신뢰성', '★★★★★'],
          ['ENEPIG', 'Au+Pd+Ni 다층', '평탄', '12개월+', '와이어본딩+모든 패키지', '★★★★★+'],
        ],
      },
    ],
    sources: [
      { label: 'PCB Surface Finishes Introduction · PCBCart', url: 'https://www.pcbcart.com/article/content/surface-finish-intro-and-comparision.html' },
      { label: 'Sierra Circuits — Types of Surface Finishes', url: 'https://www.protoexpress.com/kb/types-of-circuit-board-surface-finishes/' },
      { label: 'JLCPCB — Choosing the right surface finish', url: 'https://jlcpcb.com/blog/choosing-the-right-surface-finish-for-your-pcb' },
    ],
  },

  // ── 표면처리 단가 분기 (OSP/TIN small kit rule) — info 항목
  surfRule: {
    title: '표면처리 계산 규칙',
    subtitle: '킷트 사이즈에 따른 단가 적용 방식',
    sections: [
      {
        kind: 'table',
        rows: [
          ['방식', '계산 규칙'],
          ['OSP / TIN', '킷트 < 150×150 → 판넬 단위 / 그 이상 → 킷트 단위'],
          ['ENIG · ENEPIG · HASL', '판넬 수 × 가로 × 세로 × 수량 단가'],
        ],
      },
    ],
  },

  // ── V-Cutting ─────────────────────────────
  vCut: {
    title: 'V-Cutting',
    subtitle: 'V-Scoring — 다중 PCB 분리용 V자 홈',
    sections: [
      {
        kind: 'text',
        body: '판넬 위 여러 PCB를 V자 단면으로 깊게 깎아, 출하 후 손으로 분리할 수 있게 하는 가공입니다. 위·아래에서 두 개의 V형 블레이드가 회전하며 점-대-점으로 일정 간격을 유지해 잔여 두께만 남깁니다.',
      },
      {
        kind: 'svg',
        caption: 'V-cut 단면 — 두 V홈 사이 잔여 두께',
        svg: SVG_VCUT,
      },
      {
        kind: 'table',
        title: '핵심 파라미터',
        rows: [
          ['항목', '값/기준'],
          ['V 각도', '20° / 30° / 45° / 60° (45° 가장 일반적)'],
          ['잔여 두께', '보드 두께의 1/4 ~ 1/3, 최소 0.4mm 이상'],
          ['용도', '직사각형 PCB · 단순 외곽 (곡선/슬롯은 라우터)'],
        ],
      },
    ],
    sources: [
      { label: 'PCBWay — V-Scoring Guide', url: 'https://www.pcbway.com/pcb_prototype/PCB_V_Scoring.html' },
      { label: 'JLCPCB — V-Cut Panelization Standards', url: 'https://jlcpcb.com/blog/technical-guidance-v-cut-panelization-standards' },
      { label: 'Multi Circuit Boards — V-Scoring', url: 'https://www.multi-circuit-boards.eu/en/pcb-design-aid/mechanics/v-scoring.html' },
    ],
  },

  // ── Annual Ring (드릴) ─────────────────────
  annualRing: {
    title: 'Annual Ring',
    subtitle: '관통홀 패드와 홀 사이의 동박 폭',
    sections: [
      {
        kind: 'text',
        body: 'PTH(Plated Through Hole) 패드에서 홀 직경을 빼고 남은 동박 링 폭입니다. 너무 좁으면 도금 불량·박리 위험이 있어 IPC 표준은 최소 0.05~0.1mm를 권장합니다.',
      },
      {
        kind: 'svg',
        caption: '패드 = 홀 + 2 × Annual Ring',
        svg: SVG_ANNUAL_RING,
      },
    ],
  },

  // ── Stack (드릴) ──────────────────────────
  drillStack: {
    title: 'Drill Stack',
    subtitle: '드릴 동시 적층 매수',
    sections: [
      {
        kind: 'text',
        body: '한 번에 드릴 비트로 뚫는 PCB 매수입니다. 두께·홀 사이즈·업체 장비에 따라 결정되며 매수가 많을수록 단가가 낮아집니다.',
      },
      {
        kind: 'table',
        rows: [
          ['Stack', '적용 조건', '단가'],
          ['1', '두꺼운 판 · 큰 홀 · 고난도', '최고'],
          ['2', '일반 표준 (1.6mm × 2매 동시)', '중간'],
          ['3', '얇은 판 · 작은 홀 · 대량생산', '최저'],
        ],
      },
    ],
  },

  // ── BBT ────────────────────────────────
  bbt: {
    title: 'BBT — Bare Board Test',
    subtitle: '회로 도통/절연 검사',
    sections: [
      {
        kind: 'text',
        body: 'PCB 회로의 도통(연결되어야 할 곳이 연결됨) + 절연(연결되면 안되는 곳이 떨어짐)을 전기적으로 검사하는 공정입니다.',
      },
      {
        kind: 'compare',
        items: [
          { title: '무빙 (Moving / Flying Probe)', body: '프로브 두 개가 X-Y로 이동하며 측정. 지그 불필요, 소량 생산에 유리. 검사 시간 ↑' },
          { title: '유니버셜 (Universal / Bed-of-Nails)', body: '핀 지그를 PCB 모양대로 제작. 지그비 발생하나 대량 생산 시 시간 단축' },
        ],
      },
      {
        kind: 'svg',
        caption: '무빙(Flying Probe) — 프로브가 X-Y로 이동',
        svg: SVG_BBT_FLYING,
      },
      {
        kind: 'svg',
        caption: '유니버셜(Bed-of-Nails) — 고정 핀 지그',
        svg: SVG_BBT_BED,
      },
    ],
  },
};

export function getFieldHelp(key) {
  return FIELD_HELP[key] || null;
}
