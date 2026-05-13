import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';
import { useQuote } from '../context/QuoteContext.jsx';
import TopBar from '../components/TopBar.jsx';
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
import QuoteSheet from '../components/QuoteSheet.jsx';
import PanelLayoutViz from '../components/PanelLayoutViz.jsx';

function StepFlow() {
  const { state } = useQuote();
  return (
    <>
      <Step1RawPanel />
      <Step2Structure />
      <Step3PanelSize />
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

export default function DesktopApp() {
  return (
    <div data-device="desktop">
      <TopBar />
      <div className="desktop-shell">
        <main className="desktop-main">
          <StepFlow />
          <QuoteSheet />
          <footer>FACTOR.AI · 강병관 © 2026 · PCB Cost Estimator v0.2</footer>
        </main>
        <aside className="desktop-viz">
          <OverlayScrollbarsComponent
            className="desktop-viz-scroll"
            options={{
              scrollbars: {
                theme: 'os-theme-dark',
                autoHide: 'leave',
                autoHideDelay: 600,
              },
            }}
            defer
          >
            <PanelLayoutViz />
          </OverlayScrollbarsComponent>
        </aside>
      </div>
    </div>
  );
}
