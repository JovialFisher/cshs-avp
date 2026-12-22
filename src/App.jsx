import { useMemo } from 'react';
import { BrowseView } from './components/BrowseView.jsx';
import { CatSlideshow } from './components/CatSlideshow.jsx';
import { Header } from './components/Header.jsx';
import { HomeView } from './components/HomeView.jsx';
import { SiteFooter } from './components/SiteFooter.jsx';
import { WatchView } from './components/WatchView.jsx';
import { useChannelVideos } from './hooks/useChannelVideos.js';
import { useHashRoute } from './hooks/useHashRoute.js';
import { useIdleCats } from './hooks/useIdleCats.js';
import { usePageTitle } from './hooks/usePageTitle.js';
import { useScrollTop } from './hooks/useScrollTop.js';
import { buildSearchIndex, DEFAULT_YEAR, schoolYearLabel, schoolYearOptions } from './lib/videos.js';

const SITE_TITLE = 'CSHS AVP — College Station High School Audio Video Production';

export function App() {
  const { loading, error, channel, videos, generatedAt, retry } = useChannelVideos();
  const scrollTop = useScrollTop();
  const route = useHashRoute(scrollTop);
  const idle = useIdleCats();

  const searchIndex = useMemo(() => buildSearchIndex(videos), [videos]);
  const years = useMemo(() => schoolYearOptions(searchIndex), [searchIndex]);

  // While the first (uncached) load streams in, the page shows nothing but the
  // loader, so the header and footer are held back until content is ready.
  const isBootLoading = loading && searchIndex.length === 0;
  const openVideo = route.view === 'watch' ? videos.find((video) => video.id === route.videoId) : null;
  const channelTitle = channel?.title || 'CSHS AVP';

  const pageTitle = useMemo(() => {
    if (route.view === 'watch') {
      return openVideo ? `${openVideo.title} · CSHS AVP` : 'Video not found · CSHS AVP';
    }
    if (route.view === 'browse') {
      const parts = [];
      if (route.query) parts.push(`Search “${route.query}”`);
      if (route.year && route.year !== DEFAULT_YEAR) parts.push(schoolYearLabel(Number(route.year)));
      return parts.length > 0 ? `${parts.join(' in ')} · CSHS AVP` : 'All videos · CSHS AVP';
    }
    return SITE_TITLE;
  }, [route.view, route.query, route.year, openVideo]);

  usePageTitle(pageTitle);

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
      ) : route.view === 'watch' ? (
        <WatchView
          video={openVideo}
          videos={videos}
          channelTitle={channelTitle}
          onBack={route.goBack}
          onBrowse={route.goBrowse}
        />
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

      <CatSlideshow active={idle} />
    </main>
  );
}
