import { useState, useEffect } from 'react';

const DESKTOP_MIN_WIDTH = 1024;

export function useDevice() {
  const get = () =>
    typeof window === 'undefined'
      ? 'desktop'
      : window.innerWidth >= DESKTOP_MIN_WIDTH
      ? 'desktop'
      : 'mobile';

  const [device, setDevice] = useState(get);

  useEffect(() => {
    const onResize = () => setDevice(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return device;
}
