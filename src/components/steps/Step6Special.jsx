import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, NumInput, Switch, CheckRow, Conditional } from '../ui.jsx';

export default function Step6Special() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[6];

  const anyHolePlug = state.hpOn || state.hplOn || state.viafillOn;

  // 홀 메움은 HP/HPL/VIA Fill 중 1개만 선택 가능 (mutual exclusion)
  const selectHolePlug = key => v => {
    if (v) {
      update('hpOn', key === 'hp');
      update('hplOn', key === 'hpl');
      update('viafillOn', key === 'viafill');
    } else {
      if (key === 'hp') update('hpOn', false);
      else if (key === 'hpl') update('hplOn', false);
      else if (key === 'viafill') update('viafillOn', false);
    }
  };

  return (
    <Step
      n={6}
      title="특수공정"
      sub="Special Process"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 6}
      onToggle={() => toggleStep(6)}
    >
      <Field label="홀 마감 처리" stack>
        <div className="check-grid">
          <CheckRow
            label="HP"
            meta="홀 메움"
            checked={state.hpOn}
            onChange={selectHolePlug('hp')}
          />
          <CheckRow
            label="HPL"
            meta="홀 메움"
            checked={state.hplOn}
            onChange={selectHolePlug('hpl')}
          />
          <CheckRow
            label="VIA Fill"
            meta="홀 메움"
            checked={state.viafillOn}
            onChange={selectHolePlug('viafill')}
          />
        </div>
      </Field>

      {anyHolePlug && (
        <Field label="홀 마감 단가">
          <NumInput
            value={state.hpPrice}
            onChange={v => update('hpPrice', v)}
            min={0}
            unit="원/판넬"
          />
        </Field>
      )}

      <Field label="빌드업 제품" gerberKey="buildupOn">
        <Switch checked={state.buildupOn} onChange={v => update('buildupOn', v)} />
      </Field>

      <Conditional show={state.buildupOn}>
        <Field label="레이저 드릴 단가">
          <NumInput
            value={state.laserPrice}
            onChange={v => update('laserPrice', v)}
            min={0}
            unit="원/판넬"
          />
        </Field>
        <Field label="윈도우 공정 단가">
          <NumInput
            value={state.windowPrice}
            onChange={v => update('windowPrice', v)}
            min={0}
            unit="원/판넬"
          />
        </Field>
        <Field label="적층 추가 횟수">
          <NumInput
            value={state.buildupCycles}
            onChange={v => update('buildupCycles', v)}
            min={0}
            unit="회"
          />
        </Field>
      </Conditional>
    </Step>
  );
}
