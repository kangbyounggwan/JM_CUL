import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput } from '../ui.jsx';

export default function Step4Surface() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[4];

  return (
    <Step
      n={4}
      title="표면처리"
      sub="Surface Treatment"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 4}
      onToggle={() => toggleStep(4)}
    >
      <Field label="표면처리 방식" req>
        <Segmented
          name="surf"
          value={state.surface}
          onChange={v => update('surface', v)}
          options={[
            { value: 'OSP', label: 'OSP' },
            { value: 'TIN', label: 'TIN' },
            { value: 'ENIG', label: 'ENIG' },
            { value: 'ENEPIG', label: 'ENEPIG' },
            { value: 'HASL', label: 'HASL' },
          ]}
        />
      </Field>

      <div className="field-hint">{derived.surfHint}</div>

      <Field label="단가" opt="업체 단가 직접 입력">
        <NumInput
          value={state.surfUnit}
          onChange={v => update('surfUnit', v)}
          min={0}
          unit="원/판넬"
        />
      </Field>
    </Step>
  );
}
