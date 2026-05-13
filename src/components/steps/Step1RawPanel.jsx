import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented } from '../ui.jsx';

export default function Step1RawPanel() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[1];

  return (
    <Step
      n={1}
      title="원판 사이즈"
      sub="Raw Panel Size"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 1}
      onToggle={() => toggleStep(1)}
    >
      <Field label="원판 규격" req>
        <Segmented
          name="raw-size"
          value={state.rawSize}
          onChange={v => update('rawSize', v)}
          options={[
            { value: '1240x1040', label: '1240 × 1040 (표준)' },
            { value: '1240x1090', label: '1240 × 1090 (특수)' },
          ]}
        />
      </Field>
    </Step>
  );
}
