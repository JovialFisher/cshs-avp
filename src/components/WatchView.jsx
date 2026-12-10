import { CopyLinkButton } from './CopyLinkButton.jsx';
import { Shelf } from './Shelf.jsx';
import { usePlayerModes } from '../hooks/usePlayerModes.js';
import { useYouTubePlayer } from '../hooks/useYouTubePlayer.js';
import { formatDate, formatDuration } from '../lib/format.js';
import { youtubeWatchUrl } from '../lib/youtube.js';
import { watchHash } from '../lib/route.js';
import { schoolYearStart } from '../lib/videos.js';

const MORE_COUNT = 12;

export function WatchView({ video, videos, channelTitle, onBack, onBrowse }) {
  const { wrapperRef, state } = useYouTubePlayer(video?.id);
  const { theater, lightsOff, setTheater, setLightsOff } = usePlayerModes();

  if (!video) {
    return (
      <section className="watch-page" id="videos">
        <p className="watch-missing">That video is not in the list any more.</p>
        <button className="secondary-btn" type="button" onClick={() => onBrowse('')}>
          All videos
        </button>
      </section>
    );
  }

  const duration = formatDuration(video.duration);
  const year = schoolYearStart(video.publishedAt);
  const others = videos.filter((item) => item.id !== video.id);
  const sameYear = others.filter((item) => schoolYearStart(item.publishedAt) === year);
  // A new school year can hold a single video, so fill the row with the next
  // newest uploads when the year is thin.
  const more = [...sameYear, ...others.filter((item) => !sameYear.includes(item))].slice(0, MORE_COUNT);
  const useYear = sameYear.length >= 3;
  const youtubeUrl = youtubeWatchUrl(video.id);
  // The list runs newest first, so the previous video is the newer one.
  const index = videos.findIndex((item) => item.id === video.id);
  const previous = index > 0 ? videos[index - 1] : null;
  const next = index >= 0 && index < videos.length - 1 ? videos[index + 1] : null;

  return (
    <section className={`watch-page ${theater ? 'theater' : ''}`} id="videos">
      <div className="watch-top">
        <button className="text-link watch-back" type="button" onClick={onBack}>
          Back
        </button>
        <div className="watch-pager">
          {previous ? (
            <a
              className="text-link"
              href={watchHash(previous.id)}
              title={previous.title}
              aria-label={`Previous video: ${previous.title}`}
            >
              Previous
            </a>
          ) : null}
          {next ? (
            <a
              className="text-link"
              href={watchHash(next.id)}
              title={next.title}
              aria-label={`Next video: ${next.title}`}
            >
              Next
            </a>
          ) : null}
        </div>
      </div>

      <div className="watch">
        <div className="watch-player">
          {state === 'failed' ? (
            // The player script did not load, so use a plain embedded frame.
            <iframe
              className="watch-plain-frame"
              src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
              title={video.title}
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="watch-frame" ref={wrapperRef} />
          )}
          {state === 'blocked' ? (
            <div className="watch-blocked">
              <img src={video.thumbnail} alt="" />
              <div className="watch-blocked-note">
                <p>This video will not play here.</p>
                <div className="watch-blocked-actions">
                  <button className="primary-btn" type="button" onClick={() => onBrowse('')}>
                    All videos
                  </button>
                  <a className="secondary-btn" href={youtubeUrl} target="_blank" rel="noreferrer">
                    Watch on YouTube
                  </a>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="watch-side">
          <h2>{video.title}</h2>
          <p className="watch-meta">
            {video.views} views · {formatDate(video.publishedAt)}
            {duration ? ` · ${duration}` : ''} · {channelTitle}
          </p>
          <div className="watch-tools">
            <button
              className={`filter-chip ${theater ? 'active' : ''}`}
              type="button"
              aria-pressed={theater}
              aria-keyshortcuts="T"
              title="Theater mode (T)"
              onClick={() => setTheater((value) => !value)}
            >
              Theater
            </button>
            <button
              className={`filter-chip ${lightsOff ? 'active' : ''}`}
              type="button"
              aria-pressed={lightsOff}
              aria-keyshortcuts="L"
              title="Lights off (L)"
              onClick={() => setLightsOff((value) => !value)}
            >
              Lights off
            </button>
          </div>

          <div className="watch-actions">
            <a className="primary-btn" href={youtubeUrl} target="_blank" rel="noreferrer">
              Watch on YouTube
            </a>
            <CopyLinkButton />
          </div>
          {video.description ? <p className="watch-desc">{video.description}</p> : null}
        </div>
      </div>

      {more.length > 0 ? (
        <Shelf
          title={useYear ? `More from ${year}–${String(year + 1).slice(-2)}` : 'More videos'}
          videos={more}
          onBrowse={() => onBrowse('', useYear ? { year: String(year) } : {})}
        />
      ) : null}
    </section>
  );
}
