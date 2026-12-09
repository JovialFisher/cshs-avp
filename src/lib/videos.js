export const BROWSE_PAGE_SIZE = 24;
export const DEFAULT_SORT = 'newest';
export const DEFAULT_YEAR = 'all';
export const SEARCH_RESULT_LIMIT = 6;

export const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'popular', label: 'Most Viewed' },
  { id: 'least', label: 'Least Viewed' }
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

export function filterByYear(list, year) {
  if (year === DEFAULT_YEAR) return list;
  return list.filter((video) => new Date(video.publishedAt || Date.now()).getFullYear() === Number(year));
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

export function yearOptions(videos) {
  const years = new Set();
  for (const video of videos) {
    const year = new Date(video.publishedAt || Date.now()).getFullYear();
    if (Number.isFinite(year)) {
      years.add(year);
    }
  }
  return Array.from(years).sort((a, b) => b - a);
}
