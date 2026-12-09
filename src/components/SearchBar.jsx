import { useEffect, useMemo, useRef, useState } from 'react';
import { ClearIcon, FilterIcon, SearchIcon } from './Icons.jsx';
import { SortChips } from './SortChips.jsx';
import { formatDate } from '../lib/format.js';
import {
  SEARCH_RESULT_LIMIT,
  filterByQuery,
  filterBySchoolYear,
  schoolYearLabel,
  sortVideos
} from '../lib/videos.js';
import { useFilters } from '../hooks/useFilters.js';
import { usePopover } from '../hooks/usePopover.js';
import { useSearchRoar } from '../hooks/useSearchRoar.js';

export function SearchBar({ videos, years, onBrowse }) {
  const [query, setQuery] = useState('');
  const { sort, year, setSort, setYear, reset, isFiltered } = useFilters();
  const [filtersOpen, setFiltersOpen] = usePopover('.search-row');
  const [dropdownOpen, setDropdownOpen] = usePopover('.search-area');
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const normalizedQuery = query.trim().toLowerCase();
  const isSearching = Boolean(normalizedQuery);
  const roarActive = useSearchRoar(normalizedQuery);

  const matches = useMemo(
    () => (isSearching ? filterByQuery(videos, normalizedQuery) : []),
    [isSearching, normalizedQuery, videos]
  );

  const results = useMemo(
    () => sortVideos(filterBySchoolYear(matches, year), sort).slice(0, SEARCH_RESULT_LIMIT),
    [matches, sort, year]
  );

  // A new search reopens the result panel after it was dismissed.
  useEffect(() => {
    setDropdownOpen(isSearching);
  }, [query, isSearching, setDropdownOpen]);

  useEffect(() => {
    document.body.classList.toggle('search-mode', isSearching);
    return () => document.body.classList.remove('search-mode');
  }, [isSearching]);

  // Press / anywhere to jump into the search field.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // The filters button only exists while searching; close its panel when the
  // search is cleared so it cannot linger without a trigger.
  useEffect(() => {
    if (!isSearching) setFiltersOpen(false);
  }, [isSearching, setFiltersOpen]);

  const focusResult = (direction) => {
    const links = Array.from(listRef.current?.querySelectorAll('a') || []);
    if (links.length === 0) return false;
    const currentIndex = links.indexOf(document.activeElement);
    if (currentIndex === -1) {
      links[0].focus();
    } else {
      const nextIndex = Math.min(Math.max(currentIndex + direction, 0), links.length - 1);
      links[nextIndex].focus();
    }
    return true;
  };

  const onInputKeyDown = (event) => {
    if (event.key === 'ArrowDown' && focusResult(1)) {
      event.preventDefault();
    }
  };

  const onResultKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusResult(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!focusResult(-1)) {
        inputRef.current?.focus();
      }
    }
  };

  const openBrowse = () => {
    setDropdownOpen(false);
    onBrowse(query.trim());
  };

  return (
    <div className={`search-area ${isSearching ? 'search-focused' : ''}`}>
      <div className={`search-row ${isSearching ? 'searching' : ''}`}>
        <label className="search-shell" htmlFor="site-search">
          <span className="search-icon">
            <SearchIcon />
          </span>
          <input
            id="site-search"
            ref={inputRef}
            className={`search-input ${roarActive ? 'roar' : ''}`}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search videos"
            aria-label="Search videos"
            autoComplete="off"
          />
          {query ? (
            <button className="search-clear" type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <ClearIcon />
            </button>
          ) : null}
        </label>

        <button
          className={`search-filter-btn ${isFiltered ? 'active' : ''} ${filtersOpen ? 'open' : ''}`}
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-label="Filter search results"
          aria-expanded={filtersOpen}
          aria-hidden={!isSearching}
          tabIndex={isSearching ? 0 : -1}
          title="Filter results"
        >
          <FilterIcon />
        </button>

        {filtersOpen ? (
          <div className="search-filters" role="group" aria-label="Search result filters">
            <p className="search-filters-label">Sort</p>
            <div className="search-filter-options">
              <SortChips value={sort} onChange={setSort} />
            </div>
            <p className="search-filters-label">Year</p>
            <div className="search-filter-options">
              <button
                type="button"
                className={`filter-chip ${year === 'all' ? 'active' : ''}`}
                aria-pressed={year === 'all'}
                onClick={() => setYear('all')}
              >
                All years
              </button>
              {years.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`filter-chip ${year === String(option) ? 'active' : ''}`}
                  aria-pressed={year === String(option)}
                  onClick={() => setYear(String(option))}
                >
                  {schoolYearLabel(option)}
                </button>
              ))}
            </div>
            {isFiltered ? (
              <button className="nav-chip search-filters-clear" type="button" onClick={reset}>
                Reset filters
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {isSearching && dropdownOpen ? (
        <div className="search-dropdown" ref={listRef} role="group" aria-label="Search results">
          {results.length > 0 ? (
            results.map((video) => (
              <a
                key={video.id}
                className="search-result"
                href={`https://www.youtube.com/watch?v=${video.id}`}
                target="_blank"
                rel="noreferrer"
                onKeyDown={onResultKeyDown}
                onClick={() => setDropdownOpen(false)}
              >
                <img src={video.thumbnail} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                <div>
                  <strong>{video.title}</strong>
                  <span>
                    {video.views} views · {formatDate(video.publishedAt)}
                  </span>
                </div>
              </a>
            ))
          ) : (
            <p className="search-empty">No results for "{query}".</p>
          )}
          {matches.length > results.length ? (
            <button className="search-more" type="button" onClick={openBrowse}>
              View all {matches.length} results
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
