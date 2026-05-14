import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput, HoverHint } from '../ui.jsx';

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
      <Field label="표면처리 방식" req gerberKey="surface" helpKey="surface">
        <span className="control-with-hint">
          <Segmented
            name="surf"
            value={state.surface}
            onChange={v => update('surface', v)}
            options={[
              { value: 'OSP',    label: 'OSP' },
              { value: 'TIN',    label: 'TIN' },
              { value: 'ENIG3',  label: 'ENIG 0.03μm' },
              { value: 'ENIG5',  label: 'ENIG 0.05μm' },
              { value: 'ENEPIG', label: 'ENEPIG' },
              { value: 'HASL',   label: 'HASL' },
            ]}
          />
          <HoverHint text={derived.surfHint} />
        </span>
      </Field>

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
