import { VideoCard } from './VideoCard.jsx';

export function Shelf({ title, videos, onBrowse }) {
  if (videos.length === 0) return null;

  return (
    <section className="shelf">
      <div className="shelf-head">
        <h3 className="shelf-title">{title}</h3>
        <button className="shelf-action" type="button" onClick={onBrowse}>
          View all
        </button>
      </div>
      <div className="shelf-track" data-lenis-prevent>
        {videos.map((video) => (
          <VideoCard video={video} key={video.id} />
        ))}
      </div>
    </section>
  );
}
