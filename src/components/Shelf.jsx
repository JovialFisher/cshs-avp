import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon } from './Icons.jsx';
import { VideoCard } from './VideoCard.jsx';

const CARD_STEP = 228;

export function Shelf({ title, videos, onBrowse, numbered = false }) {
  const trackRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoOn, setCanGoOn] = useState(false);

  const updateEnds = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanGoBack(track.scrollLeft > 4);
    setCanGoOn(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  };

  useEffect(() => {
    updateEnds();
    window.addEventListener('resize', updateEnds);
    return () => window.removeEventListener('resize', updateEnds);
  }, [videos.length]);

  const page = (direction) => {
    trackRef.current?.scrollBy({ left: direction * CARD_STEP * 3, behavior: 'smooth' });
  };

  if (videos.length === 0) return null;

  return (
    <section className="shelf">
      <div className="shelf-head">
        <h3 className="shelf-title">{title}</h3>
        <div className="shelf-nav">
          <button
            className="shelf-arrow"
            type="button"
            onClick={() => page(-1)}
            disabled={!canGoBack}
            aria-label={`Scroll ${title} back`}
          >
            <ChevronDownIcon />
          </button>
          <button
            className="shelf-arrow shelf-arrow--on"
            type="button"
            onClick={() => page(1)}
            disabled={!canGoOn}
            aria-label={`Scroll ${title} forward`}
          >
            <ChevronDownIcon />
          </button>
          <button className="shelf-action" type="button" onClick={onBrowse}>
            View all
          </button>
        </div>
      </div>
      <div className="shelf-track" ref={trackRef} onScroll={updateEnds}>
        {videos.map((video, index) => (
          <VideoCard video={video} rank={numbered ? index + 1 : undefined} key={video.id} />
        ))}
      </div>
    </section>
  );
}
