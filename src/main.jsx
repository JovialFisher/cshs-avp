import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { loadChannelVideos } from './lib/youtube.js';
import './styles.css';

const SORT_OPTIONS = [
  { id: 'oldest', label: 'Oldest' },
  { id: 'newest', label: 'Newest' },
  { id: 'popular', label: 'Most Viewed' },
  { id: 'least', label: 'Least Viewed' }
];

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

function VideoCard({ video, index, className = 'video-card' }) {
  return (
    <a
      className={`${className} reveal`}
      href={`https://www.youtube.com/watch?v=${video.id}`}
      target="_blank"
      rel="noreferrer"
      style={{ animationDelay: `${index * 90}ms` }}
      key={video.id}
      aria-label={video.title}
    >
      <div className="thumb-wrap">
        <img src={video.thumbnail} alt={video.title} />
        <div className="video-overlay">
          <h4>{video.title}</h4>
          <p>{video.views} views</p>
        </div>
      </div>
    </a>
  );
}

function formatPublished(value) {
  if (!value) return 'Recently';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

function App() {
  const [state, setState] = useState({
    loading: true,
    error: '',
    channel: null,
    videos: []
  });
  const [view, setView] = useState(() => (window.location.hash === '#browse' ? 'browse' : 'home'));
  const [searchQuery, setSearchQuery] = useState('');
  const [browseSort, setBrowseSort] = useState('newest');

  useEffect(() => {
    let active = true;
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
        setState({
          loading: false,
          error: error.message || 'Unable to load videos.',
          channel: null,
          videos: []
        });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncView = () => setView(window.location.hash === '#browse' ? 'browse' : 'home');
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
  const searchResults = useMemo(
    () =>
      normalizedQuery
        ? videosWithMeta.filter((video) => video.searchableText.includes(normalizedQuery)).slice(0, 6)
        : [],
    [normalizedQuery, videosWithMeta]
  );

  const browseVideos = useMemo(() => {
    const sorters = {
      newest: (a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0),
      oldest: (a, b) => new Date(a.publishedAt || 0) - new Date(b.publishedAt || 0),
      popular: (a, b) => (b.viewCount || 0) - (a.viewCount || 0),
      least: (a, b) => (a.viewCount || 0) - (b.viewCount || 0)
    };

    return videosWithMeta.slice().sort(sorters[browseSort] || sorters.newest);
  }, [browseSort, videosWithMeta]);

  const homeVideos = state.videos.slice(0, 12);
  const featured = state.videos[0];
  const channel = state.channel;
  const hasFilters = browseSort !== 'newest';

  const goHome = () => {
    window.location.hash = '';
  };

  const goBrowse = () => {
    window.location.hash = '#browse';
  };

  const clearFilters = () => {
    setSearchQuery('');
    setBrowseSort('newest');
  };

  return (
    <main className="page-shell">
      <header className="topbar">
        <button className="brand brand-button" type="button" onClick={() => window.location.reload()}>
          <img className="brand-logo" src={new URL('../cshsavp_logo.svg', import.meta.url).href} alt="CSHS AVP logo" />
          <div>
            <p className="eyebrow">College Station High School</p>
            <h1>Audio Video Production</h1>
          </div>
        </button>

        <div className="search-area">
          <label className="search-shell" htmlFor="site-search">
            <span className="search-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.5 4a6.5 6.5 0 1 0 4.01 11.63l4.43 4.44 1.06-1.06-4.44-4.43A6.5 6.5 0 0 0 10.5 4Zm0 1.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" />
              </svg>
            </span>
            <input
              id="site-search"
              className="search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search videos, stories, and highlights"
              aria-label="Search videos"
            />
            {searchQuery ? (
              <button className="search-clear" type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">
                Clear
              </button>
            ) : null}
          </label>

          {normalizedQuery ? (
            <div className="search-dropdown" role="listbox" aria-label="Search results">
              {searchResults.length > 0 ? (
                searchResults.map((video) => (
                  <a
                    key={video.id}
                    className="search-result"
                    href={`https://www.youtube.com/watch?v=${video.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img src={video.thumbnail} alt="" aria-hidden="true" />
                    <div>
                      <strong>{video.title}</strong>
                      <span>
                        {video.views} views · {formatPublished(video.publishedAt)}
                      </span>
                    </div>
                  </a>
                ))
              ) : (
                <p className="search-empty">No results found for "{searchQuery}".</p>
              )}
            </div>
          ) : null}
        </div>

        <nav className="top-nav" aria-label="Primary">
          <button className={`nav-chip ${view === 'home' ? 'active' : ''}`} type="button" onClick={goHome}>
            Home
          </button>
          <button className={`nav-chip ${view === 'browse' ? 'active' : ''}`} type="button" onClick={goBrowse}>
            Browse
          </button>
        </nav>
      </header>

      {view === 'home' ? (
        <>
          <section className="hero-banner reveal">
            {featured ? (
              <div className="hero-banner-link">
                <div className="hero-banner-media">
                  <img src={featured.thumbnail} alt={featured.title} />
                </div>
                <div className="hero-banner-overlay" />
                <div className="hero-banner-copy">
                  <p className="section-label">Latest upload</p>
                  <h2>{featured.title}</h2>
                  <div className="hero-banner-meta">
                    <span>{featured.views} views</span>
                    <span>{channel?.title || 'CSHS AVP'}</span>
                  </div>
                  <div className="hero-actions">
                    <a className="primary-btn" href={`https://www.youtube.com/watch?v=${featured.id}`} target="_blank" rel="noreferrer">
                      Watch
                    </a>
                    <button className="secondary-btn" type="button" onClick={goBrowse}>
                      Browse all videos
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="preview-empty hero-banner-empty">
                <p>{state.loading ? 'Loading latest upload...' : 'Connect the API key to show the latest upload.'}</p>
              </div>
            )}
          </section>

          <section className="videos-section" id="videos">
            <div className="section-heading reveal">
              <div>
                <p className="section-label">Latest uploads</p>
                <h3>Recent work from the channel</h3>
              </div>
              {state.error ? <span className="status-badge warning">{state.error}</span> : null}
            </div>

            <div className="video-grid">
              {homeVideos.length > 0 ? (
                homeVideos.map((video, index) => <VideoCard video={video} index={index} key={video.id} />)
              ) : (
                <div className="empty-state reveal">
                  <p>{state.loading ? 'Loading videos from the channel...' : 'Connect the API key to show the latest uploads.'}</p>
                </div>
              )}
            </div>
          </section>

          <section className="home-strip reveal">
            <div className="home-strip-copy">
              <p className="section-label">About The Course</p>
              <h3>Lights, camera, action! Audio/Video Production focuses on the world of media, television, and video production. Students will produce an entire series of news casts featuring videos, TV anchors, and news stories. Students have access to professional video equipment, digital editing software, and special effects programs which are the tools to bring your ideas to life. Are you a director or a reporter? From film festivals to video competitions, discover your hidden talents.</h3>
              <button className="nav-chip browse-course-btn" type="button" onClick={goBrowse}>
                Browse
              </button>
            </div>
          </section>
        </>
      ) : (
        <section className="browse-page">
          <div className="section-heading reveal">
            <div>
              <p className="section-label">Browse all videos</p>
              <h3>All Videos</h3>
              <p className="browse-summary">
                Sort the archive by date or views to find the videos you want faster.
              </p>
            </div>
            <div className="browse-summary-meta">
              <span className="status-badge">{browseVideos.length} of {videosWithMeta.length} videos</span>
            </div>
          </div>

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

            {hasFilters ? (
              <button className="nav-chip browse-clear" type="button" onClick={clearFilters}>
                Reset sort
              </button>
            ) : null}
          </div>

          <div className="browse-grid">
            {browseVideos.length > 0 ? (
              browseVideos.map((video, index) => (
                <a
                  className="browse-card reveal"
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ animationDelay: `${index * 30}ms` }}
                  key={video.id}
                  aria-label={video.title}
                >
                  <div className="browse-thumb">
                    <img src={video.thumbnail} alt={video.title} />
                    <div className="browse-overlay">
                      <h4>{video.title}</h4>
                      <p>
                        {video.views} views · {formatPublished(video.publishedAt)}
                      </p>
                    </div>
                  </div>
                </a>
              ))
            ) : (
              <div className="empty-state reveal">
                <p>
                  {state.loading
                    ? 'Loading videos from the channel...'
                    : 'No videos available.'}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      <footer className="site-footer">
        <div>
          <p className="footer-label">CSHS AVP</p>
          <p className="footer-copy">College Station High School Audio Video Production</p>
        </div>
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
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
