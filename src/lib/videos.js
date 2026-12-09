export const BROWSE_PAGE_SIZE = 24;
export const DEFAULT_SORT = 'newest';
export const DEFAULT_YEAR = 'all';
export const SEARCH_RESULT_LIMIT = 6;

export const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'popular', label: 'Most viewed' },
  { id: 'least', label: 'Least viewed' }
];

const SORTERS = {
  newest: (a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0),
  oldest: (a, b) => new Date(a.publishedAt || 0) - new Date(b.publishedAt || 0),
  popular: (a, b) => (b.viewCount || 0) - (a.viewCount || 0),
  least: (a, b) => (a.viewCount || 0) - (b.viewCount || 0)
};

export function sortVideos(list, sortId) {
  return list.slice().sort(SORTERS[sortId] || SORTERS.newest);
}

// The course runs by school year: July starts a new one.
export function schoolYearStart(value) {
  const date = new Date(value || Date.now());
  const year = date.getFullYear();
  return date.getMonth() >= 6 ? year : year - 1;
}

// 2026 becomes 2026–27.
export function schoolYearLabel(start) {
  return `${start}–${String(start + 1).slice(-2)}`;
}

export function filterBySchoolYear(list, start) {
  if (start === DEFAULT_YEAR) return list;
  return list.filter((video) => schoolYearStart(video.publishedAt) === Number(start));
}

export function isDefaultFilters(sort, year) {
  return sort === DEFAULT_SORT && year === DEFAULT_YEAR;
}

// Adds the lower-case text the search reads, so it is built once per list.
export function buildSearchIndex(videos) {
  return videos.map((video) => ({
    ...video,
    searchableText: `${video.title} ${video.description}`.toLowerCase()
  }));
}

export function filterByQuery(videos, normalizedQuery) {
  if (!normalizedQuery) return videos;
  return videos.filter((video) => video.searchableText.includes(normalizedQuery));
}

// School years that have at least one video, newest first.
export function schoolYearOptions(videos) {
  const years = new Set();
  for (const video of videos) {
    years.add(schoolYearStart(video.publishedAt));
  }
  return Array.from(years).sort((a, b) => b - a);
}
