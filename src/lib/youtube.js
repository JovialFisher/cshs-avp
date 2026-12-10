// The video list comes from one static JSON file, refreshed by a scheduled job
// (scripts/sync-youtube.mjs). No API key and no YouTube API calls in the browser.

const DATA_URL = `${import.meta.env.BASE_URL}videos.json`;

export function youtubeWatchUrl(videoId) {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
const CACHE_KEY = 'cshsavp:channel-cache:v1';

// The channel description says "CSHS AVP does not own the rights…". On this
// site the words "This website" fit better, so swap them on the way in.
const OWNER_NOTE = /CSHS AVP does not own the rights/gi;

function withSiteCopy(video) {
  if (!video || !video.description) return video;
  return { ...video, description: video.description.replace(OWNER_NOTE, 'This website does not own the rights') };
}

export function readCachedChannelVideos() {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.videos)) return null;
    return { ...parsed, videos: parsed.videos.map(withSiteCopy) };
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
        videos: data.videos,
        generatedAt: data.generatedAt || ''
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
      videos: data.videos.map(withSiteCopy),
      generatedAt: data.generatedAt || '',
      error: ''
    };
    cacheChannelVideos(result);
    return result;
  } catch (error) {
    if (cached && cached.videos.length) {
      return {
        channel: cached.channel,
        videos: cached.videos,
        generatedAt: cached.generatedAt || '',
        error: error.message || 'Showing saved videos.'
      };
    }
    throw error;
  }
}
