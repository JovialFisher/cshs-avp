import { DEFAULT_SORT, DEFAULT_YEAR } from './videos.js';

// The whole browse view lives in the hash, so any filtered view can be shared.
export function parseHash() {
  const raw = window.location.hash.replace(/^#/, '');
  const [path, queryString] = raw.split('?');
  const params = new URLSearchParams(queryString || '');
  return {
    view: path === 'browse' ? 'browse' : 'home',
    query: params.get('q') || '',
    sort: params.get('sort') || DEFAULT_SORT,
    year: params.get('year') || DEFAULT_YEAR
  };
}

export function buildBrowseHash({ query = '', sort = DEFAULT_SORT, year = DEFAULT_YEAR }) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (sort !== DEFAULT_SORT) params.set('sort', sort);
  if (year !== DEFAULT_YEAR) params.set('year', year);
  const search = params.toString();
  return `#browse${search ? `?${search}` : ''}`;
}
