import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field, NumInput, Switch, Segmented, Conditional, AICard } from '../ui.jsx';
import PanelLayoutViz from '../PanelLayoutViz.jsx';

export default function Step3PanelSize({ inlineViz = false }) {
  const { state, update, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses[3];

  const formFields = (
    <>
      <Field label="발주 수량 (Pcs)" req>
        <NumInput value={state.pcsQty} onChange={v => update('pcsQty', v)} min={1} unit="EA" />
      </Field>

      <Field label="Loss" opt="손실율 직접 입력">
        <NumInput
          value={state.lossPct}
          onChange={v => update('lossPct', v)}
          min={0}
          max={100}
          step={0.1}
          unit="%"
        />
      </Field>

      <Field label="판넬 가로 × 세로" req opt="고객사 제공 또는 필름 사이즈">
        <span className="input-with-unit">
          <NumInput value={state.panelW} onChange={v => update('panelW', v)} step={0.1} />
          <span>×</span>
          <NumInput value={state.panelH} onChange={v => update('panelH', v)} step={0.1} />
          <span className="unit">mm</span>
        </span>
      </Field>

      <Field label="킷트 사이즈">
        <Switch checked={state.kitOn} onChange={v => update('kitOn', v)} />
      </Field>

      <Conditional show={state.kitOn}>
        <Field label="킷트 가로 × 세로" opt="고객사 제공">
          <span className="input-with-unit">
            <NumInput value={state.kitW} onChange={v => update('kitW', v)} step={0.1} />
            <span>×</span>
            <NumInput value={state.kitH} onChange={v => update('kitH', v)} step={0.1} />
            <span className="unit">mm</span>
          </span>
        </Field>

        <Field label="킷트 가이드 유무" opt="체크 시 2mm · 해제 시 3mm">
          <Switch
            checked={state.guideOn}
            onChange={v => {
              update('guideOn', v);
              update('guideSize', v ? 2 : 3);
            }}
          />
        </Field>

        <Field label="킷트 사이 간격" req opt="가장자리 마진 = 킷트 사이 간격 (직접 수정 가능)">
          <NumInput
            value={state.guideSize}
            onChange={v => update('guideSize', v)}
            step={0.1}
            min={0}
            unit="mm"
          />
        </Field>

        <Field label="킷트 수 산정" opt="자동 계산 또는 고객사 직접 제공">
          <Segmented
            name="panel-kit-mode"
            value={state.panelKitMode}
            onChange={v => update('panelKitMode', v)}
            options={[
              { value: 'auto', label: '자동 계산' },
              { value: 'manual', label: '직접 입력' },
            ]}
          />
        </Field>

        {state.panelKitMode === 'manual' && (
          <Field label="킷트 / 판넬" opt="고객사 제공값">
            <NumInput
              value={state.kitsPerPanelManual}
              onChange={v => update('kitsPerPanelManual', v)}
              min={1}
              unit="kit/panel"
            />
          </Field>
        )}

        <Field label="킷트 방향" ai="AI 추천" stack>
          <AICard html={derived.kitDirectionAI} />
        </Field>

        <Field label="V-cut" opt="제품 특성">
          <Switch checked={state.vCut} onChange={v => update('vCut', v)} />
        </Field>

        <Field label="Missing Hole">
          <Switch checked={state.missingHole} onChange={v => update('missingHole', v)} />
        </Field>
      </Conditional>
    </>
  );

  return (
    <Step
      n={3}
      title="판넬 사이즈"
      sub="Panel + Kit Layout"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 3}
      onToggle={() => toggleStep(3)}
    >
      {inlineViz ? (
        <div className="step-2col">
          <div className="form-col">{formFields}</div>
          <div className="viz-col"><PanelLayoutViz /></div>
        </div>
      ) : (
        formFields
      )}
    </Step>
  );
}
