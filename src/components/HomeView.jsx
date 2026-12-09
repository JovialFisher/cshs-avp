import { LatestVideo } from './LatestVideo.jsx';
import { Shelf } from './Shelf.jsx';
import { StatusMessage } from './StatusMessage.jsx';
import { sortVideos } from '../lib/videos.js';

const SHELF_SIZE = 12;

export function HomeView({ videos, channel, error, onRetry, onBrowse }) {
  const latest = videos[0];
  const recent = videos.slice(0, SHELF_SIZE);
  const mostViewed = sortVideos(videos, 'popular').slice(0, SHELF_SIZE);

  const latestYear = videos.reduce((newest, video) => {
    const year = new Date(video.publishedAt || 0).getFullYear();
    return Number.isFinite(year) && year > newest ? year : newest;
  }, 0);
  const fromLatestYear = latestYear
    ? videos
        .filter((video) => new Date(video.publishedAt || 0).getFullYear() === latestYear)
        .slice(0, SHELF_SIZE)
    : [];

  return (
    <>
      {latest ? (
        <LatestVideo video={latest} channelTitle={channel?.title || 'CSHS AVP'} onBrowse={onBrowse} />
      ) : null}

      <div id="videos">
        {error && videos.length > 0 ? (
          <p className="status-badge">Showing saved videos. The live list is unavailable.</p>
        ) : null}

        {videos.length === 0 ? (
          error ? (
            <StatusMessage message="We could not load the videos right now." actionLabel="Try again" onAction={onRetry} />
          ) : (
            <StatusMessage message="No videos to show yet." />
          )
        ) : (
          <>
            <Shelf title="New uploads" videos={recent} onBrowse={() => onBrowse('', { sort: 'newest' })} />
            <Shelf title="Most viewed" videos={mostViewed} onBrowse={() => onBrowse('', { sort: 'popular' })} />
            <Shelf title={String(latestYear)} videos={fromLatestYear} onBrowse={() => onBrowse('', { year: String(latestYear) })} />
          </>
        )}
      </div>

      <section className="about">
        <h2>Audio/Video Production</h2>
        <div>
          <p className="about-text">
            Audio/Video Production covers media, television and video production. Students produce a full series of
            newscasts with anchors and news stories, and work with professional video equipment, editing software and
            special effects tools. There are film festivals and video competitions during the year.
          </p>
          <div className="about-actions">
            <a
              className="secondary-btn"
              href="https://www.youtube.com/cshsavp"
              target="_blank"
              rel="noreferrer"
            >
              CSHS AVP on YouTube
            </a>
            <button className="secondary-btn" type="button" onClick={() => onBrowse('')}>
              All {videos.length} videos
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
