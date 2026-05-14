import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput } from '../ui.jsx';

export default function Step10Circuit() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[10];

  return (
    <Step
      n={10}
      title="회로"
      sub="Circuit"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 10}
      onToggle={() => toggleStep(10)}
      activeFlow={state.structure === 'double' ? '양면' : '다층'}
    >
      <Field label="정면 방식" req>
        <Segmented
          name="brush"
          value={state.brush}
          onChange={v => update('brush', v)}
          options={[
            { value: 'jet', label: 'Jet' },
            { value: 'belt', label: 'Belt' },
            { value: 'chemical', label: 'Chemical' },
            { value: 'custom', label: '직접 입력' },
          ]}
        />
      </Field>

      <Field label="정면 단가">
        <NumInput
          value={state.brushPrice}
          onChange={v => update('brushPrice', v)}
          min={0}
          unit="원/판넬"
        />
      </Field>

      <Field label="Dry Film 단가" opt="업체 고정값">
        <NumInput
          value={state.dfPrice}
          onChange={v => update('dfPrice', v)}
          min={0}
          unit="원/판넬"
        />
      </Field>

      <Field label="PSR 색상" req gerberKey="psrColor" helpKey="psrColor">
        <Segmented
          name="psr-color"
          value={state.psrColor}
          onChange={v => update('psrColor', v)}
          options={[
            { value: 'green', label: 'Green' },
            { value: 'black', label: 'Black' },
            { value: 'white', label: 'White' },
            { value: 'blue', label: 'Blue' },
            { value: 'red', label: 'Red' },
          ]}
        />
      </Field>

      <Field label="PSR 단가">
        <NumInput
          value={state.psrPrice}
          onChange={v => update('psrPrice', v)}
          min={0}
          unit="원/판넬"
        />
      </Field>
    </Step>
  );
}
