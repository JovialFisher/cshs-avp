import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDownIcon } from './Icons.jsx';
import { SortChips } from './SortChips.jsx';
import { StatusMessage } from './StatusMessage.jsx';
import { VideoCard } from './VideoCard.jsx';
import {
  BROWSE_PAGE_SIZE,
  filterByQuery,
  filterBySchoolYear,
  schoolYearLabel,
  sortVideos
} from '../lib/videos.js';
import { usePopover } from '../hooks/usePopover.js';

export function BrowseView({ videos, years, query, sort, year, onBrowse, onSort, onYear, onReset }) {
  const [visibleCount, setVisibleCount] = useState(BROWSE_PAGE_SIZE);
  const [layout, setLayout] = useState('grid');
  const [yearMenuOpen, setYearMenuOpen] = usePopover('.year-dropdown');
  const yearMenuRef = useRef(null);

  const normalizedQuery = query.trim().toLowerCase();

  const list = useMemo(
    () => sortVideos(filterBySchoolYear(filterByQuery(videos, normalizedQuery), year), sort),
    [videos, normalizedQuery, year, sort]
  );

  const visibleVideos = list.slice(0, visibleCount);
  const hasFilters = sort !== 'newest' || year !== 'all';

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
      <div className="browse-head">
        <div>
          <h2 className="page-title">{query ? `Results for “${query}”` : 'All videos'}</h2>
          <p className="page-note">
            {visibleVideos.length} of {list.length} {list.length === 1 ? 'video' : 'videos'}
          </p>
        </div>
        {query ? (
          <button className="text-link" type="button" onClick={() => onBrowse('')}>
            Clear search
          </button>
        ) : null}
      </div>

      <div className="browse-toolbar">
        <div className="filter-group" role="group" aria-label="Sort videos">
          <SortChips value={sort} onChange={onSort} />
        </div>

        <div className="filter-group year-group">
          <div className="year-dropdown">
            <button
              type="button"
              className={`filter-chip year-dropdown-toggle ${year === 'all' ? 'active' : ''}`}
              onClick={() => setYearMenuOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={yearMenuOpen}
            >
              {year === 'all' ? 'All years' : schoolYearLabel(Number(year))}
              <ChevronDownIcon />
            </button>
            {yearMenuOpen ? (
              <div
                className="year-menu"
                ref={yearMenuRef}
                role="listbox"
                aria-label="Filter by school year"
                onKeyDown={onYearMenuKeyDown}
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
                {years.map((start) => (
                  <button
                    key={start}
                    type="button"
                    role="option"
                    aria-selected={year === String(start)}
                    className={`year-option ${year === String(start) ? 'selected' : ''}`}
                    onClick={() => pickYear(String(start))}
                  >
                    {schoolYearLabel(start)}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="browse-tail">
          {hasFilters ? (
            <button className="text-link" type="button" onClick={onReset}>
              Reset
            </button>
          ) : null}
          <div className="layout-toggle" role="group" aria-label="Layout">
            <button
              type="button"
              className={layout === 'grid' ? 'active' : ''}
              aria-pressed={layout === 'grid'}
              onClick={() => setLayout('grid')}
            >
              Grid
            </button>
            <button
              type="button"
              className={layout === 'list' ? 'active' : ''}
              aria-pressed={layout === 'list'}
              onClick={() => setLayout('list')}
            >
              List
            </button>
          </div>
        </div>
      </div>

      <div className={`browse-grid${layout === 'list' ? ' browse-grid--list' : ''}`}>
        {visibleVideos.length > 0 ? (
          visibleVideos.map((video) => (
            <VideoCard video={video} layout={layout} key={video.id} />
          ))
        ) : (
          <StatusMessage message="No videos match these filters." />
        )}
      </div>

      {visibleCount < list.length ? (
        <div className="browse-more-wrap">
          <button
            className="secondary-btn"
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
