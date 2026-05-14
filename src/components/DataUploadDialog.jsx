import { useRef, useState, useEffect } from 'react';
import { usePricing } from '../context/PricingContext.jsx';
import { parseDrillExcel, parseFilmExcel } from '../utils/parsePricingExcel.js';
import { fmt } from '../utils/format.js';
import { checkSupabaseConnection, isSupabaseConfigured } from '../lib/supabase.js';
import useBodyScrollLock from '../hooks/useBodyScrollLock.js';

const CATEGORIES = [
  { key: 'drill',      label: '드릴 단가표', sub: '02_드릴_단가표.xlsx', available: true },
  { key: 'film',       label: '필름 단가표', sub: '03_필름_단가표.xlsx', available: true },
  { key: 'lamination', label: '적층 단가표', sub: '추후 지원 예정',       available: false },
];

export default function DataUploadDialog({ open, onClose }) {
  const [selectedCategory, setSelectedCategory] = useState('drill');
  const [selectedVendor, setSelectedVendor] = useState(null);

  useEffect(() => { setSelectedVendor(null); }, [selectedCategory]);
  useBodyScrollLock(open);
  if (!open) return null;

  return (
    <div className="upload-overlay" onClick={onClose}>
      <div className="upload-dialog xwide" onClick={e => e.stopPropagation()}>
        <div className="upload-header">
          <div>
            <h2>기준 데이터 관리</h2>
            <SupabaseStatus />
          </div>
          <button className="upload-close" onClick={onClose} aria-label="닫기">×</button>
        </div>
        <div className="upload-body-3col">
          <CategoryPane
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
          <VendorPane
            category={selectedCategory}
            selected={selectedVendor}
            onSelect={setSelectedVendor}
          />
          <DetailPane
            category={selectedCategory}
            vendor={selectedVendor}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Pane 1 — 카테고리 ─────────────────────────────
function CategoryPane({ selected, onSelect }) {
  return (
    <aside className="upload-pane upload-pane-cat">
      <p className="pane-hint">단가표 카테고리</p>
      {CATEGORIES.map(c => (
        <button
          key={c.key}
          className={'pane-tab' + (selected === c.key ? ' active' : '') + (c.available ? '' : ' disabled')}
          onClick={() => onSelect(c.key)}
        >
          <span className="pane-tab-label">{c.label}</span>
          <span className="pane-tab-sub">{c.sub}</span>
        </button>
      ))}
    </aside>
  );
}

// ─── Pane 2 — 업체 목록 + 업로드 액션 ───────────────
function VendorPane({ category, selected, onSelect }) {
  const pricing = usePricing();

  if (category === 'lamination') {
    return <StubPane title="적층 단가표" note="해당 단가표 형식이 결정되면 파서를 추가합니다." />;
  }

  const isDrill = category === 'drill';
  const vendors = isDrill ? pricing.drillVendors : pricing.filmVendors;
  const using   = isDrill ? pricing.usingUploadedDrill : pricing.usingUploadedFilm;

  const upload = isDrill
    ? { onUpload: parseDrillExcel, setter: pricing.updateDrill, reset: pricing.resetDrill }
    : { onUpload: parseFilmExcel,  setter: pricing.updateFilm,  reset: pricing.resetFilm  };

  return (
    <aside className="upload-pane upload-pane-vendor">
      <UploadActions
        using={using}
        parse={upload.onUpload}
        save={upload.setter}
        reset={upload.reset}
      />
      <p className="pane-hint">업체 ({Object.keys(vendors).length})</p>
      <ul className="vendor-list">
        {Object.entries(vendors)
          .sort(([, a], [, b]) => (a.priority || 99) - (b.priority || 99))
          .map(([name, meta]) => (
            <li key={name}>
              <button
                className={'vendor-list-item' + (selected === name ? ' active' : '')}
                onClick={() => onSelect(name)}
              >
                <span className="vendor-list-priority">{meta.priority || '?'}</span>
                <div className="vendor-list-text">
                  <span className="vendor-list-name">{name}</span>
                  <span className="vendor-list-meta">
                    {isDrill
                      ? (meta.qtySplit
                          ? `대수량 ${meta.qtySplit}매`
                          : '단일 단가')
                          + (meta.supportsMulti === false ? ' · Multi 미지원' : '')
                      : '필름 3구간'}
                  </span>
                </div>
              </button>
            </li>
          ))}
      </ul>
    </aside>
  );
}

function UploadActions({ using, parse, save, reset }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  const onPick = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setStatus(null);
    try {
      const ab = await file.arrayBuffer();
      const parsed = parse(ab);
      save(parsed);
      const vc = Object.keys(parsed.vendors).length;
      setStatus({ type: 'ok', msg: `반영 완료 — ${vc}개 업체` });
    } catch (err) {
      setStatus({ type: 'err', msg: err.message || '파싱 실패' });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="upload-actions">
      {using && <div className="upload-badge-row"><span className="uploader-badge">업로드 사용 중</span></div>}
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={onPick}
        style={{ display: 'none' }}
      />
      <button
        className="btn btn-primary btn-block"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        {busy ? '파싱 중...' : (using ? 'Excel 재업로드' : 'Excel 파일 선택')}
      </button>
      {using && (
        <button className="btn btn-secondary btn-block" onClick={reset}>
          기본값 복원
        </button>
      )}
      {status && (
        <div className={'uploader-status ' + status.type}>{status.msg}</div>
      )}
    </div>
  );
}

// ─── Pane 3 — 세부 단가 (선택된 업체) ───────────────
function DetailPane({ category, vendor }) {
  const pricing = usePricing();

  if (category === 'lamination') {
    return (
      <main className="upload-pane upload-pane-detail">
        <EmptyState title="적층 단가표" message="해당 카테고리는 추후 지원 예정입니다." />
      </main>
    );
  }

  const isDrill = category === 'drill';
  const vendors = isDrill ? pricing.drillVendors : pricing.filmVendors;
  const prices  = isDrill ? pricing.drillPrices  : pricing.filmPrices;

  if (!vendor) {
    return (
      <main className="upload-pane upload-pane-detail">
        <EmptyState
          title="업체 선택"
          message={`왼쪽 목록에서 업체를 선택하면 단가가 표시됩니다.`}
        />
      </main>
    );
  }

  const meta = vendors[vendor];
  if (!meta) {
    return (
      <main className="upload-pane upload-pane-detail">
        <EmptyState title="업체 없음" message="해당 업체 데이터를 찾을 수 없습니다." />
      </main>
    );
  }

  return (
    <main className="upload-pane upload-pane-detail">
      <div className="detail-head">
        <div>
          <h3>{vendor}</h3>
          <span className="detail-meta">
            우선순위 {meta.priority}
            {isDrill && (meta.qtySplit ? ` · 대수량 분기 ${meta.qtySplit}매` : ' · 단일 단가')}
            {isDrill && meta.supportsMulti === false && ' · Multi 미지원'}
          </span>
        </div>
      </div>
      {isDrill
        ? <DrillPriceTable vendor={vendor} prices={prices[vendor] || {}} />
        : <FilmPriceTable  vendor={vendor} prices={prices[vendor] || []} />}
    </main>
  );
}

function DrillPriceTable({ vendor, prices }) {
  const { updateDrillCell } = usePricing();
  const layerOrder = ['double', 'multi'];
  return (
    <div className="detail-tables">
      {layerOrder.map(layer => {
        const stacks = prices[layer];
        if (!stacks) return null;
        return (
          <section key={layer} className="detail-table-section">
            <h4 className="detail-section-title">{layer === 'double' ? 'Double · 양면' : 'Multi · 다층'}</h4>
            <table className="vendor-price-table editable">
              <thead>
                <tr>
                  <th>Stack</th>
                  <th className="num">EH 구간1</th>
                  <th className="num">EH 구간2</th>
                  <th className="num">Sheet 구간1</th>
                  <th className="num">Sheet 구간2</th>
                  <th className="num">Sample</th>
                  <th className="num">Extra</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(stacks)
                  .sort(([a], [b]) => Number(a) - Number(b))
                  .map(([stack, p]) => (
                    <tr key={stack}>
                      <td>{stack}</td>
                      <EditableNumCell value={p.eh1} step={0.01} onCommit={v => updateDrillCell(vendor, layer, stack, 'eh1', v)} />
                      <EditableNumCell value={p.eh2} step={0.01} onCommit={v => updateDrillCell(vendor, layer, stack, 'eh2', v)} />
                      <EditableNumCell value={p.sh1} step={100} format="comma" onCommit={v => updateDrillCell(vendor, layer, stack, 'sh1', v)} />
                      <EditableNumCell value={p.sh2} step={100} format="comma" onCommit={v => updateDrillCell(vendor, layer, stack, 'sh2', v)} />
                      <EditableNumCell value={p.sample} step={1000} format="comma" onCommit={v => updateDrillCell(vendor, layer, stack, 'sample', v)} />
                      <EditableNumCell value={p.extra}  step={1000} format="comma" onCommit={v => updateDrillCell(vendor, layer, stack, 'extra', v)} />
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        );
      })}
      <p className="detail-hint">
        ◆ 셀을 클릭해서 값 수정 후 Enter 또는 다른 곳 클릭 시 즉시 저장됩니다. 빈 셀(<code>-</code>)은 값을 입력하면 활성화됩니다.
      </p>
    </div>
  );
}

function FilmPriceTable({ vendor, prices }) {
  const { updateFilmCell } = usePricing();
  return (
    <div className="detail-tables">
      <section className="detail-table-section">
        <h4 className="detail-section-title">필름 사이즈 · 단가</h4>
        <table className="vendor-price-table editable">
          <thead>
            <tr>
              <th>구간</th>
              <th className="num">가로 mm</th>
              <th className="num">세로 mm</th>
              <th>사이즈 inch</th>
              <th className="num">일반</th>
              <th className="num">코팅</th>
            </tr>
          </thead>
          <tbody>
            {prices.map(s => (
              <tr key={s.idx}>
                <td>{s.idx}</td>
                <EditableNumCell value={s.w} step={0.1} onCommit={v => updateFilmCell(vendor, s.idx, 'w', v)} />
                <EditableNumCell value={s.h} step={0.1} onCommit={v => updateFilmCell(vendor, s.idx, 'h', v)} />
                <td>{(s.w / 25.4).toFixed(0)} × {(s.h / 25.4).toFixed(0)}</td>
                <EditableNumCell value={s.normal} step={100} format="comma" onCommit={v => updateFilmCell(vendor, s.idx, 'normal', v)} />
                <EditableNumCell value={s.coat}   step={100} format="comma" onCommit={v => updateFilmCell(vendor, s.idx, 'coat',   v)} />
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="detail-hint">
        ◆ 셀 클릭 → 값 입력 → Enter / 포커스 이동 시 즉시 저장. inch는 mm 기반 자동 계산.
      </p>
    </div>
  );
}

// ─── 편집 가능한 숫자 셀 ──────────────────────────
function EditableNumCell({ value, step = 1, format, onCommit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const display = value == null
    ? '-'
    : format === 'comma' ? fmt(value) : value;

  const commit = () => {
    setEditing(false);
    if (draft === '' || draft === '-') {
      if (value != null) onCommit(null);
      return;
    }
    const n = Number(draft);
    if (!Number.isFinite(n)) return;
    if (n !== value) onCommit(n);
  };

  if (!editing) {
    return (
      <td
        className={'num editable-cell' + (value == null ? ' empty' : '')}
        onClick={() => { setDraft(value == null ? '' : String(value)); setEditing(true); }}
        title="클릭하여 수정"
      >
        {display}
      </td>
    );
  }

  return (
    <td className="num editable-cell editing">
      <input
        autoFocus
        type="number"
        step={step}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === 'Enter') { e.currentTarget.blur(); }
          else if (e.key === 'Escape') { setEditing(false); }
        }}
      />
    </td>
  );
}

// ─── Helpers ──────────────────────────────────────
function EmptyState({ title, message }) {
  return (
    <div className="detail-empty">
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}

function StubPane({ title, note }) {
  return (
    <aside className="upload-pane upload-pane-vendor">
      <div className="upload-actions">
        <span className="uploader-badge muted">준비 중</span>
      </div>
      <p className="pane-hint">{title}</p>
      <p style={{ fontSize: 12, color: 'var(--color-body-muted)', padding: '0 4px' }}>{note}</p>
    </aside>
  );
}

function SupabaseStatus() {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    if (!isSupabaseConfigured) { setState({ status: 'unconfigured' }); return; }
    let cancelled = false;
    checkSupabaseConnection().then(r => {
      if (!cancelled) setState(r.ok ? { status: 'ok', url: r.url } : { status: 'err', reason: r.reason });
    });
    return () => { cancelled = true; };
  }, []);

  let dot, text;
  if (state.status === 'loading')      { dot = 'loading'; text = 'Supabase 연결 확인 중...'; }
  else if (state.status === 'ok')      { dot = 'ok';      text = 'Supabase 연결됨'; }
  else if (state.status === 'unconfigured') { dot = 'warn'; text = 'Supabase 미설정'; }
  else                                  { dot = 'err';     text = `Supabase 연결 실패: ${state.reason}`; }

  return (
    <div className="supabase-status">
      <span className={'supabase-dot ' + dot} />
      <span className="supabase-text">{text}</span>
    </div>
  );
}
