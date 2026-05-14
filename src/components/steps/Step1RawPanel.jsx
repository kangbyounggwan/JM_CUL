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

      <Field label="원판 두께" opt="고객사 제공 · 박판/일반 통합" gerberKey="thickness" helpKey="thickness">
        <Segmented
          name="thick"
          value={state.thickness}
          onChange={v => update('thickness', Number(v))}
          options={[
            { value: 0.2, label: '0.2' },
            { value: 0.4, label: '0.4' },
            { value: 0.6, label: '0.6' },
            { value: 0.8, label: '0.8' },
            { value: 1.0, label: '1.0' },
            { value: 1.2, label: '1.2' },
            { value: 1.6, label: '1.6' },
            { value: 2.0, label: '2.0' },
            { value: 2.4, label: '2.4' },
            { value: 3.2, label: '3.2' },
          ]}
        />
      </Field>

      <Field label="동박 (Outer Copper)" req opt="외층 동박 두께" gerberKey="copperOuter" helpKey="copperOuter">
        <Segmented
          name="copper-outer"
          value={state.copperOuter}
          onChange={v => update('copperOuter', Number(v))}
          options={[
            { value: 0.5, label: '1/2 oz' },
            { value: 1,   label: '1 oz' },
            { value: 2,   label: '2 oz' },
          ]}
        />
      </Field>
    </Step>
  );
}
