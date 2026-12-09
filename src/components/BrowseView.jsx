import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDownIcon } from './Icons.jsx';
import { SortChips } from './SortChips.jsx';
import { StatusMessage } from './StatusMessage.jsx';
import { VideoCard } from './VideoCard.jsx';
import { BROWSE_PAGE_SIZE, filterByQuery, filterByYear, sortVideos } from '../lib/videos.js';
import { usePopover } from '../hooks/usePopover.js';

export function BrowseView({ videos, years, query, sort, year, onBrowse, onSort, onYear, onReset }) {
  const [visibleCount, setVisibleCount] = useState(BROWSE_PAGE_SIZE);
  const [yearMenuOpen, setYearMenuOpen] = usePopover('.year-dropdown');
  const yearMenuRef = useRef(null);

  const normalizedQuery = query.trim().toLowerCase();

  const list = useMemo(
    () => sortVideos(filterByYear(filterByQuery(videos, normalizedQuery), year), sort),
    [videos, normalizedQuery, year, sort]
  );

  const visibleVideos = list.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(BROWSE_PAGE_SIZE);
  }, [sort, year, query]);

  const onYearMenuKeyDown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const options = Array.from(yearMenuRef.current?.querySelectorAll('button') || []);
    if (options.length === 0) return;
    event.preventDefault();
    const currentIndex = options.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex =
      currentIndex === -1 ? 0 : Math.min(Math.max(currentIndex + step, 0), options.length - 1);
    options[nextIndex].focus();
  };

  const pickYear = (value) => {
    onYear(value);
    setYearMenuOpen(false);
  };

  return (
    <section className="browse-page" id="videos">
      <div className="section-heading reveal">
        <div>
          <p className="section-label">Browse all videos</p>
          <h3>{query ? `Results for “${query}”` : 'All Videos'}</h3>
          <p className="browse-summary">
            Showing {visibleVideos.length} of {list.length} video
            {list.length === 1 ? '' : 's'} · Sort the archive, filter by year, and dive into the full broadcast library.
          </p>
        </div>
      </div>

      {query ? (
        <div className="browse-search-term reveal">
          <span>
            Searching for <strong>{query}</strong>
          </span>
          <button className="nav-chip" type="button" onClick={() => onBrowse('')}>
            Clear search
          </button>
        </div>
      ) : null}

      <div className="browse-toolbar reveal">
        <div className="filter-group sort-group" role="group" aria-label="Video sort options">
          <SortChips value={sort} onChange={onSort} />
        </div>

        <div className="filter-group year-group" role="group" aria-label="Filter by year">
          <div className="year-dropdown">
            <button
              type="button"
              className={`filter-chip year-dropdown-toggle ${year === 'all' ? 'active' : ''} ${yearMenuOpen ? 'open' : ''}`}
              onClick={() => setYearMenuOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={yearMenuOpen}
            >
              {year === 'all' ? 'All years' : year}
              <ChevronDownIcon />
            </button>
            {yearMenuOpen ? (
              <div
                className="year-menu"
                ref={yearMenuRef}
                role="listbox"
                aria-label="Filter by year"
                onKeyDown={onYearMenuKeyDown}
                data-lenis-prevent
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={year === 'all'}
                  className={`year-option ${year === 'all' ? 'selected' : ''}`}
                  onClick={() => pickYear('all')}
                >
                  All years
                </button>
                {years.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={year === String(option)}
                    className={`year-option ${year === String(option) ? 'selected' : ''}`}
                    onClick={() => pickYear(String(option))}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {sort !== 'newest' || year !== 'all' ? (
          <button className="nav-chip browse-clear" type="button" onClick={onReset}>
            Reset filters
          </button>
        ) : null}
      </div>

      <div className="browse-grid">
        {visibleVideos.length > 0 ? (
          visibleVideos.map((video, index) => (
            <VideoCard video={video} index={index} variant="browse" key={video.id} />
          ))
        ) : (
          <StatusMessage message="No videos match these filters." />
        )}
      </div>

      {visibleCount < list.length ? (
        <div className="browse-more-wrap">
          <button
            className="primary-btn browse-more"
            type="button"
            onClick={() => setVisibleCount((count) => count + BROWSE_PAGE_SIZE)}
          >
            Load {Math.min(BROWSE_PAGE_SIZE, list.length - visibleCount)} more
          </button>
        </div>
      ) : null}
    </section>
  );
}
