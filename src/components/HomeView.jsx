import { HeroBanner } from './HeroBanner.jsx';
import { Shelf } from './Shelf.jsx';
import { StatusMessage } from './StatusMessage.jsx';
import { sortVideos } from '../lib/videos.js';

const SHELF_SIZE = 14;

export function HomeView({ videos, channel, error, onRetry, onBrowse }) {
  const featured = videos[0];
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
      {featured ? <HeroBanner video={featured} channelTitle={channel?.title || 'CSHS AVP'} onBrowse={onBrowse} /> : null}

      <div id="videos">
        {error && videos.length > 0 ? (
          <p className="status-badge warning">Showing saved videos. Live update is unavailable.</p>
        ) : null}

        {videos.length === 0 ? (
          error ? (
            <StatusMessage message="We could not load the videos right now." actionLabel="Try again" onAction={onRetry} />
          ) : (
            <StatusMessage message="No videos to show yet." />
          )
        ) : (
          <>
            <Shelf
              title="Recently added"
              videos={recent}
              onBrowse={() => onBrowse('', { sort: 'newest' })}
            />
            <Shelf
              title="Most viewed"
              videos={mostViewed}
              onBrowse={() => onBrowse('', { sort: 'popular' })}
            />
            <Shelf
              title={`From ${latestYear}`}
              videos={fromLatestYear}
              onBrowse={() => onBrowse('', { year: String(latestYear) })}
            />
          </>
        )}
      </div>

      <section className="home-strip reveal">
        <div className="home-strip-copy">
          <p className="section-label">About the course</p>
          <h3>Student television, made at College Station High School</h3>
          <p className="home-strip-text">
            Lights, camera, action! Audio/Video Production focuses on the world of media, television, and video
            production. Students will produce an entire series of news casts featuring videos, TV anchors, and news
            stories. Students have access to professional video equipment, digital editing software, and special effects
            programs which are the tools to bring your ideas to life. Are you a director or a reporter? From film
            festivals to video competitions, discover your hidden talents.
          </p>
        </div>
        <div className="home-strip-actions">
          <button className="primary-btn" type="button" onClick={() => onBrowse('')}>
            Browse all videos
          </button>
          <a className="secondary-btn home-strip-youtube" href="https://www.youtube.com/cshsavp" target="_blank" rel="noreferrer">
            Watch on YouTube
          </a>
        </div>
      </section>
    </>
  );
}
