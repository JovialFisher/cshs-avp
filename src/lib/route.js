import { DEFAULT_SORT, DEFAULT_YEAR } from './videos.js';

// #watch/<id> is one video, #browse?... is the archive, anything else is home.
export function parseHash() {
  const raw = window.location.hash.replace(/^#/, '');
  const [path, queryString] = raw.split('?');
  const params = new URLSearchParams(queryString || '');

  if (path.startsWith('watch/')) {
    return {
      view: 'watch',
      videoId: path.slice('watch/'.length),
      query: '',
      sort: DEFAULT_SORT,
      year: DEFAULT_YEAR
    };
  }

  return {
    view: path === 'browse' ? 'browse' : 'home',
    videoId: '',
    query: params.get('q') || '',
    sort: params.get('sort') || DEFAULT_SORT,
    year: params.get('year') || DEFAULT_YEAR
  };
}

export function watchHash(videoId) {
  return `#watch/${videoId}`;
}

// The part of the hash the app owns. Other anchors, like the skip link, are
// left alone.
export function isAppHash(hash) {
  if (!hash) return true;
  return hash === '#browse' || hash.startsWith('#browse?') || hash.startsWith('#watch/');
}

export function buildBrowseHash({ query = '', sort = DEFAULT_SORT, year = DEFAULT_YEAR }) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (sort !== DEFAULT_SORT) params.set('sort', sort);
  if (year !== DEFAULT_YEAR) params.set('year', year);
  const search = params.toString();
  return `#browse${search ? `?${search}` : ''}`;
}
