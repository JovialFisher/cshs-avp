import { formatDate, formatDuration } from '../lib/format.js';

// One card everywhere. `rank` numbers a chart row. `layout="list"` is the
// wide row used by the list view in Browse.
export function VideoCard({ video, rank, layout = 'grid' }) {
  const duration = formatDuration(video.duration);
  const isList = layout === 'list';

  return (
    <a
      className={`video-card${isList ? ' video-card--row' : ''}`}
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
        {rank ? <span className="rank">{String(rank).padStart(2, '0')}</span> : null}
        <div className="video-text">
          <h4>{video.title}</h4>
          <p className="video-meta-line">
            {video.views} views · {formatDate(video.publishedAt)}
          </p>
          {isList && video.description ? <p className="video-desc">{video.description}</p> : null}
        </div>
      </div>
    </a>
  );
}
