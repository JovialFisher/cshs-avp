import React, { useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { createRoot } from 'react-dom/client';
import { formatDate, loadChannelVideos, readCachedChannelVideos } from './lib/youtube.js';
import './styles.css';

const CACHE_TTL = 30 * 60 * 1000;
const BROWSE_PAGE_SIZE = 24;

// Easter egg: typing one of these words in the search field turns the text
// purple and fires a single cougar roar.
const ROAR_TRIGGERS = ['cougar', 'catamount', 'cshs'];

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'popular', label: 'Most Viewed' },
  { id: 'least', label: 'Least Viewed' }
];

const SORTERS = {
  newest: (a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0),
  oldest: (a, b) => new Date(a.publishedAt || 0) - new Date(b.publishedAt || 0),
  popular: (a, b) => (b.viewCount || 0) - (a.viewCount || 0),
  least: (a, b) => (a.viewCount || 0) - (b.viewCount || 0)
};

function sortVideos(list, sortId) {
  return list.slice().sort(SORTERS[sortId] || SORTERS.newest);
}

function filterByYear(list, year) {
  if (year === 'all') return list;
  return list.filter((video) => new Date(video.publishedAt || Date.now()).getFullYear() === Number(year));
}

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '');
  const [path, queryString] = raw.split('?');
  const params = new URLSearchParams(queryString || '');
  return {
    view: path === 'browse' ? 'browse' : 'home',
    query: params.get('q') || '',
    sort: params.get('sort') || 'newest',
    year: params.get('year') || 'all'
  };
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.5 4a6.5 6.5 0 1 0 4.01 11.63l4.43 4.44 1.06-1.06-4.44-4.43A6.5 6.5 0 0 0 10.5 4Zm0 1.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 18h4a1 1 0 0 0 0-2h-4a1 1 0 0 0 0 2ZM7 13h10a1 1 0 0 0 0-2H7a1 1 0 0 0 0 2ZM4 8h16a1 1 0 0 0 0-2H4a1 1 0 0 0 0 2Z" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6 6.4 5Z" />
    </svg>
  );
}

function PlayBadge() {
  return (
    <span className="play-badge" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 15.5 6.5 10l1.2-1.2 4.3 4.3 4.3-4.3 1.2 1.2-5.5 5.5Z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M21.7 8.1c-.2-.8-.8-1.4-1.6-1.6C18.7 6 12 6 12 6s-6.7 0-8.1.5c-.8.2-1.4.8-1.6 1.6C2 9.5 2 12 2 12s0 2.5.3 3.9c.2.8.8 1.4 1.6 1.6C5.3 18 12 18 12 18s6.7 0 8.1-.5c.8-.2 1.4-.8 1.6-1.6.3-1.4.3-3.9.3-3.9s0-2.5-.3-3.9ZM10 15V9l5.2 3-5.2 3Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2.2A2.8 2.8 0 0 0 4.2 7v10A2.8 2.8 0 0 0 7 19.8h10a2.8 2.8 0 0 0 2.8-2.8V7A2.8 2.8 0 0 0 17 4.2H7ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.1A2.9 2.9 0 1 0 12 15a2.9 2.9 0 0 0 0-5.9ZM17.4 6a1.1 1.1 0 1 1 0 2.2A1.1 1.1 0 0 1 17.4 6Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M14 8.5V7.1c0-.7.5-1.1 1.1-1.1H17V3h-2.6C11.6 3 10 4.6 10 7v1.5H8V12h2v9h4v-9h2.7l.5-3.5H14Z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M18.9 3H21l-6.2 7.2L22 21h-6.4l-5-6.1L5.2 21H3l6.7-7.7L2 3h6.6l4.5 5.5L18.9 3Zm-1.1 16h1.8L7.6 4.9H5.7L17.8 19Z" />
    </svg>
  );
}

function formatDuration(iso) {
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  if (!match) return '';
  const [, days, hours, minutes, seconds] = match.map((part) => (part ? Number(part) : 0));
  const totalSeconds = days * 86400 + hours * 3600 + minutes * 60 + seconds;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// One card for both grids: the home grid uses the boxed card, browse uses the
// flat variant. Same markup, different class names.
function VideoCard({ video, index, variant = 'card' }) {
  const isBrowse = variant === 'browse';
  const delay = isBrowse ? (index % BROWSE_PAGE_SIZE) * 30 : index * 90;

  return (
    <a
      className={`${isBrowse ? 'browse-card' : 'video-card'} reveal`}
      href={`https://www.youtube.com/watch?v=${video.id}`}
      target="_blank"
      rel="noreferrer"
      style={{ animationDelay: `${delay}ms` }}
      aria-label={video.title}
    >
      <div className={isBrowse ? 'browse-thumb' : 'thumb-wrap'}>
        <img
          src={video.thumbnail}
          alt=""
          width="1280"
          height="720"
          loading="lazy"
          decoding="async"
        />
        <PlayBadge />
        <div className="badge-duration">{formatDuration(video.duration)}</div>
      </div>
      <div className={isBrowse ? 'browse-body' : 'video-body'}>
        <h4>{video.title}</h4>
        <p className={isBrowse ? undefined : 'video-meta-line'}>
          {video.views} views · {formatDate(video.publishedAt)}
        </p>
      </div>
    </a>
  );
}

function App() {
  const [state, setState] = useState(() => {
    const cached = readCachedChannelVideos();
    return {
      loading: !cached,
      error: '',
      channel: cached?.channel || null,
      videos: cached?.videos || []
    };
  });
  const [view, setView] = useState(() => parseHash().view);
  const [browseQuery, setBrowseQuery] = useState(() => parseHash().query);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSort, setSearchSort] = useState('newest');
  const [searchYear, setSearchYear] = useState('all');
  const [searchFiltersOpen, setSearchFiltersOpen] = useState(false);
  const [browseSort, setBrowseSort] = useState(() => parseHash().sort);
  const [browseYear, setBrowseYear] = useState(() => parseHash().year);
  const [yearMenuOpen, setYearMenuOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BROWSE_PAGE_SIZE);
  const [searchDismissed, setSearchDismissed] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const lenisRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchListRef = useRef(null);
  const yearMenuRef = useRef(null);
  const roarAudioRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
      smoothWheel: true
    });
    lenisRef.current = lenis;

    let frameId = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frameId = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(frameId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTop = () => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  };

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
          videos: data.videos
        });
      })
      .catch((error) => {
        if (!active) return;
        console.warn('Could not load the channel videos:', error);
        setState((prev) => ({
          loading: false,
          error: error.message || 'Unable to load videos.',
          channel: prev.channel,
          videos: prev.videos
        }));
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  useEffect(() => {
    const syncView = () => {
      // Anchor links such as the skip link must not reset the view.
      const hash = window.location.hash;
      if (hash && hash !== '#browse' && !hash.startsWith('#browse?')) return;
      const parsed = parseHash();
      setView(parsed.view);
      setBrowseQuery(parsed.query);
      setBrowseSort(parsed.sort);
      setBrowseYear(parsed.year);
      scrollTop();
    };
    window.addEventListener('hashchange', syncView);
    return () => window.removeEventListener('hashchange', syncView);
  }, []);

  const videosWithMeta = useMemo(
    () =>
      state.videos.map((video) => ({
        ...video,
        searchableText: `${video.title} ${video.description}`.toLowerCase()
      })),
    [state.videos]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const normalizedBrowseQuery = browseQuery.trim().toLowerCase();
  const roarActive = ROAR_TRIGGERS.some((word) => normalizedQuery.includes(word));

  const browseYearOptions = useMemo(() => {
    const years = new Set();
    for (const video of videosWithMeta) {
      const year = new Date(video.publishedAt || Date.now()).getFullYear();
      if (Number.isFinite(year)) {
        years.add(year);
      }
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [videosWithMeta]);

  const searchMatches = useMemo(
    () =>
      normalizedQuery
        ? videosWithMeta.filter((video) => video.searchableText.includes(normalizedQuery))
        : [],
    [normalizedQuery, videosWithMeta]
  );

  const searchResults = useMemo(
    () => sortVideos(filterByYear(searchMatches, searchYear), searchSort).slice(0, 6),
    [searchMatches, searchSort, searchYear]
  );

  const browseVideos = useMemo(() => {
    const matched = normalizedBrowseQuery
      ? videosWithMeta.filter((video) => video.searchableText.includes(normalizedBrowseQuery))
      : videosWithMeta;
    return sortVideos(filterByYear(matched, browseYear), browseSort);
  }, [videosWithMeta, normalizedBrowseQuery, browseYear, browseSort]);

  useEffect(() => {
    setVisibleCount(BROWSE_PAGE_SIZE);
  }, [browseSort, browseYear, browseQuery]);

  const homeVideos = state.videos.slice(0, 12);
  const featured = state.videos[0];
  const channel = state.channel;
  const hasSearchFilters = searchSort !== 'newest' || searchYear !== 'all';
  const hasBrowseFilters = browseSort !== 'newest' || browseYear !== 'all';
  const isSearching = Boolean(normalizedQuery);
  const visibleBrowseVideos = browseVideos.slice(0, visibleCount);
  // While the first (uncached) load streams in, the page shows nothing but the
  // loader, so the topbar and footer are held back until content is ready.
  const isBootLoading = state.loading && videosWithMeta.length === 0;

  const searchDropdownOpen = isSearching && !searchDismissed;

  const retryLoad = () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    setReloadToken((token) => token + 1);
  };

  useEffect(() => {
    document.body.classList.toggle('search-mode', isSearching);
    return () => document.body.classList.remove('search-mode');
  }, [isSearching]);

  // A new search reopens the result panel after it was dismissed.
  useEffect(() => {
    setSearchDismissed(false);
  }, [searchQuery]);

  // Escape or a click outside closes the result panel, as with the filters.
  useEffect(() => {
    if (!searchDropdownOpen) return undefined;
    const onDocClick = (event) => {
      if (!event.target.closest('.search-area')) {
        setSearchDismissed(true);
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setSearchDismissed(true);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [searchDropdownOpen]);

  // Keep sort and year in the URL so a filtered view can be shared.
  useEffect(() => {
    if (view !== 'browse') return;
    const params = new URLSearchParams();
    if (browseQuery) params.set('q', browseQuery);
    if (browseSort !== 'newest') params.set('sort', browseSort);
    if (browseYear !== 'all') params.set('year', browseYear);
    const query = params.toString();
    const nextHash = `#browse${query ? `?${query}` : ''}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [view, browseQuery, browseSort, browseYear]);

  // The filters button only exists while searching; close its popover when the
  // search is cleared so it can't linger without a trigger.
  useEffect(() => {
    if (!isSearching) {
      setSearchFiltersOpen(false);
    }
  }, [isSearching]);

  useEffect(() => {
    if (!searchFiltersOpen) return undefined;
    const onDocClick = (event) => {
      if (!event.target.closest('.search-row')) {
        setSearchFiltersOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setSearchFiltersOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [searchFiltersOpen]);

  useEffect(() => {
    if (!yearMenuOpen) return undefined;
    const onDocClick = (event) => {
      if (!event.target.closest('.year-dropdown')) {
        setYearMenuOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setYearMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [yearMenuOpen]);

  const goBrowse = (query) => {
    const nextQuery = typeof query === 'string' ? query : '';
    const target = nextQuery ? `#browse?q=${encodeURIComponent(nextQuery)}` : '#browse';
    if (window.location.hash !== target) {
      window.location.hash = target;
    } else {
      setBrowseQuery(nextQuery);
    }
    scrollTop();
  };

  const goHome = () => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setView('home');
    scrollTop();
  };

  const clearSearchFilters = () => {
    setSearchSort('newest');
    setSearchYear('all');
  };

  const clearBrowseFilters = () => {
    setBrowseSort('newest');
    setBrowseYear('all');
  };

  const focusSearchResult = (direction) => {
    const links = Array.from(searchListRef.current?.querySelectorAll('a') || []);
    if (links.length === 0) return false;
    const currentIndex = links.indexOf(document.activeElement);
    if (currentIndex === -1) {
      links[0].focus();
    } else {
      const nextIndex = Math.min(Math.max(currentIndex + direction, 0), links.length - 1);
      links[nextIndex].focus();
    }
    return true;
  };

  // A single shared <audio> element guarantees roars never stack on top of one
  // another: each new trigger rewinds and replays the same instance.
  useEffect(() => {
    if (!roarActive) return undefined;
    if (!roarAudioRef.current) {
      roarAudioRef.current = new Audio(new URL('../cougar_roar.mp3', import.meta.url).href);
    }
    const audio = roarAudioRef.current;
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
  }, [roarActive]);

  const onSearchInputKeyDown = (event) => {
    if (event.key === 'ArrowDown' && focusSearchResult(1)) {
      event.preventDefault();
    }
  };

  const onSearchResultKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusSearchResult(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!focusSearchResult(-1)) {
        searchInputRef.current?.focus();
      }
    }
  };

  const onYearMenuKeyDown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const options = Array.from(yearMenuRef.current?.querySelectorAll('button') || []);
    if (options.length === 0) return;
    event.preventDefault();
    const currentIndex = options.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex =
      currentIndex === -1
        ? 0
        : Math.min(Math.max(currentIndex + step, 0), options.length - 1);
    options[nextIndex].focus();
  };

  return (
    <main className={`page-shell ${isBootLoading ? 'booting' : ''}`}>
      <a className="skip-link" href="#videos">
        Skip to videos
      </a>
      {isBootLoading ? null : (
      <header className="topbar">
        <button className="brand brand-button" type="button" onClick={goHome} title="CSHS AVP home">
          <img className="brand-logo" src={new URL('../cshsavp_logo.svg', import.meta.url).href} alt="CSHS AVP logo" />
          <div>
            <p className="eyebrow">College Station High School</p>
            <h1>Audio Video Production</h1>
          </div>
        </button>

        <div className={`search-area ${isSearching ? 'search-focused' : ''}`}>
          <div className={`search-row ${isSearching ? 'searching' : ''}`}>
            <label className="search-shell" htmlFor="site-search">
              <span className="search-icon">
                <SearchIcon />
              </span>
              <input
                id="site-search"
                ref={searchInputRef}
                className={`search-input ${roarActive ? 'roar' : ''}`}
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={onSearchInputKeyDown}
                placeholder="Search videos, stories, and highlights"
                aria-label="Search videos"
                autoComplete="off"
              />
              {searchQuery ? (
                <button className="search-clear" type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">
                  <ClearIcon />
                </button>
              ) : null}
            </label>

            <button
              className={`search-filter-btn ${hasSearchFilters ? 'active' : ''} ${searchFiltersOpen ? 'open' : ''}`}
              type="button"
              onClick={() => setSearchFiltersOpen((open) => !open)}
              aria-label="Filter search results"
              aria-expanded={searchFiltersOpen}
              aria-hidden={!isSearching}
              tabIndex={isSearching ? 0 : -1}
              title="Filter results"
            >
              <FilterIcon />
            </button>

            {searchFiltersOpen ? (
              <div className="search-filters" role="group" aria-label="Search result filters">
                <p className="search-filters-label">Sort</p>
                <div className="search-filter-options">
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`filter-chip ${searchSort === option.id ? 'active' : ''}`}
                      onClick={() => setSearchSort(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <p className="search-filters-label">Year</p>
                <div className="search-filter-options">
                  <button
                    type="button"
                    className={`filter-chip ${searchYear === 'all' ? 'active' : ''}`}
                    onClick={() => setSearchYear('all')}
                  >
                    All years
                  </button>
                  {browseYearOptions.map((year) => (
                    <button
                      key={year}
                      type="button"
                      className={`filter-chip ${searchYear === String(year) ? 'active' : ''}`}
                      onClick={() => setSearchYear(String(year))}
                    >
                      {year}
                    </button>
                  ))}
                </div>
                {hasSearchFilters ? (
                  <button className="nav-chip search-filters-clear" type="button" onClick={clearSearchFilters}>
                    Reset filters
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {searchDropdownOpen ? (
            <div className="search-dropdown" ref={searchListRef} role="group" aria-label="Search results">
              {searchResults.length > 0 ? (
                searchResults.map((video) => (
                  <a
                    key={video.id}
                    className="search-result"
                    href={`https://www.youtube.com/watch?v=${video.id}`}
                    target="_blank"
                    rel="noreferrer"
                    onKeyDown={onSearchResultKeyDown}
                    onClick={() => setSearchDismissed(true)}
                  >
                    <img src={video.thumbnail} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                    <div>
                      <strong>{video.title}</strong>
                      <span>
                        {video.views} views · {formatDate(video.publishedAt)}
                      </span>
                    </div>
                  </a>
                ))
              ) : (
                <p className="search-empty">No results found for "{searchQuery}".</p>
              )}
              {searchMatches.length > searchResults.length ? (
                <button
                  className="search-more"
                  type="button"
                  onClick={() => {
                    setSearchDismissed(true);
                    goBrowse(searchQuery.trim());
                  }}
                >
                  View all {searchMatches.length} results in Browse
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <nav className="top-nav" aria-label="Primary">
          <button className={`nav-chip ${view === 'home' ? 'active' : ''}`} type="button" onClick={goHome}>
            Home
          </button>
          <button className={`nav-chip ${view === 'browse' ? 'active' : ''}`} type="button" onClick={() => goBrowse()}>
            Browse
          </button>
        </nav>
      </header>
      )}

      {isBootLoading ? (
        <div className="boot-loader" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Loading the latest from CSHS AVP…</p>
        </div>
      ) : view === 'home' ? (
        <>
          {featured ? (
            <section className="hero-banner reveal">
              <div className="hero-banner-link">
                <div className="hero-banner-media">
                  <img src={featured.thumbnail} alt={featured.title} fetchPriority="high" decoding="async" />
                </div>
                <div className="hero-banner-overlay" />
                <div className="hero-banner-copy">
                  <p className="section-label">Latest upload</p>
                  <h2>{featured.title}</h2>
                  <div className="hero-banner-meta">
                    <span>{featured.views} views</span>
                    <span>{formatDate(featured.publishedAt)}</span>
                    <span>{channel?.title || 'CSHS AVP'}</span>
                  </div>
                  <div className="hero-actions">
                    <a className="primary-btn" href={`https://www.youtube.com/watch?v=${featured.id}`} target="_blank" rel="noreferrer">
                      Watch
                    </a>
                    <button className="secondary-btn" type="button" onClick={() => goBrowse()}>
                      Browse all videos
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          <section className="videos-section" id="videos">
            <div className="section-heading reveal">
              <div>
                <p className="section-label">Latest uploads</p>
                <h3>Recent work from the channel</h3>
              </div>
              {state.error && state.videos.length > 0 ? (
                <span className="status-badge warning">Showing saved videos. Live update is unavailable.</span>
              ) : null}
            </div>

            <div className="video-grid">
              {homeVideos.length > 0 ? (
                homeVideos.map((video, index) => <VideoCard video={video} index={index} key={video.id} />)
              ) : state.error ? (
                <div className="empty-state reveal">
                  <p>We could not load the videos right now.</p>
                  <button className="secondary-btn" type="button" onClick={retryLoad}>
                    Try again
                  </button>
                </div>
              ) : (
                <div className="empty-state reveal">
                  <p>No videos to show yet.</p>
                </div>
              )}
            </div>
          </section>

          <section className="home-strip reveal">
            <div className="home-strip-copy">
              <p className="section-label">About The Course</p>
              <p className="home-strip-text">Lights, camera, action! Audio/Video Production focuses on the world of media, television, and video production. Students will produce an entire series of news casts featuring videos, TV anchors, and news stories. Students have access to professional video equipment, digital editing software, and special effects programs which are the tools to bring your ideas to life. Are you a director or a reporter? From film festivals to video competitions, discover your hidden talents.</p>
            </div>
            <div className="home-strip-actions">
              <button className="primary-btn" type="button" onClick={() => goBrowse()}>
                Browse all videos
              </button>
              <a className="nav-chip home-strip-youtube" href="https://www.youtube.com/cshsavp" target="_blank" rel="noreferrer">
                Watch on YouTube
              </a>
            </div>
          </section>
        </>
      ) : (
        <section className="browse-page" id="videos">
          <div className="section-heading reveal">
            <div>
              <p className="section-label">Browse all videos</p>
              <h3>{browseQuery ? `Results for “${browseQuery}”` : 'All Videos'}</h3>
              <p className="browse-summary">
                Showing {visibleBrowseVideos.length} of {browseVideos.length} video
                {browseVideos.length === 1 ? '' : 's'} · Sort the archive, filter by year, and dive into the full
                broadcast library.
              </p>
            </div>
          </div>

          {browseQuery ? (
            <div className="browse-search-term reveal">
              <span>
                Searching for <strong>{browseQuery}</strong>
              </span>
              <button className="nav-chip" type="button" onClick={() => goBrowse('')}>
                Clear search
              </button>
            </div>
          ) : null}

          <div className="browse-toolbar reveal">
            <div className="filter-group sort-group" role="group" aria-label="Video sort options">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`filter-chip ${browseSort === option.id ? 'active' : ''}`}
                  onClick={() => setBrowseSort(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="filter-group year-group" role="group" aria-label="Filter by year">
              <div className="year-dropdown">
                <button
                  type="button"
                  className={`filter-chip year-dropdown-toggle ${browseYear === 'all' ? 'active' : ''} ${yearMenuOpen ? 'open' : ''}`}
                  onClick={() => setYearMenuOpen((open) => !open)}
                  aria-haspopup="listbox"
                  aria-expanded={yearMenuOpen}
                >
                  {browseYear === 'all' ? 'All years' : browseYear}
                  <ChevronDownIcon />
                </button>
                {yearMenuOpen ? (
                  <div
                    className="year-menu"
                    ref={yearMenuRef}
                    role="listbox"
                    aria-label="Filter by year"
                    onKeyDown={onYearMenuKeyDown}
                    data-lenis-prevent
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={browseYear === 'all'}
                      className={`year-option ${browseYear === 'all' ? 'selected' : ''}`}
                      onClick={() => {
                        setBrowseYear('all');
                        setYearMenuOpen(false);
                      }}
                    >
                      All years
                    </button>
                    {browseYearOptions.map((year) => (
                      <button
                        key={year}
                        type="button"
                        role="option"
                        aria-selected={browseYear === String(year)}
                        className={`year-option ${browseYear === String(year) ? 'selected' : ''}`}
                        onClick={() => {
                          setBrowseYear(String(year));
                          setYearMenuOpen(false);
                        }}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {hasBrowseFilters ? (
              <button className="nav-chip browse-clear" type="button" onClick={clearBrowseFilters}>
                Reset filters
              </button>
            ) : null}
          </div>

          <div className="browse-grid">
            {visibleBrowseVideos.length > 0 ? (
              visibleBrowseVideos.map((video, index) => (
                <VideoCard video={video} index={index} variant="browse" key={video.id} />
              ))
            ) : (
              <div className="empty-state reveal">
                <p>No videos match these filters.</p>
              </div>
            )}
          </div>

          {visibleCount < browseVideos.length ? (
            <div className="browse-more-wrap">
              <button className="primary-btn browse-more" type="button" onClick={() => setVisibleCount((count) => count + BROWSE_PAGE_SIZE)}>
                Load {Math.min(BROWSE_PAGE_SIZE, browseVideos.length - visibleCount)} more
              </button>
            </div>
          ) : null}
        </section>
      )}

      {isBootLoading ? null : (
      <footer className="site-footer">
        <div className="footer-brand">
          <img
            className="footer-brand-logo"
            src={new URL('../cshsavp_logo.svg', import.meta.url).href}
            alt=""
            aria-hidden="true"
          />
          <div>
            <p className="footer-label">CSHS AVP</p>
            <p className="footer-copy">College Station High School Audio Video Production</p>
          </div>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <button className="nav-chip" type="button" onClick={goHome}>
            Home
          </button>
          <button className="nav-chip" type="button" onClick={() => goBrowse()}>
            Browse
          </button>
          <button className="nav-chip" type="button" onClick={scrollTop}>
            Back to top
          </button>
        </nav>
        <div className="social-links">
          <a className="social-link" href="https://www.youtube.com/channel/UC9pfHZog-NiELpBPsYiYX5g" target="_blank" rel="noreferrer" aria-label="Open CSHS AVP on YouTube">
            <YouTubeIcon />
          </a>
          <a className="social-link" href="https://www.instagram.com/cshsavp/" target="_blank" rel="noreferrer" aria-label="Open CSHS AVP on Instagram">
            <InstagramIcon />
          </a>
          <a className="social-link" href="https://www.facebook.com/cshsavp/" target="_blank" rel="noreferrer" aria-label="Open CSHS AVP on Facebook">
            <FacebookIcon />
          </a>
          <a className="social-link" href="https://x.com/cshsavp" target="_blank" rel="noreferrer" aria-label="Open CSHS AVP on X">
            <XIcon />
          </a>
        </div>
      </footer>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
