const DEFAULT_CHANNEL_ID = 'UC9pfHZog-NiELpBPsYiYX5g';
const API_BASE = 'https://www.googleapis.com/youtube/v3';

function formatViews(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat('en-US', {
    notation: number >= 10000 ? 'compact' : 'standard'
  }).format(number);
}

function formatDate(value) {
  if (!value) return 'Recently';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

function pickThumb(thumbnails = {}) {
  return (
    thumbnails.maxres?.url ||
    thumbnails.standard?.url ||
    thumbnails.high?.url ||
    thumbnails.medium?.url ||
    thumbnails.default?.url ||
    ''
  );
}

function chunk(array, size) {
  const result = [];
  for (let index = 0; index < array.length; index += size) {
    result.push(array.slice(index, index + size));
  }
  return result;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with ${response.status}`);
  }
  return response.json();
}

const CACHE_KEY = 'cshsavp:channel-cache:v1';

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
        videos: data.videos.map(({ description, ...rest }) => rest)
      })
    );
  } catch {
    /* storage full or unavailable — cache is best-effort */
  }
}

export async function loadChannelVideos() {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  const channelId = import.meta.env.VITE_YOUTUBE_CHANNEL_ID || DEFAULT_CHANNEL_ID;

  if (!apiKey) {
    return {
      channel: null,
      videos: [],
      error:
        'Add VITE_YOUTUBE_API_KEY to your environment to load live channel videos.'
    };
  }

  let cached = null;
  try {
    cached = readCachedChannelVideos();
  } catch {
    cached = null;
  }

  try {

  const channelUrl = `${API_BASE}/channels?part=snippet,contentDetails,statistics&id=${encodeURIComponent(
    channelId
  )}&key=${encodeURIComponent(apiKey)}`;
  const channelData = await fetchJson(channelUrl);
  const channel = channelData.items?.[0];

  if (!channel) {
    throw new Error('Could not find the requested channel.');
  }

  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    throw new Error('Uploads playlist is unavailable for this channel.');
  }

  const playlistItems = [];
  let pageToken = '';
  do {
    const playlistUrl = new URL(`${API_BASE}/playlistItems`);
    playlistUrl.searchParams.set('part', 'snippet,contentDetails');
    playlistUrl.searchParams.set('maxResults', '50');
    playlistUrl.searchParams.set('playlistId', uploadsPlaylistId);
    playlistUrl.searchParams.set('key', apiKey);
    if (pageToken) {
      playlistUrl.searchParams.set('pageToken', pageToken);
    }

    const playlistData = await fetchJson(playlistUrl.toString());
    playlistItems.push(...(playlistData.items || []));
    pageToken = playlistData.nextPageToken || '';
  } while (pageToken);

  const ids = playlistItems.map((item) => item.contentDetails?.videoId).filter(Boolean);

  const videos = [];
  if (ids.length) {
    const byId = new Map();
    for (const group of chunk(ids, 50)) {
      const videoUrl = `${API_BASE}/videos?part=snippet,statistics,contentDetails&id=${encodeURIComponent(
        group.join(',')
      )}&key=${encodeURIComponent(apiKey)}`;
      const videoData = await fetchJson(videoUrl);
      for (const item of videoData.items || []) {
        byId.set(item.id, item);
      }
    }

    for (const playlistItem of playlistItems) {
      const videoId = playlistItem.contentDetails?.videoId;
      const video = byId.get(videoId);
      if (!video) continue;

      videos.push({
        id: video.id,
        title: video.snippet?.title || 'Untitled video',
        description: video.snippet?.description || '',
        publishedAt: video.snippet?.publishedAt,
        thumbnail: pickThumb(video.snippet?.thumbnails),
        views: formatViews(video.statistics?.viewCount),
        viewCount: Number(video.statistics?.viewCount || 0),
        likes: formatViews(video.statistics?.likeCount),
        duration: video.contentDetails?.duration || ''
      });
    }
  }

  const result = {
    channel: {
      title: channel.snippet?.title || 'CSHS Audio Video Production',
      description: channel.snippet?.description || 'Student media from College Station High School.',
      subscribers: formatViews(channel.statistics?.subscriberCount),
      videoCount: formatViews(channel.statistics?.videoCount),
      thumbnails: channel.snippet?.thumbnails || {}
    },
    videos,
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
