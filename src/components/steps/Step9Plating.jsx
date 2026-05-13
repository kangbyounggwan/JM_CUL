import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput } from '../ui.jsx';

export default function Step9Plating() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[9];

  return (
    <Step
      n={9}
      title="도금"
      sub="Plating"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 9}
      onToggle={() => toggleStep(9)}
      activeFlow={state.structure === 'double' ? '양면' : '다층'}
    >
      <Field label="도금 종류" req>
        <Segmented
          name="plate"
          value={state.plateType}
          onChange={v => update('plateType', v)}
          options={[
            { value: 'normal', label: '일반' },
            { value: 'pulse', label: '펄스' },
          ]}
        />
      </Field>

      <Field label="도금 횟수" opt="두께 기반 자동">
        <NumInput
          value={state.plateCycles}
          onChange={v => update('plateCycles', v)}
          min={1}
          unit="회"
        />
      </Field>

      <Field label="도금 단가">
        <NumInput
          value={state.platePrice}
          onChange={v => update('platePrice', v)}
          min={0}
          unit="원/판넬"
        />
      </Field>
    </Step>
  );
}
