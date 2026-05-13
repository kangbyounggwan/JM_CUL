# JM CUL — PCB 견적 시스템

FACTOR PCB 단가 자동 견적 도구. Vite + React 18.

## 빠른 시작

```bash
npm install
cp .env.example .env   # Supabase 키 채우기
npm run dev            # http://localhost:5173
```

## 구조

```
src/
├── App.jsx                ← 디바이스 라우터 (Desktop/Mobile)
├── desktop/DesktopApp.jsx ← 데스크탑 트리 (Steps + sticky viz aside)
├── mobile/MobileApp.jsx   ← 모바일 트리 (stacked, 토픽바 라이브 합계)
├── hooks/useDevice.js     ← 1024px 기준 분기
├── context/
│   ├── PricingContext.jsx ← 업로드된 단가 (localStorage)
│   └── QuoteContext.jsx   ← 견적 상태 + 도출 계산
├── components/
│   ├── steps/             ← 10단계 + 적층(다층 only)
│   ├── PanelLayoutViz.jsx ← 원판/판넬/킷트 패킹 SVG
│   ├── DataUploadDialog.jsx ← 기준 단가표 업로더 (xlsx)
│   └── QuoteSheet.jsx
├── data/pricing.js        ← 기본 단가 (드릴/필름/적층)
├── utils/
│   ├── layout.js          ← 2D 패킹 (정/역/혼합)
│   └── parsePricingExcel.js
├── lib/supabase.js        ← Supabase 클라이언트
└── design/apple-design-system.md
```

## 디자인

Apple 디자인 시스템 (Action Blue 단일 액센트, body 17px, weight 500 금지, 단일 product-shadow).
세부는 `src/design/apple-design-system.md` 참고.

## 데이터 흐름

1. **단가표** — Excel(`02_드릴_단가표.xlsx`, `03_필름_단가표.xlsx`)을 토픽바 "기준 데이터"에서 업로드 → localStorage 보관
2. **계산** — `QuoteContext`가 `state`(폼 입력) + `PricingContext`(단가) → `derived`(총 견적)
3. **시각화** — `PanelLayoutViz`가 원판→판넬→킷트 3단 패킹을 SVG로 표시

## Supabase (선택)

publishable 키만 사용하므로 클라이언트 노출 OK. 향후 단가표·견적 클라우드 동기화에 사용 예정.
