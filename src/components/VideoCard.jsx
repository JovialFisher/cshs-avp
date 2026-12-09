import { PlayBadge } from './Icons.jsx';
import { formatDate, formatDuration } from '../lib/format.js';
import { BROWSE_PAGE_SIZE } from '../lib/videos.js';

// One card for both grids: the home grid uses the boxed card, browse uses the
// flat variant. Same markup, different class names.
export function VideoCard({ video, index, variant = 'card' }) {
  const isBrowse = variant === 'browse';
  const delay = isBrowse ? (index % BROWSE_PAGE_SIZE) * 25 : index * 45;

  return (
    <a
      className={`${isBrowse ? 'browse-card' : 'video-card'} reveal`}
      href={`https://www.youtube.com/watch?v=${video.id}`}
      target="_blank"
      rel="noreferrer"
      style={{ animationDelay: `${delay}ms` }}
      aria-label={video.title}
    >
      <div className={isBrowse ? 'browse-thumb' : 'thumb-wrap'}>
        <img src={video.thumbnail} alt="" width="1280" height="720" loading="lazy" decoding="async" />
        <PlayBadge />
        <div className="badge-duration">{formatDuration(video.duration)}</div>
      </div>
      <div className={isBrowse ? 'browse-body' : 'video-body'}>
        <h4>{video.title}</h4>
        <p className={isBrowse ? undefined : 'video-meta-line'}>
          {video.views} views · {formatDate(video.publishedAt)}
        </p>
      </div>
    </a>
  );
}
