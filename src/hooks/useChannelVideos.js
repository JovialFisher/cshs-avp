import { useCallback, useEffect, useRef, useState } from 'react';
import { loadChannelVideos, readCachedChannelVideos } from '../lib/youtube.js';

const CACHE_TTL = 30 * 60 * 1000;

// Loads the channel video list, shows the saved copy first, and can retry.
export function useChannelVideos() {
  const [state, setState] = useState(() => {
    const cached = readCachedChannelVideos();
    return {
      loading: !cached,
      error: '',
      channel: cached?.channel || null,
      videos: cached?.videos || [],
      generatedAt: cached?.generatedAt || ''
    };
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    const cached = readCachedChannelVideos();
    // A retry must bypass the cache, otherwise it can never recover.
    if (reloadToken === 0 && cached && Date.now() - (cached.savedAt || 0) < CACHE_TTL) {
      return undefined;
    }

    loadChannelVideos()
      .then((data) => {
        if (!active) return;
        setState({
          loading: false,
          error: data.error || '',
          channel: data.channel,
          videos: data.videos,
          generatedAt: data.generatedAt || ''
        });
      })
      .catch((error) => {
        if (!active) return;
        console.warn('Could not load the channel videos:', error);
        setState((prev) => ({
          loading: false,
          error: error.message || 'Unable to load videos.',
          channel: prev.channel,
          videos: prev.videos,
          generatedAt: prev.generatedAt
        }));
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    setReloadToken((token) => token + 1);
  }, []);

  return { ...state, retry };
}
