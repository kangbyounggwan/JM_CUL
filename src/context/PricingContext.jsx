// localStorage에 업로드된 기준 단가표를 보관하고 컴포넌트가 구독
// 이력 관리 — 업로드 시 이전 버전을 history에 자동 보관, 복원 가능
import { createContext, useContext, useState, useCallback } from 'react';
import {
  DRILL_VENDORS as DEFAULT_DRILL_VENDORS,
  DRILL_PRICES  as DEFAULT_DRILL_PRICES,
  FILM_VENDORS  as DEFAULT_FILM_VENDORS,
  FILM_PRICES   as DEFAULT_FILM_PRICES,
} from '../data/pricing.js';

const PricingContext = createContext(null);
const LS_KEY = 'pcb-quote:pricing:v1';
const MAX_HISTORY = 10;

function loadStored() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

function saveStored(data) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('pricing 저장 실패:', e);
  }
}

function historyEntry(data) {
  return {
    at: new Date().toISOString(),
    data,
    vendorCount: Object.keys(data?.vendors || {}).length,
  };
}

export function PricingProvider({ children }) {
  const stored = loadStored();
  const [drillData,    setDrillData]    = useState(() => stored.drill || null);
  const [drillHistory, setDrillHistory] = useState(() => stored.drillHistory || []);
  const [filmData,     setFilmData]     = useState(() => stored.film || null);
  const [filmHistory,  setFilmHistory]  = useState(() => stored.filmHistory || []);

  // ── 공통 헬퍼: 업로드 시 이전 버전을 history에 push ────
  function makeUpdate(currentData, setData, currentHistory, setHistory, key, historyKey) {
    return (parsed) => {
      // 이전 버전을 history 맨 앞에 넣음 (있을 때만)
      const nextHistory = currentData
        ? [historyEntry(currentData), ...currentHistory].slice(0, MAX_HISTORY)
        : currentHistory;
      setData(parsed);
      setHistory(nextHistory);
      const cur = loadStored();
      saveStored({ ...cur, [key]: parsed, [historyKey]: nextHistory, updatedAt: new Date().toISOString() });
    };
  }

  function makeReset(setData, setHistory, key, historyKey) {
    return () => {
      setData(null);
      setHistory([]);
      const cur = loadStored();
      delete cur[key];
      delete cur[historyKey];
      saveStored(cur);
    };
  }

  function makeRestore(currentData, setData, currentHistory, setHistory, key, historyKey) {
    return (index) => {
      const target = currentHistory[index];
      if (!target) return;
      // 현재 데이터는 history로 이동, 선택된 항목은 현재로
      const newHistory = currentData
        ? [
            historyEntry(currentData),
            ...currentHistory.filter((_, i) => i !== index),
          ].slice(0, MAX_HISTORY)
        : currentHistory.filter((_, i) => i !== index);
      setData(target.data);
      setHistory(newHistory);
      const cur = loadStored();
      saveStored({ ...cur, [key]: target.data, [historyKey]: newHistory, updatedAt: new Date().toISOString() });
    };
  }

  // ── Drill ───────────────────────────────────────
  const drillVendors = drillData?.vendors || DEFAULT_DRILL_VENDORS;
  const drillPrices  = drillData?.prices  || DEFAULT_DRILL_PRICES;
  const usingUploadedDrill = !!drillData;
  const updateDrill  = useCallback(makeUpdate(drillData, setDrillData, drillHistory, setDrillHistory, 'drill', 'drillHistory'), [drillData, drillHistory]);
  const resetDrill   = useCallback(makeReset(setDrillData, setDrillHistory, 'drill', 'drillHistory'), []);
  const restoreDrill = useCallback(makeRestore(drillData, setDrillData, drillHistory, setDrillHistory, 'drill', 'drillHistory'), [drillData, drillHistory]);

  // ── Film ────────────────────────────────────────
  const filmVendors = filmData?.vendors || DEFAULT_FILM_VENDORS;
  const filmPrices  = filmData?.prices  || DEFAULT_FILM_PRICES;
  const usingUploadedFilm = !!filmData;
  const updateFilm  = useCallback(makeUpdate(filmData, setFilmData, filmHistory, setFilmHistory, 'film', 'filmHistory'), [filmData, filmHistory]);
  const resetFilm   = useCallback(makeReset(setFilmData, setFilmHistory, 'film', 'filmHistory'), []);
  const restoreFilm = useCallback(makeRestore(filmData, setFilmData, filmHistory, setFilmHistory, 'film', 'filmHistory'), [filmData, filmHistory]);

  // ── Cell-level edits (inline grid) ──────────────
  // 셀 수정 시: drillData가 null이면 기본값을 스냅샷으로 만들어 업로드 상태로 전환
  const updateDrillCell = useCallback((vendor, layer, stack, field, value) => {
    const base = drillData || { vendors: DEFAULT_DRILL_VENDORS, prices: DEFAULT_DRILL_PRICES };
    const nextPrices = { ...base.prices };
    nextPrices[vendor] = { ...(nextPrices[vendor] || {}) };
    nextPrices[vendor][layer] = { ...(nextPrices[vendor][layer] || {}) };
    nextPrices[vendor][layer][String(stack)] = {
      ...(nextPrices[vendor][layer][String(stack)] || {}),
      [field]: value,
    };
    const next = { ...base, vendors: { ...base.vendors }, prices: nextPrices };
    setDrillData(next);
    const cur = loadStored();
    saveStored({ ...cur, drill: next, updatedAt: new Date().toISOString() });
  }, [drillData]);

  const updateDrillVendorMeta = useCallback((vendor, field, value) => {
    const base = drillData || { vendors: DEFAULT_DRILL_VENDORS, prices: DEFAULT_DRILL_PRICES };
    const nextVendors = { ...base.vendors };
    nextVendors[vendor] = { ...(nextVendors[vendor] || {}), [field]: value };
    const next = { ...base, vendors: nextVendors, prices: { ...base.prices } };
    setDrillData(next);
    const cur = loadStored();
    saveStored({ ...cur, drill: next, updatedAt: new Date().toISOString() });
  }, [drillData]);

  const updateFilmCell = useCallback((vendor, idx, field, value) => {
    const base = filmData || { vendors: FILM_DEFAULT_VENDORS_COPY(), prices: FILM_DEFAULT_PRICES_COPY() };
    const nextPrices = { ...base.prices };
    const rows = (nextPrices[vendor] || []).map(r =>
      r.idx === idx ? { ...r, [field]: value } : r
    );
    nextPrices[vendor] = rows;
    const next = { ...base, vendors: { ...base.vendors }, prices: nextPrices };
    setFilmData(next);
    const cur = loadStored();
    saveStored({ ...cur, film: next, updatedAt: new Date().toISOString() });
  }, [filmData]);

  return (
    <PricingContext.Provider value={{
      drillVendors, drillPrices, drillData, drillHistory, usingUploadedDrill, updateDrill, resetDrill, restoreDrill, updateDrillCell, updateDrillVendorMeta,
      filmVendors,  filmPrices,  filmData,  filmHistory,  usingUploadedFilm,  updateFilm,  resetFilm,  restoreFilm,  updateFilmCell,
    }}>
      {children}
    </PricingContext.Provider>
  );
}

// 기본값 객체를 매번 새 사본으로 만들기 위한 헬퍼 (참조 공유 방지)
function FILM_DEFAULT_VENDORS_COPY() { return JSON.parse(JSON.stringify(DEFAULT_FILM_VENDORS)); }
function FILM_DEFAULT_PRICES_COPY()  { return JSON.parse(JSON.stringify(DEFAULT_FILM_PRICES));  }

export function usePricing() {
  const ctx = useContext(PricingContext);
  if (!ctx) throw new Error('usePricing must be used inside PricingProvider');
  return ctx;
}
