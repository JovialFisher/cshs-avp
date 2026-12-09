import { useCallback, useState } from 'react';
import { DEFAULT_SORT, DEFAULT_YEAR, isDefaultFilters } from '../lib/videos.js';

// Sort and year for one filter bar. Used by the search popover.
export function useFilters() {
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [year, setYear] = useState(DEFAULT_YEAR);

  const reset = useCallback(() => {
    setSort(DEFAULT_SORT);
    setYear(DEFAULT_YEAR);
  }, []);

  return { sort, year, setSort, setYear, reset, isFiltered: !isDefaultFilters(sort, year) };
}
