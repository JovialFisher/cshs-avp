import { formatDate, formatDuration } from '../lib/format.js';

// One card everywhere. No entrance animation, no hover lift: the row and the
// grid show the same thing.
export function VideoCard({ video }) {
  const duration = formatDuration(video.duration);

  return (
    <a
      className="video-card"
      href={`https://www.youtube.com/watch?v=${video.id}`}
      target="_blank"
      rel="noreferrer"
      aria-label={video.title}
    >
      <div className="thumb-wrap">
        <img src={video.thumbnail} alt="" width="1280" height="720" loading="lazy" decoding="async" />
        <div className="badge-duration">{duration}</div>
      </div>
      <div className="video-body">
        <h4>{video.title}</h4>
        <p className="video-meta-line">
          {video.views} views · {formatDate(video.publishedAt)}
        </p>
      </div>
    </a>
  );
}
