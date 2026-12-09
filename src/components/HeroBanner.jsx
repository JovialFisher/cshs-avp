import { formatDate, formatDuration } from '../lib/format.js';

export function HeroBanner({ video, channelTitle, onBrowse }) {
  const duration = formatDuration(video.duration);

  return (
    <section className="hero-banner reveal">
      <div className="hero-banner-link">
        <div className="hero-banner-media">
          <img src={video.thumbnail} alt={video.title} fetchPriority="high" decoding="async" />
        </div>
        <div className="hero-banner-overlay" />
        <div className="hero-banner-copy">
          <p className="section-label">Featured</p>
          <h2>{video.title}</h2>
          <div className="hero-banner-meta">
            <span>{video.views} views</span>
            <span>{formatDate(video.publishedAt)}</span>
            {duration ? <span>{duration}</span> : null}
            <span>{channelTitle}</span>
          </div>
          <div className="hero-actions">
            <a
              className="primary-btn hero-play"
              href={`https://www.youtube.com/watch?v=${video.id}`}
              target="_blank"
              rel="noreferrer"
            >
              Watch
            </a>
            <button className="secondary-btn" type="button" onClick={() => onBrowse()}>
              Browse all videos
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
