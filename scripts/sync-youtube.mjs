#!/usr/bin/env node
// Fetches the CSHS AVP channel once and writes one JSON file that the site
// reads. The YouTube API key stays here (a CI secret or your local .env), so it
// never reaches the browser. One run costs about 25 YouTube quota units.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_CHANNEL_ID = 'UC9pfHZog-NiELpBPsYiYX5g';
const API_BASE = 'https://www.googleapis.com/youtube/v3';
const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_PATH = join(PROJECT_ROOT, 'public', 'videos.json');

// Read .env when the variables are not already set (local runs only).
function readEnvFile() {
  try {
    const text = readFileSync(join(PROJECT_ROOT, '.env'), 'utf8');
    const values = {};
    for (const line of text.split(/\r?\n/)) {
      const match = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(line);
      if (match) {
        values[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
      }
    }
    return values;
  } catch {
    return {};
  }
}

const envFile = readEnvFile();
const apiKey = process.env.YOUTUBE_API_KEY || process.env.VITE_YOUTUBE_API_KEY || envFile.YOUTUBE_API_KEY || envFile.VITE_YOUTUBE_API_KEY || '';
const channelId =
  process.env.YOUTUBE_CHANNEL_ID || process.env.VITE_YOUTUBE_CHANNEL_ID || envFile.YOUTUBE_CHANNEL_ID || envFile.VITE_YOUTUBE_CHANNEL_ID || DEFAULT_CHANNEL_ID;

function formatViews(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat('en-US', {
    notation: number >= 10000 ? 'compact' : 'standard'
  }).format(number);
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
    throw new Error(`YouTube API said ${response.status}: ${body.slice(0, 300)}`);
  }
  return response.json();
}

async function loadChannel() {
  const url = `${API_BASE}/channels?part=snippet,contentDetails,statistics&id=${encodeURIComponent(channelId)}&key=${encodeURIComponent(apiKey)}`;
  const data = await fetchJson(url);
  const channel = data.items?.[0];
  if (!channel) {
    throw new Error('Could not find the requested channel.');
  }
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    throw new Error('Uploads playlist is unavailable for this channel.');
  }
  return { channel, uploadsPlaylistId };
}

async function loadPlaylistItems(uploadsPlaylistId) {
  const items = [];
  let pageToken = '';
  do {
    const url = new URL(`${API_BASE}/playlistItems`);
    url.searchParams.set('part', 'snippet,contentDetails');
    url.searchParams.set('maxResults', '50');
    url.searchParams.set('playlistId', uploadsPlaylistId);
    url.searchParams.set('key', apiKey);
    if (pageToken) {
      url.searchParams.set('pageToken', pageToken);
    }
    const data = await fetchJson(url.toString());
    items.push(...(data.items || []));
    pageToken = data.nextPageToken || '';
  } while (pageToken);
  return items;
}

async function loadVideoDetails(ids) {
  const byId = new Map();
  for (const group of chunk(ids, 50)) {
    const url = `${API_BASE}/videos?part=snippet,statistics,contentDetails&id=${encodeURIComponent(group.join(','))}&key=${encodeURIComponent(apiKey)}`;
    const data = await fetchJson(url);
    for (const item of data.items || []) {
      byId.set(item.id, item);
    }
  }
  return byId;
}

async function main() {
  if (!apiKey) {
    console.error('No API key. Set YOUTUBE_API_KEY in the environment, or add it to .env.');
    process.exit(1);
  }

  console.log('Reading the channel and its uploads…');
  const { channel, uploadsPlaylistId } = await loadChannel();
  const playlistItems = await loadPlaylistItems(uploadsPlaylistId);
  const ids = playlistItems.map((item) => item.contentDetails?.videoId).filter(Boolean);
  console.log(`Found ${playlistItems.length} playlist entries.`);

  const byId = await loadVideoDetails(ids);
  const videos = [];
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

  if (videos.length === 0) {
    console.error('The channel returned no videos. Keeping the old video list.');
    process.exit(1);
  }

  const output = {
    generatedAt: new Date().toISOString(),
    channel: {
      title: channel.snippet?.title || 'CSHS Audio Video Production',
      description: channel.snippet?.description || 'Student media from College Station High School.',
      subscribers: formatViews(channel.statistics?.subscriberCount),
      videoCount: formatViews(channel.statistics?.videoCount),
      thumbnails: channel.snippet?.thumbnails || {}
    },
    videos
  };

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${videos.length} videos to public/videos.json`);
}

main().catch((error) => {
  console.error('Sync failed:', error.message);
  process.exit(1);
});
