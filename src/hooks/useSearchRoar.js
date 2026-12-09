import { useEffect, useRef } from 'react';

// Easter egg: typing one of these words in the search field turns the text
// purple and fires a single cougar roar.
const ROAR_TRIGGERS = ['cougar', 'catamount', 'cshs'];

export function useSearchRoar(normalizedQuery) {
  const audioRef = useRef(null);
  const active = ROAR_TRIGGERS.some((word) => normalizedQuery.includes(word));

  // A single shared <audio> element guarantees roars never stack on top of one
  // another: each new trigger rewinds and replays the same instance.
  useEffect(() => {
    if (!active) return undefined;
    if (!audioRef.current) {
      audioRef.current = new Audio(new URL('../../cougar_roar.mp3', import.meta.url).href);
    }
    const audio = audioRef.current;
    try {
      audio.currentTime = 0;
      const playback = audio.play();
      if (playback && typeof playback.catch === 'function') {
        playback.catch(() => {
          /* autoplay may be blocked until the first user gesture — ignore */
        });
      }
    } catch {
      /* no audio support — the colour change still happens */
    }
    return undefined;
  }, [active]);

  return active;
}
