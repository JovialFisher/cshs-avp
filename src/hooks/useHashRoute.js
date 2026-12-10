import { useCallback, useEffect, useRef, useState } from 'react';
import { buildBrowseHash, isAppHash, parseHash, watchHash } from '../lib/route.js';
import { DEFAULT_SORT, DEFAULT_YEAR } from '../lib/videos.js';

// One owner for the view, the open video, the browse search text, the sort and
// the year. The hash is the source of truth, so a reload or a shared link
// keeps them.
export function useHashRoute(onNavigate) {
  const [route, setRoute] = useState(parseHash);
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;

  useEffect(() => {
    const sync = () => {
      // Anchor links such as the skip link must not reset the view.
      if (!isAppHash(window.location.hash)) return;
      setRoute(parseHash());
      onNavigateRef.current?.();
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // Write sort and year back so a filtered view can be shared.
  useEffect(() => {
    if (route.view !== 'browse') return;
    const nextHash = buildBrowseHash(route);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [route]);

  const goBrowse = useCallback((query = '', filters = {}) => {
    const next = {
      view: 'browse',
      videoId: '',
      query: typeof query === 'string' ? query : '',
      sort: filters.sort || DEFAULT_SORT,
      year: filters.year || DEFAULT_YEAR
    };
    const nextHash = buildBrowseHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
    }
    onNavigateRef.current?.();
  }, []);

  const goWatch = useCallback((videoId) => {
    const next = watchHash(videoId);
    if (window.location.hash !== next) {
      window.location.hash = next;
    }
    onNavigateRef.current?.();
  }, []);

  const goHome = useCallback(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setRoute({
      view: 'home',
      videoId: '',
      query: '',
      sort: DEFAULT_SORT,
      year: DEFAULT_YEAR
    });
    onNavigateRef.current?.();
  }, []);

  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      goHome();
    }
  }, [goHome]);

  const setSort = useCallback((sort) => {
    setRoute((prev) => ({ ...prev, sort }));
  }, []);

  const setYear = useCallback((year) => {
    setRoute((prev) => ({ ...prev, year }));
  }, []);

  const resetFilters = useCallback(() => {
    setRoute((prev) => ({ ...prev, sort: DEFAULT_SORT, year: DEFAULT_YEAR }));
  }, []);

  return { ...route, goBrowse, goWatch, goHome, goBack, setSort, setYear, resetFilters };
}
