import { useQuote } from '../../context/QuoteContext.jsx';
import { Step, Field } from '../ui.jsx';
import { fmt } from '../../utils/format.js';

export default function StepLamination() {
  const { state, openStep, toggleStep, derived } = useQuote();
  const status = derived.statuses.L;

  return (
    <Step
      n="L"
      title="적층"
      sub="Lamination (다층 전용)"
      statusText={status.text}
      statusSet={status.set}
      isOpen={openStep === 'L'}
      onToggle={() => toggleStep('L')}
      activeFlow="다층"
    >
      <Field label="적용 업체" opt="자동 선택 · 최저가">
        <strong style={{ fontSize: 15 }}>{derived.lamVendor || '제이아이매스램'}</strong>
      </Field>

      <Field label="사양" opt="레이어 · 두께 · 면적 구간">
        <span style={{ color: 'var(--color-body-muted)', fontSize: 14 }}>
          {derived.lamSpec || `${state.layer}L · ${state.thickness}mm`}
        </span>
      </Field>

      <Field label="판넬 수">
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
          {derived.panelQty.toLocaleString()} 판
        </span>
      </Field>

      <Field label="총 적층비">
        <strong style={{ fontVariantNumeric: 'tabular-nums', fontSize: 16 }}>
          {fmt(derived.lamCost)} 원
        </strong>
      </Field>

      <div className="field-hint">
        ◆ 적층은 다층 PCB의 내부 레이어를 prepreg + copper foil로 압착하는 공정입니다.
        업체는 레이어 수·판넬 두께·총 면적 구간을 키로 자동 선택됩니다.
      </div>
    </Step>
  );
}
