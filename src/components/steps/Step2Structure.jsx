import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput } from '../ui.jsx';

export default function Step2Structure() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[2];
  const isMulti = state.structure === 'multi';

  return (
    <Step
      n={2}
      title="제품 구조"
      sub="Layer Structure & Flow"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 2}
      onToggle={() => toggleStep(2)}
    >
      <Field label="제품 종류" req gerberKey="structure">
        <Segmented
          name="struct"
          value={state.structure}
          onChange={v => update('structure', v)}
          options={[
            { value: 'double', label: '양면 (Double)' },
            { value: 'multi', label: '다층 (Multi)' },
          ]}
        />
      </Field>

      {isMulti && (
        <Field label="층수 (Layer)" gerberKey="layer">
          <Segmented
            name="layer"
            value={state.layer}
            onChange={v => update('layer', Number(v))}
            options={[
              { value: 4, label: '4L' },
              { value: 6, label: '6L' },
              { value: 8, label: '8L' },
              { value: 10, label: '10L' },
            ]}
          />
        </Field>
      )}

      <Field label="재질" req opt="Base Material" gerberKey="material" helpKey="material">
        <Segmented
          name="material"
          value={state.material}
          onChange={v => update('material', v)}
          options={[
            { value: 'FR4-N',   label: 'FR-4 Normal' },
            { value: 'FR4-HTG', label: 'FR-4 High-TG' },
            { value: 'CEM3',    label: 'CEM-3' },
          ]}
        />
      </Field>

      <Field
        label="판넬 마진"
        opt={isMulti ? '다층 · 직접 입력' : '양면 · 20mm 고정'}
      >
        {isMulti ? (
          <NumInput
            value={state.panelGuide}
            onChange={v => update('panelGuide', v)}
            min={0}
            step={1}
            unit="mm (원판 ↔ 판넬)"
          />
        ) : (
          <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', fontSize: 15 }}>
            20 mm <span style={{ color: 'var(--color-body-muted)', fontWeight: 400, fontSize: 13 }}>(자동)</span>
          </span>
        )}
      </Field>

      <div className="flow-indicator">
        <span className="flow-label">{isMulti ? '다층' : '양면'} 공정 흐름</span>
        <span className="flow-chain">
          {isMulti && <><span className="chip">적층</span><span className="arrow">→</span></>}
          <span className="chip">드릴</span><span className="arrow">→</span>
          <span className="chip">도금</span><span className="arrow">→</span>
          <span className="chip">회로</span>
        </span>
      </div>
    </Step>
  );
}
