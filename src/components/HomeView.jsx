import { HeroBanner } from './HeroBanner.jsx';
import { StatusMessage } from './StatusMessage.jsx';
import { VideoCard } from './VideoCard.jsx';

const HOME_VIDEO_COUNT = 12;

export function HomeView({ videos, channel, error, onRetry, onBrowse }) {
  const featured = videos[0];
  const recent = videos.slice(0, HOME_VIDEO_COUNT);

  return (
    <>
      {featured ? <HeroBanner video={featured} channelTitle={channel?.title || 'CSHS AVP'} onBrowse={onBrowse} /> : null}

      <section className="videos-section" id="videos">
        <div className="section-heading reveal">
          <div>
            <p className="section-label">Latest uploads</p>
            <h3>Recent work from the channel</h3>
          </div>
          {error && videos.length > 0 ? (
            <span className="status-badge warning">Showing saved videos. Live update is unavailable.</span>
          ) : null}
        </div>

        <div className="video-grid">
          {recent.length > 0 ? (
            recent.map((video, index) => <VideoCard video={video} index={index} key={video.id} />)
          ) : error ? (
            <StatusMessage message="We could not load the videos right now." actionLabel="Try again" onAction={onRetry} />
          ) : (
            <StatusMessage message="No videos to show yet." />
          )}
        </div>
      </section>

      <section className="home-strip reveal">
        <div className="home-strip-copy">
          <p className="section-label">About The Course</p>
          <p className="home-strip-text">
            Lights, camera, action! Audio/Video Production focuses on the world of media, television, and video
            production. Students will produce an entire series of news casts featuring videos, TV anchors, and news
            stories. Students have access to professional video equipment, digital editing software, and special effects
            programs which are the tools to bring your ideas to life. Are you a director or a reporter? From film
            festivals to video competitions, discover your hidden talents.
          </p>
        </div>
        <div className="home-strip-actions">
          <button className="primary-btn" type="button" onClick={() => onBrowse()}>
            Browse all videos
          </button>
          <a className="nav-chip home-strip-youtube" href="https://www.youtube.com/cshsavp" target="_blank" rel="noreferrer">
            Watch on YouTube
          </a>
        </div>
      </section>
    </>
  );
}
