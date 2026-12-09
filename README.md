# Render Engine (Public)

Generic video assembly workflows powered by GitHub Actions and ffmpeg.

This repository intentionally contains only generic render tooling:
no media assets, no scripts/narration text, no channel data, no credentials.
Production assets are passed in at run time as temporary URLs and the
finished video is published back as a workflow artifact / GitHub Release.

## Workflows

### Render Video (ffmpeg)
Actions → Render Video (ffmpeg) → Run workflow

Inputs:
- slug — output name (letters, numbers, dashes)
- visual_url — a video file (mp4/mov) or a still image (jpg/png)
- audio_url — narration/music audio (mp3/wav/m4a)
- format — long-1080p (1920x1080), short-2k (1440x2560), or short-1080p (1080x1920)
- make_release — also publish the result as a GitHub Release tagged with the slug

## Notes
- Standard GitHub-hosted runners on public repositories are free; runs are
  subject to GitHub Actions fair-use and concurrency limits.
- Do not commit media, narration, or secrets to this repository.
