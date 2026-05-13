import { useQuote } from '../context/QuoteContext.jsx';
import { fmt } from '../utils/format.js';
import Step1RawPanel from '../components/steps/Step1RawPanel.jsx';
import Step2Structure from '../components/steps/Step2Structure.jsx';
import Step3PanelSize from '../components/steps/Step3PanelSize.jsx';
import Step4Surface from '../components/steps/Step4Surface.jsx';
import Step5BBT from '../components/steps/Step5BBT.jsx';
import Step6Special from '../components/steps/Step6Special.jsx';
import Step7Router from '../components/steps/Step7Router.jsx';
import StepLamination from '../components/steps/StepLamination.jsx';
import Step8Drill from '../components/steps/Step8Drill.jsx';
import Step9Plating from '../components/steps/Step9Plating.jsx';
import Step10Circuit from '../components/steps/Step10Circuit.jsx';

function MobileTopBar() {
  const { derived } = useQuote();
  return (
    <div className="m-topbar">
      <div className="m-topbar-row">
        <div className="brand">
          <div className="brand-mark">F</div>
          FACTOR
        </div>
        <button
          className="btn-quote"
          onClick={() => document.getElementById('m-quote')?.scrollIntoView({ behavior: 'smooth' })}
        >
          견적서 →
        </button>
      </div>
      <div className="m-topbar-total">
        <span>현재 견적</span>
        <strong>₩{fmt(derived.grand)}</strong>
      </div>
    </div>
  );
}

function MobileHero() {
  return (
    <section className="m-hero">
      <h1>PCB 견적<br /><span className="accent">단계별로.</span></h1>
      <p>10단계 워크플로우로 실시간 견적이 계산됩니다.</p>
    </section>
  );
}

function MobileQuote() {
  const { derived } = useQuote();
  return (
    <section className="m-quote" id="m-quote">
      <h2>견적 요약</h2>
      <div className="m-quote-total">
        <span>총 합계</span>
        <strong>₩{fmt(derived.grand)}</strong>
      </div>
      <ul className="m-quote-list">
        {derived.items.map((it, i) => (
          <li key={i}>
            <div className="m-quote-name">
              <strong>{it.name}</strong>
              <span className="m-quote-spec">{it.spec}</span>
            </div>
            <span className="m-quote-amount">{fmt(it.total)}</span>
          </li>
        ))}
      </ul>
      <div className="m-quote-foot">
        <div><span>소계</span><strong>{fmt(derived.subtotal)}</strong></div>
        <div><span>부가세</span><strong>{fmt(derived.tax)}</strong></div>
        <div><span>마진</span><strong>{fmt(derived.margin)}</strong></div>
      </div>
    </section>
  );
}

function StepFlow() {
  const { state } = useQuote();
  return (
    <>
      <Step1RawPanel />
      <Step2Structure />
      <Step3PanelSize inlineViz />
      <Step4Surface />
      <Step5BBT />
      <Step6Special />
      <Step7Router />
      {state.structure === 'multi' && <StepLamination />}
      <Step8Drill />
      <Step9Plating />
      <Step10Circuit />
    </>
  );
}

export default function MobileApp() {
  return (
    <div data-device="mobile">
      <MobileTopBar />
      <main className="m-main">
        <MobileHero />
        <StepFlow />
        <MobileQuote />
        <footer>FACTOR.AI · v0.2</footer>
      </main>
    </div>
  );
}
