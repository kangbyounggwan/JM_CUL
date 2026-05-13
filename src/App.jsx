import { PricingProvider } from './context/PricingContext.jsx';
import { QuoteProvider } from './context/QuoteContext.jsx';
import { useDevice } from './hooks/useDevice.js';
import DesktopApp from './desktop/DesktopApp.jsx';
import MobileApp from './mobile/MobileApp.jsx';

function ResponsiveRoot() {
  const device = useDevice();
  return device === 'desktop' ? <DesktopApp /> : <MobileApp />;
}

export default function App() {
  return (
    <PricingProvider>
      <QuoteProvider>
        <ResponsiveRoot />
      </QuoteProvider>
    </PricingProvider>
  );
}
