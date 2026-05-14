import { useEffect } from 'react';
import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput, Switch } from '../ui.jsx';
import { fmt } from '../../utils/format.js';

export default function Step8Drill() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[8];

  // Annual Ring 자동: 최소 홀 사이즈 × 2
  useEffect(() => {
    if (state.annualRingAuto) {
      const auto = +(state.holeMin * 2).toFixed(2);
      if (auto !== state.annualRing) update('annualRing', auto);
    }
  }, [state.holeMin, state.annualRingAuto]);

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
      <Field label="최소 홀 사이즈" gerberKey="holeMin">
        <NumInput value={state.holeMin} onChange={v => update('holeMin', v)} step={0.01} min={0.1} unit="mm" />
      </Field>

      <Field label="최대 홀 사이즈" gerberKey="holeMax">
        <NumInput value={state.holeMax} onChange={v => update('holeMax', v)} step={0.1} min={0.1} unit="mm" />
      </Field>

      <Field label="Annual Ring 자동 계산" opt="최소 홀 × 2 = 자동" helpKey="annualRing">
        <Switch checked={state.annualRingAuto} onChange={v => update('annualRingAuto', v)} />
      </Field>

      <Field label="Annual Ring" opt={state.annualRingAuto ? `자동 (홀 × 2 = ${(state.holeMin * 2).toFixed(2)}mm)` : '수동 입력'}>
        <NumInput
          value={state.annualRing}
          onChange={v => update('annualRing', v)}
          step={0.01}
          unit="mm"
        />
      </Field>

      <Field label="Stack" opt="업체 기준표 참조" helpKey="drillStack">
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

      <Field label="홀 수량" gerberKey="holeCount">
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
              업체 선택 (Stack {state.stack} · {state.holeCount.toLocaleString()}홀 · {derived.panelQty}판 기준)
            </span>
            <button
              className="shortcut-btn"
              onClick={() => update('drillVendorOverride', null)}
              title="자동 (최저가) 모드로 복귀"
              disabled={!derived.drillIsOverride}
              style={{ opacity: derived.drillIsOverride ? 1 : 0.4 }}
            >
              자동으로 복귀
            </button>
          </div>
          {derived.drillCandidates.map(c => {
            const isCurrent = c.vendor === derived.drillVendor;
            return (
              <button
                key={c.vendor}
                type="button"
                className={'vendor-rank-row clickable' + (isCurrent ? ' best' : '')}
                onClick={() => update('drillVendorOverride', c.vendor)}
                title={`${c.vendor} 선택`}
              >
                <span className="vendor">{c.vendor}</span>
                <span className="spec">{c.eh}원/홀 · 구간{c.tier}</span>
                <span className="total">{fmt(c.total)} 원</span>
              </button>
            );
          })}
        </div>
      )}
    </Step>
  );
}

