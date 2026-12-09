import { formatDate, formatDuration, formatStamp } from '../lib/format.js';

export function LatestVideo({ video, channelTitle, onBrowse }) {
  const duration = formatDuration(video.duration);

  return (
    <section className="latest">
      <a
        className="latest-media"
        href={`https://www.youtube.com/watch?v=${video.id}`}
        target="_blank"
        rel="noreferrer"
        aria-label={video.title}
      >
        <img src={video.thumbnail} alt="" fetchPriority="high" decoding="async" />
      </a>

      <div className="latest-copy">
        <p className="latest-label">
          Latest upload
          <span className="latest-stamp">{formatStamp(video.publishedAt)}</span>
        </p>
        <h2>{video.title}</h2>
        <p className="latest-meta">
          {video.views} views · {formatDate(video.publishedAt)}
          {duration ? ` · ${duration}` : ''} · {channelTitle}
        </p>
        <div className="latest-actions">
          <a
            className="primary-btn"
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube
          </a>
          <button className="secondary-btn" type="button" onClick={() => onBrowse()}>
            All videos
          </button>
        </div>
      </div>
    </section>
  );
}
