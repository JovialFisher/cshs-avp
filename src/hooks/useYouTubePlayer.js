import { useEffect, useRef, useState } from 'react';

const API_SRC = 'https://www.youtube.com/iframe_api';
let apiPromise = null;

// Load the YouTube player script once for the whole page.
function loadApi() {
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('The player did not load.')), 12000);
    const finish = () => {
      window.clearTimeout(timeout);
      if (window.YT?.Player) resolve();
      else reject(new Error('The player did not load.'));
    };
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      finish();
    };
    const script = document.createElement('script');
    script.src = API_SRC;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error('The player did not load.'));
    };
    document.head.appendChild(script);
  });

  return apiPromise;
}

// Some uploads cannot play inside another site. The player reports that with
// an error, so the page can show the thumbnail and a link to YouTube instead
// of a broken frame.
export function useYouTubePlayer(videoId) {
  const wrapperRef = useRef(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let player = null;
    let cancelled = false;
    setState('loading');

    loadApi()
      .then(() => {
        if (cancelled || !wrapperRef.current) return;
        // The player replaces the element it is given, so mount it in a child
        // that React does not own.
        const mount = document.createElement('div');
        wrapperRef.current.replaceChildren(mount);
        player = new window.YT.Player(mount, {
          videoId,
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: { rel: 0, playsinline: 1 },
          events: {
            onReady: () => {
              if (!cancelled) setState('ready');
            },
            onError: () => {
              if (!cancelled) setState('blocked');
            }
          }
        });
      })
      .catch(() => {
        // The script may be blocked by a browser add-on. The page then falls
        // back to a plain embedded frame, so the visitor can still watch here.
        if (!cancelled) setState('failed');
      });

    return () => {
      cancelled = true;
      try {
        player?.destroy();
      } catch {
        // The player may already be gone after an error.
      }
      wrapperRef.current?.replaceChildren();
    };
  }, [videoId]);

  return { wrapperRef, state };
}
