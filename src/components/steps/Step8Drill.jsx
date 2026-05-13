import { useState } from 'react';
import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput } from '../ui.jsx';
import { fmt } from '../../utils/format.js';

export default function Step8Drill() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[8];
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <Step
      n={8}
      title="드릴"
      sub="Drill"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 8}
      onToggle={() => toggleStep(8)}
      activeFlow={state.structure === 'double' ? '양면' : '다층'}
    >
      <Field label="최소 홀 사이즈" ai="거버 자동">
        <NumInput value={state.holeMin} onChange={v => update('holeMin', v)} step={0.01} min={0.1} unit="mm" />
      </Field>

      <Field label="Annual Ring" ai="거버 자동">
        <NumInput value={state.annualRing} onChange={v => update('annualRing', v)} step={0.01} unit="mm (= 홀 × 2)" />
      </Field>

      <Field label="Stack" opt="업체 기준표 참조">
        <Segmented
          name="stack"
          value={state.stack}
          onChange={v => update('stack', v)}
          options={[
            { value: '1', label: 'Stack 1' },
            { value: '2', label: 'Stack 2' },
            { value: '3', label: 'Stack 3' },
          ]}
        />
      </Field>

      <Field label="홀 수량">
        <NumInput value={state.holeCount} onChange={v => update('holeCount', v)} min={0} unit="홀" />
      </Field>

      <Field label="Desmear (버제거)" req>
        <Segmented
          name="desmear"
          value={state.desmear}
          onChange={v => update('desmear', v)}
          options={[
            { value: 'chemical', label: '화학적' },
            { value: 'plasma', label: '플라즈마' },
          ]}
        />
      </Field>

      <Field label="Desmear 단가">
        <NumInput value={state.desmearPrice} onChange={v => update('desmearPrice', v)} min={0} unit="원/판넬" />
      </Field>

      {derived.drillCandidates && derived.drillCandidates.length > 0 && (
        <div className="vendor-rank">
          <div className="vendor-rank-title">
            <span>
              업체 비교 (Stack {state.stack} · {state.holeCount.toLocaleString()}홀 · {derived.panelQty}판 기준)
              {derived.drillIsOverride && (
                <span className="override-tag">사용자 지정</span>
              )}
            </span>
            <button
              className="shortcut-btn"
              onClick={() => setPickerOpen(true)}
              title="업체 직접 선택"
            >
              바로가기 →
            </button>
          </div>
          {derived.drillCandidates.map((c, i) => {
            const isCurrent = c.vendor === derived.drillVendor;
            const auto = !derived.drillIsOverride && i === 0;
            return (
              <div
                key={c.vendor}
                className={
                  'vendor-rank-row'
                  + (isCurrent ? ' best' : '')
                }
              >
                <span className="rank">
                  {auto ? '★ 자동 1위' : isCurrent ? '◉ 선택됨' : `${i + 1}위`}
                </span>
                <span className="vendor">{c.vendor}</span>
                <span className="spec">{c.eh}원/홀 · 구간{c.tier}</span>
                <span className="total">{fmt(c.total)} 원</span>
              </div>
            );
          })}
        </div>
      )}

      <VendorPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        candidates={derived.drillCandidates || []}
        current={state.drillVendorOverride}
        onSelect={v => update('drillVendorOverride', v)}
      />
    </Step>
  );
}

function VendorPickerModal({ open, onClose, candidates, current, onSelect }) {
  if (!open) return null;
  return (
    <div className="vmodal-overlay" onClick={onClose}>
      <div className="vmodal" onClick={e => e.stopPropagation()}>
        <div className="vmodal-header">
          <div>
            <h3>드릴 업체 선택</h3>
            <p>자동 선정을 따르거나, 특정 업체로 강제 지정할 수 있습니다.</p>
          </div>
          <button className="vmodal-close" onClick={onClose}>×</button>
        </div>
        <div className="vmodal-body">
          <button
            className={'vmodal-row' + (!current ? ' active' : '')}
            onClick={() => { onSelect(null); onClose(); }}
          >
            <div className="vmodal-row-text">
              <strong>자동 (최저가)</strong>
              <span className="vmodal-row-sub">시스템이 매 견적마다 가장 저렴한 업체를 선정</span>
            </div>
            <span className="vmodal-row-badge">기본값</span>
          </button>
          {candidates.map((c, i) => (
            <button
              key={c.vendor}
              className={'vmodal-row' + (current === c.vendor ? ' active' : '')}
              onClick={() => { onSelect(c.vendor); onClose(); }}
            >
              <span className="vmodal-rank">{i === 0 ? '★' : i + 1}</span>
              <div className="vmodal-row-text">
                <strong>{c.vendor}</strong>
                <span className="vmodal-row-sub">{c.eh}원/홀 · 구간{c.tier}</span>
              </div>
              <span className="vmodal-row-total">{fmt(c.total)} 원</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
