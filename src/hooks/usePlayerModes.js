import { useCallback, useEffect, useState } from 'react';

// A key press inside a text field belongs to the field, not to a shortcut.
function isTypingTarget(target) {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

// Theater makes the player the full width of the window. Lights off dims the
// rest of the site, so only the video stays bright. T and L toggle them, like
// on YouTube, and Escape turns both off.
export function usePlayerModes() {
  const [theater, setTheater] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('theater', theater);
    root.classList.toggle('lights-off', lightsOff);
    return () => {
      root.classList.remove('theater', 'lights-off');
    };
  }, [theater, lightsOff]);

  const reset = useCallback(() => {
    setTheater(false);
    setLightsOff(false);
  }, []);

  // Bring the wider player to the top of the screen when theater starts.
  useEffect(() => {
    if (!theater) return undefined;
    const frame = window.requestAnimationFrame(() => {
      const player = document.querySelector('.watch-player');
      if (!player) return;
      const top = window.scrollY + player.getBoundingClientRect().top - 12;
      window.scrollTo({ top, behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [theater]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      if (event.key === 'Escape') {
        if (theater || lightsOff) reset();
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 't') {
        event.preventDefault();
        setTheater((value) => !value);
      } else if (key === 'l') {
        event.preventDefault();
        setLightsOff((value) => !value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [theater, lightsOff, reset]);

  return { theater, lightsOff, setTheater, setLightsOff, reset };
}
