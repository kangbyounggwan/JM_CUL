import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, NumInput } from '../ui.jsx';

export default function Step7Router() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[7];

  return (
    <Step
      n={7}
      title="라우터"
      sub="Router"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 7}
      onToggle={() => toggleStep(7)}
    >
      <Field label="킷트 수량">
        <NumInput
          value={state.routerKits}
          onChange={v => update('routerKits', v)}
          min={0}
          unit="킷트"
        />
      </Field>
      <Field label="단가 (킷트당)">
        <NumInput
          value={state.routerPrice}
          onChange={v => update('routerPrice', v)}
          step={0.1}
          min={0}
          unit="원"
        />
      </Field>
    </Step>
  );
}
