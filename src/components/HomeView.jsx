import { LatestVideo } from './LatestVideo.jsx';
import { Shelf } from './Shelf.jsx';
import { StatusMessage } from './StatusMessage.jsx';
import { schoolYearLabel, schoolYearOptions, schoolYearStart, sortVideos } from '../lib/videos.js';

const SHELF_SIZE = 12;

export function HomeView({ videos, channel, error, onRetry, onBrowse }) {
  const latest = videos[0];
  const recent = videos.slice(0, SHELF_SIZE);
  const mostViewed = sortVideos(videos, 'popular').slice(0, SHELF_SIZE);

  // Two school-year rows, newest first. A year with only a video or two is
  // skipped, because a row with one card looks like a mistake.
  const yearRows = [];
  for (const start of schoolYearOptions(videos)) {
    const items = videos.filter((video) => schoolYearStart(video.publishedAt) === start);
    if (items.length >= 3) {
      yearRows.push({ start, items: items.slice(0, SHELF_SIZE) });
    }
    if (yearRows.length === 2) break;
  }

  return (
    <>
      {latest ? (
        <LatestVideo video={latest} channelTitle={channel?.title || 'CSHS AVP'} onBrowse={onBrowse} />
      ) : null}

      <div id="videos">
        {error && videos.length > 0 ? (
          <p className="status-badge">Showing saved videos. The live list is unavailable.</p>
        ) : null}

        {videos.length === 0 ? (
          error ? (
            <StatusMessage message="We could not load the videos right now." actionLabel="Try again" onAction={onRetry} />
          ) : (
            <StatusMessage message="No videos to show yet." />
          )
        ) : (
          <>
            <Shelf title="New uploads" videos={recent} onBrowse={() => onBrowse('', { sort: 'newest' })} />
            <Shelf
              title="Most viewed"
              videos={mostViewed}
              numbered
              onBrowse={() => onBrowse('', { sort: 'popular' })}
            />
            {yearRows.map((row) => (
              <Shelf
                key={row.start}
                title={schoolYearLabel(row.start)}
                videos={row.items}
                onBrowse={() => onBrowse('', { year: String(row.start) })}
              />
            ))}
          </>
        )}
      </div>

      <section className="about">
        <h2>Audio/Video Production</h2>
        <div>
          <p className="about-text">
            Audio/Video Production covers media, television and video production. Students produce a full series of
            newscasts with anchors and news stories, and work with professional video equipment, editing software and
            special effects tools. There are film festivals and video competitions during the year.
          </p>
          <div className="about-actions">
            <a className="secondary-btn" href="https://www.youtube.com/cshsavp" target="_blank" rel="noreferrer">
              CSHS AVP on YouTube
            </a>
            <button className="secondary-btn" type="button" onClick={() => onBrowse('')}>
              All {videos.length} videos
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
