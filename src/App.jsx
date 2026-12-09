import { useMemo } from 'react';
import { BrowseView } from './components/BrowseView.jsx';
import { Header } from './components/Header.jsx';
import { HomeView } from './components/HomeView.jsx';
import { SiteFooter } from './components/SiteFooter.jsx';
import { useChannelVideos } from './hooks/useChannelVideos.js';
import { useHashRoute } from './hooks/useHashRoute.js';
import { useScrollTop } from './hooks/useScrollTop.js';
import { buildSearchIndex, schoolYearOptions } from './lib/videos.js';

export function App() {
  const { loading, error, channel, videos, generatedAt, retry } = useChannelVideos();
  const scrollTop = useScrollTop();
  const route = useHashRoute(scrollTop);

  const searchIndex = useMemo(() => buildSearchIndex(videos), [videos]);
  const years = useMemo(() => schoolYearOptions(searchIndex), [searchIndex]);

  // While the first (uncached) load streams in, the page shows nothing but the
  // loader, so the header and footer are held back until content is ready.
  const isBootLoading = loading && searchIndex.length === 0;

  return (
    <main className={`page-shell ${isBootLoading ? 'booting' : ''}`}>
      <a className="skip-link" href="#videos">
        Skip to videos
      </a>

      {isBootLoading ? null : (
        <Header
          view={route.view}
          videos={searchIndex}
          years={years}
          onHome={route.goHome}
          onBrowse={route.goBrowse}
        />
      )}

      {isBootLoading ? (
        <div className="boot-loader" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p>Loading the latest from CSHS AVP…</p>
        </div>
      ) : route.view === 'home' ? (
        <HomeView videos={videos} channel={channel} error={error} onRetry={retry} onBrowse={route.goBrowse} />
      ) : (
        <BrowseView
          videos={searchIndex}
          years={years}
          query={route.query}
          sort={route.sort}
          year={route.year}
          onBrowse={route.goBrowse}
          onSort={route.setSort}
          onYear={route.setYear}
          onReset={route.resetFilters}
        />
      )}

      {isBootLoading ? null : (
        <SiteFooter
          onHome={route.goHome}
          onBrowse={route.goBrowse}
          onScrollTop={scrollTop}
          videoCount={videos.length}
          updatedAt={generatedAt}
        />
      )}
    </main>
  );
}
