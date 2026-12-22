import { useEffect, useRef, useState } from 'react';

const CAT_MS = 6000;
const FAIL_RETRY_MS = 2000;
const FADE_MS = 600;
const CAT_URL = 'https://cataas.com/cat';
const DRIFTS = ['drift-a', 'drift-b', 'drift-c', 'drift-d'];

// Ask Cataas for metadata so we get a specific cat, then show that cat's image.
// If the metadata call fails, fall back to the plain random image endpoint.
async function fetchCatUrl() {
  try {
    const response = await fetch(`${CAT_URL}?json=true&_=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const data = await response.json();
    const id = data?.id || (typeof data?.url === 'string' ? data.url.split('/').pop() : '');
    if (!id) throw new Error('no cat id');
    // Cataas caps width at 1000.
    return `${CAT_URL}/${encodeURIComponent(id)}?width=1000`;
  } catch {
    return `${CAT_URL}?width=1000&_=${Date.now()}`;
  }
}

function preload(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(url);
    image.onerror = () => reject(new Error('cat image failed to load'));
    image.src = url;
  });
}

async function loadCat() {
  return preload(await fetchCatUrl());
}

export function CatSlideshow({ active }) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [slide, setSlide] = useState(null);
  const [failed, setFailed] = useState(false);
  const driftRef = useRef(0);
  const nonceRef = useRef(0);

  // Fade to black first, then the cats start. On exit, fade out before unmount.
  useEffect(() => {
    if (active) {
      setMounted(true);
      setVisible(true);
      return undefined;
    }
    setVisible(false);
    const timer = setTimeout(() => {
      setMounted(false);
      setSlide(null);
      setFailed(false);
    }, FADE_MS);
    return () => clearTimeout(timer);
  }, [active]);

  // While active, show one fresh cat every CAT_MS. The next cat is preloaded
  // while the current one is on screen, so the switch has no gap.
  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    let timer = null;
    let next = null;

    const pickDrift = () => {
      driftRef.current = (driftRef.current + 1 + Math.floor(Math.random() * (DRIFTS.length - 1))) % DRIFTS.length;
      return DRIFTS[driftRef.current];
    };

    const prefetch = () => {
      if (!next) next = loadCat().catch(() => null);
      return next;
    };

    const show = async () => {
      const url = await prefetch();
      next = null;
      if (cancelled) return;
      if (!url) {
        setFailed(true);
        timer = setTimeout(show, FAIL_RETRY_MS);
        return;
      }
      setFailed(false);
      nonceRef.current += 1;
      setSlide({ url, drift: pickDrift(), nonce: nonceRef.current });
      prefetch();
      timer = setTimeout(show, CAT_MS);
    };

    show();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [active]);

  if (!mounted) return null;

  return (
    <div className={`cat-overlay ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
      {slide ? (
        <img key={slide.nonce} className={`cat-photo ${slide.drift}`} src={slide.url} alt="" draggable="false" />
      ) : (
        <div className="cat-status">
          {failed ? <p>The cats are hiding. One moment…</p> : <span className="spinner" aria-hidden="true" />}
        </div>
      )}
      <p className="cat-hint">Move the mouse or press any key to return</p>
    </div>
  );
}
