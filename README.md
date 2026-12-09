<p align="center">
  <img src="https://yt3.googleusercontent.com/9TMPoVjQU5pW-MLWZIMIT-WHWOegK0topy_szeBFWqeixeBeQJSFewUUtn30Y7zGcl2jfljI=w1060-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj" alt="CSHS AVP Banner" width="100%">
</p>

*What's Audio/Video Production all about?*

Lights, camera, action! Audio/Video Production focuses on the world of media, television, and video production. Students will produce an entire series of news casts featuring videos, TV anchors, and news stories. Students have access to professional video equipment, digital editing software, and special effects programs which are the tools to bring your ideas to life. Are you a director or a reporter? From film festivals to video competitions, discover your hidden talents.

This is an unofficial repository for College Station High School's Audio/Video Production course website. The site can be accessed through the **Deployments** page of this repository.

Watch videos from the CSHS AVP YouTube channel in a streaming-style experience, complete with video thumbnails, titles, view counts, and automatic updates whenever new content is published.

### How the video list stays up to date

The browser never calls the YouTube API. A scheduled job fetches the channel and writes one file, `public/videos.json`. The site reads that file. So the API key stays on the server, and a visit costs no API quota.

- The job runs every 6 hours from `.github/workflows/sync-videos.yml`. Add the key as a repository secret named `YOUTUBE_API_KEY`.
- To refresh the file by hand, run `npm run sync:videos`. The script reads `YOUTUBE_API_KEY` (or `VITE_YOUTUBE_API_KEY`) from the environment or from `.env`.
- To check the built site in a headless browser, run `npm run test:smoke`. It builds, serves `dist/`, and tests the home page, search, browse links and the retry button.

### Follow CSHS AVP

<p>
  <a href="https://www.youtube.com/cshsavp">
    <img src="https://cdn.simpleicons.org/youtube/white" width="18">
  </a>&nbsp;&nbsp;
  <a href="https://www.instagram.com/cshsavp/">
    <img src="https://cdn.simpleicons.org/instagram/white" width="18">
  </a>&nbsp;&nbsp;
  <a href="https://www.facebook.com/cshsavp/">
    <img src="https://cdn.simpleicons.org/facebook/white" width="18">
  </a>&nbsp;&nbsp;
  <a href="https://x.com/cshsavp">
    <img src="https://cdn.simpleicons.org/x/white" width="18">
  </a>
</p>
