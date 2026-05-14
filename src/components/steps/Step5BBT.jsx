import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, Segmented, NumInput, Conditional } from '../ui.jsx';

export default function Step5BBT() {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[5];

  return (
    <Step
      n={5}
      title="BBT"
      sub="Bare Board Test"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 5}
      onToggle={() => toggleStep(5)}
    >
      <Field label="검사 방식" req helpKey="bbt">
        <Segmented
          name="bbt"
          value={state.bbtMode}
          onChange={v => update('bbtMode', v)}
          options={[
            { value: 'moving', label: '무빙 (기본)' },
            { value: 'universal', label: '유니버셜' },
          ]}
        />
      </Field>

      <Field label="포인트 수" opt="홀 × 패드" gerberKey="bbtPoints">
        <NumInput
          value={state.bbtPoints}
          onChange={v => update('bbtPoints', v)}
          min={0}
          unit="포인트"
        />
      </Field>

      <Field label="단가 (Point당)">
        <NumInput
          value={state.bbtPointPrice}
          onChange={v => update('bbtPointPrice', v)}
          step={0.1}
          min={0}
          unit="원"
        />
      </Field>

      <Conditional show={state.bbtMode === 'universal'}>
        <Field label="지그 제작비">
          <NumInput
            value={state.bbtJig}
            onChange={v => update('bbtJig', v)}
            min={0}
            unit="원/1회"
          />
        </Field>
      </Conditional>
    </Step>
  );
}
