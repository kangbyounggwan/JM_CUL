import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuote } from '../context/QuoteContext.jsx';
import { parseGerberZip } from '../utils/parseGerber.js';
import useBodyScrollLock from '../hooks/useBodyScrollLock.js';

// 사람이 읽기 좋은 라벨 + 어느 Step에 속하는지 매핑
const FIELD_INFO = {
  thickness:  { step: 1, stepName: '원판 사이즈',  label: '원판 두께' },
  copperOuter:{ step: 1, stepName: '원판 사이즈',  label: '동박 두께' },
  structure:  { step: 2, stepName: '제품 구조',    label: '제품 구조' },
  layer:      { step: 2, stepName: '제품 구조',    label: '레이어 수' },
  material:   { step: 2, stepName: '제품 구조',    label: '재질' },
  kitOn:      { step: 3, stepName: '판넬 사이즈',  label: '킷트 사이즈 사용' },
  kitW:       { step: 3, stepName: '판넬 사이즈',  label: '킷트 가로' },
  kitH:       { step: 3, stepName: '판넬 사이즈',  label: '킷트 세로' },
  surface:    { step: 4, stepName: '표면처리',      label: '표면처리' },
  bbtPoints:  { step: 5, stepName: 'BBT',           label: 'BBT 포인트 수' },
  buildupOn:  { step: 6, stepName: '특수공정',      label: '빌드업 제품' },
  viafillOn:  { step: 6, stepName: '특수공정',      label: 'VIA Fill' },
  hpOn:       { step: 6, stepName: '특수공정',      label: 'HP 메움' },
  hplOn:      { step: 6, stepName: '특수공정',      label: 'HPL 메움' },
  holeMin:    { step: 8, stepName: '드릴',          label: '최소 홀 사이즈' },
  holeMax:    { step: 8, stepName: '드릴',          label: '최대 홀 사이즈' },
  holeCount:  { step: 8, stepName: '드릴',          label: '홀 수량' },
  psrColor:   { step: 10, stepName: '회로',         label: 'PSR 색상' },
};

const VAL_FMT = {
  structure: v => v === 'multi' ? '다층 (Multi)' : '양면 (Double)',
  material:  v => ({ 'FR4-N': 'FR-4 Normal', 'FR4-HTG': 'FR-4 High-TG', 'CEM3': 'CEM-3' }[v] || v),
  surface:   v => ({ OSP: 'OSP', TIN: 'TIN', ENIG3: 'ENIG 0.03μm', ENIG5: 'ENIG 0.05μm', ENEPIG: 'ENEPIG', HASL: 'HASL' }[v] || v),
  kitOn:     v => v ? 'ON' : 'OFF',
  buildupOn: v => v ? 'ON' : 'OFF',
  viafillOn: v => v ? 'ON' : 'OFF',
  thickness: v => `${v} mm`,
  kitW:      v => `${v} mm`,
  kitH:      v => `${v} mm`,
  holeMin:   v => `${v} mm`,
  holeMax:   v => `${v} mm`,
  layer:     v => `${v}L`,
  holeCount: v => v.toLocaleString(),
  bbtPoints: v => v.toLocaleString(),
};

export default function GerberUploadDialog({ open, onClose }) {
  const { applyGerber } = useQuote();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [parsed, setParsed] = useState(null);  // { proposed, meta }
  const [err, setErr] = useState(null);
  const [selected, setSelected] = useState({});  // key → bool
  const [dragOver, setDragOver] = useState(false);

  useBodyScrollLock(open);
  if (!open) return null;

  const processFile = async (file) => {
    if (!file) return;
    if (!/\.zip$/i.test(file.name)) {
      setErr('ZIP 파일만 업로드 가능합니다.');
      return;
    }
    setBusy(true); setErr(null); setParsed(null);
    try {
      const result = await parseGerberZip(file);
      setParsed(result);
      const initSel = {};
      Object.keys(result.proposed).forEach(k => { initSel[k] = true; });
      setSelected(initSel);
    } catch (e2) {
      setErr(e2.message || '파싱 실패');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onPick = (e) => processFile(e.target.files?.[0]);

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragOver) setDragOver(true);
  };
  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };
  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const applyAll = () => {
    if (!parsed) return;
    const toApply = {};
    Object.entries(parsed.proposed).forEach(([k, v]) => {
      if (selected[k]) toApply[k] = v;
    });
    applyGerber(toApply);
    onClose();
  };

  return createPortal((
    <div className="upload-overlay" onClick={onClose}>
      <div className="upload-dialog xwide gerber" onClick={e => e.stopPropagation()}>
        <div className="upload-header">
          <div>
            <h2>거버 데이터 업로드</h2>
            <span style={{ fontSize: 13, color: 'var(--color-body-muted)' }}>
              업체 ZIP 파일을 업로드하면 stackup CSV + 드릴 + 외곽 거버를 분석해 자동 채워줍니다.
            </span>
          </div>
          <button className="upload-close" onClick={onClose} aria-label="닫기">×</button>
        </div>

        <div className="gerber-body">
          {!parsed && (
            <div
              className={'gerber-drop' + (dragOver ? ' drag-over' : '') + (busy ? ' busy' : '')}
              onDragOver={onDragOver}
              onDragEnter={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => !busy && inputRef.current?.click()}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".zip"
                onChange={onPick}
                style={{ display: 'none' }}
              />
              <div className="gerber-drop-icon">
                {busy ? '⏳' : dragOver ? '⬇' : '📦'}
              </div>
              <div className="gerber-drop-title">
                {busy
                  ? '파싱 중...'
                  : dragOver
                    ? '여기에 놓기'
                    : '거버 ZIP 파일을 드래그하거나 클릭해서 선택'}
              </div>
              {err && <div className="uploader-status err" style={{ marginTop: 16 }}>{err}</div>}
            </div>
          )}

          {parsed && (
            <div className="gerber-result">
              <div className="gerber-meta">
                <div className="meta-row">
                  <span className="meta-label">제품명</span>
                  <span className="meta-value">{parsed.meta.modelName || '-'}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">P/N</span>
                  <span className="meta-value">{parsed.meta.partNo || '-'}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">파일 수</span>
                  <span className="meta-value">{parsed.meta.fileNames.length}개 (layer {parsed.meta.layerFileCount})</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">총 홀</span>
                  <span className="meta-value">
                    PTH {parsed.meta.pthHoles.toLocaleString()} · NPTH {parsed.meta.nthHoles.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="gerber-fields">
                <div className="gerber-fields-title">자동 채울 항목 · Step 별 분류 · 선택하여 적용</div>
                {Object.keys(parsed.proposed).length === 0 ? (
                  <p style={{ color: 'var(--color-body-muted)', fontSize: 13 }}>
                    추출된 데이터가 없습니다.
                  </p>
                ) : (() => {
                  // Step 번호로 그룹화
                  const groups = {};
                  Object.entries(parsed.proposed).forEach(([k, v]) => {
                    const info = FIELD_INFO[k] || { step: 99, stepName: '기타', label: k };
                    if (!groups[info.step]) groups[info.step] = { stepName: info.stepName, items: [] };
                    groups[info.step].items.push({ k, v, info });
                  });
                  const sorted = Object.entries(groups).sort(([a], [b]) => Number(a) - Number(b));
                  return sorted.map(([stepNum, { stepName, items }]) => (
                    <div key={stepNum} className="gerber-step-group">
                      <div className="gerber-step-group-head">
                        <span className="gerber-step-num">{stepNum}</span>
                        <span className="gerber-step-name">{stepName}</span>
                        <span className="gerber-step-count">{items.length}개</span>
                      </div>
                      {items.map(({ k, v, info }) => (
                        <label key={k} className="gerber-field-row">
                          <input
                            type="checkbox"
                            checked={!!selected[k]}
                            onChange={e => setSelected(s => ({ ...s, [k]: e.target.checked }))}
                          />
                          <span className="gerber-field-label">{info.label}</span>
                          <span className="gerber-field-value">
                            {VAL_FMT[k] ? VAL_FMT[k](v) : String(v)}
                          </span>
                        </label>
                      ))}
                    </div>
                  ));
                })()}
              </div>

              <details className="gerber-raw">
                <summary>원본 stackup 정보</summary>
                <table className="gerber-raw-table">
                  <tbody>
                    {Object.entries(parsed.meta.rawStackup || {}).map(([k, v]) => (
                      <tr key={k}><th>{k}</th><td>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </div>
          )}
        </div>

        {parsed && (
          <div className="gerber-footer">
            <button className="btn btn-secondary" onClick={() => { setParsed(null); setSelected({}); }}>
              다시 선택
            </button>
            <button className="btn btn-primary" onClick={applyAll}>
              선택한 {Object.values(selected).filter(Boolean).length}개 적용
            </button>
          </div>
        )}
      </div>
    </div>
  ), document.body);
}
