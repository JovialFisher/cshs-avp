# CSHS AVP Site

College Station High School Audio Video Production site built with Vite and React.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local `.env` file from `.env.example` and add your YouTube API key:

```bash
VITE_YOUTUBE_API_KEY=your_key_here
VITE_YOUTUBE_CHANNEL_ID=UC9pfHZog-NiELpBPsYiYX5g
```

3. Start the app:

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

- Vercel: add `VITE_YOUTUBE_API_KEY` and `VITE_YOUTUBE_CHANNEL_ID` in the project environment settings, then deploy the Vite app normally.
- GitHub Pages: build from the repo with the same env values available at build time. The app is configured with a relative Vite base so it works from a Pages subpath.
- Do not commit `.env`. Keep secrets local or in your deploy platform settings.

## Project Layout

- `src/main.jsx` - app UI and routing
- `src/styles.css` - site styles
- `src/lib/youtube.js` - YouTube API loading helpers
