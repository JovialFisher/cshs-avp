// The video list comes from one static JSON file, refreshed by a scheduled job
// (scripts/sync-youtube.mjs). No API key and no YouTube API calls in the browser.

const DATA_URL = `${import.meta.env.BASE_URL}videos.json`;
const CACHE_KEY = 'cshsavp:channel-cache:v1';

export function formatDate(value) {
  if (!value) return 'Recently';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

export function readCachedChannelVideos() {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.videos)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function cacheChannelVideos(data) {
  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        channel: data.channel,
        videos: data.videos
      })
    );
  } catch {
    /* storage full or unavailable — cache is best-effort */
  }
}

export async function loadChannelVideos() {
  const cached = readCachedChannelVideos();

  try {
    const response = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`The video list request failed with ${response.status}.`);
    }
    const data = await response.json();
    if (!Array.isArray(data.videos) || data.videos.length === 0) {
      throw new Error('The video list is empty.');
    }

    const result = {
      channel: data.channel || null,
      videos: data.videos,
      error: ''
    };
    cacheChannelVideos(result);
    return result;
  } catch (error) {
    if (cached && cached.videos.length) {
      return {
        channel: cached.channel,
        videos: cached.videos,
        error: error.message || 'Showing saved videos.'
      };
    }
    throw error;
  }
}
