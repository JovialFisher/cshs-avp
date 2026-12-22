import { useEffect, useRef, useState } from 'react';

// Easter egg: after this much time with no input, the cat slideshow comes on.
const IDLE_MS = 45000;
const ACTIVITY_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'];

export function useIdleCats() {
  const [active, setActive] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const clear = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const reset = () => {
      clear();
      setActive(false);
      timerRef.current = setTimeout(() => setActive(true), IDLE_MS);
    };

    const onVisibility = () => {
      if (document.hidden) clear();
      else reset();
    };

    // Capture is on so scrolling inside nested containers counts as activity too.
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, reset, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', onVisibility);
    reset();

    return () => {
      clear();
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, reset, { capture: true }));
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return active;
}
