import { VideoCard } from './VideoCard.jsx';

// A horizontal row of cards, the way a streaming site lists its shelves.
export function Shelf({ title, videos, onBrowse, actionLabel = 'See all' }) {
  if (videos.length === 0) return null;

  return (
    <section className="shelf reveal">
      <div className="shelf-head">
        <h3 className="shelf-title">{title}</h3>
        <button className="shelf-action" type="button" onClick={onBrowse}>
          {actionLabel}
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="shelf-track" data-lenis-prevent>
        {videos.map((video, index) => (
          <VideoCard video={video} index={index} key={video.id} />
        ))}
      </div>
    </section>
  );
}
