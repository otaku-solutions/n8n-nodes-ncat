# Changelog

All notable changes to this package are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [0.3.0] - 2026-12-19

The node follows the fork at `b39a767`. All new fields are optional and send nothing unless set, so existing workflows send the same requests.

### Added

- Video › Find Slides (`/v1/video/screens`): whether each few seconds of a video show a camera shot, a slide or a crowded slide.
- Storage › Get Signed Links (`/v1/storage/sign/many`): links for up to 100 files in one request.
- Words to Spell Right on Transcribe, Caption Video and Generate ASS Subtitles: names and terms the speech model should spell your way. (Caption Video has it in node version 1.2.)
- Reframe Video options: Start, End, Captions URL (burn ASS captions in the same encode) and Slides and Shared Screens (crop, or show a slide whole).
- Media › Download options the node missed: Audio Codec, All Thumbnails, Thumbnail Formats, Convert Thumbnails, Embed Thumbnail in Audio, Upload Subtitles to Storage.
- Add Motion Graphics pieces made with fields: Look, Sound URL, X and Y (JSON mode already had them).

### Changed

- Extract Thumbnail: without 'Second' the toolkit now picks the best frame of the video. In node version 1.2 a 'Second' of 0 you add is sent, so it gets the first frame.

## [0.2.2] - 2026-12-08

Changes asked for by n8n's community node review. Workflows made with earlier versions keep working: their nodes stay on version 1 or 1.1, with the same parameters and requests.

### Changed

- Node version 1.2, the default for new nodes. Optional fields move from the top of the form into collections: **Job Options** ('Webhook URL', 'Custom Job ID') on every job, and **Options** on Transcribe ('Language', 'Response Type'), Convert to MP3 ('Bitrate', 'Sample Rate'), Caption Video ('Captions', 'Language'), Extract Thumbnail ('Second'), Replace Background ('Mask URL'), Reframe Video ('Follow'), S3 and Google Cloud Storage Upload ('Filename', 'Public'), Get All Jobs Status ('Since Seconds'), Execute Python ('Timeout') and Storage › Start Upload ('Content Type').
- In version 1.2 an option is sent only when you add it, so the toolkit's own default applies otherwise (versions 1 and 1.1 always sent the field's default, such as bitrate 128k).
- Create Thumbnail: 'Words' is required in version 1.2 for every layout but Clean Cover, where it stays optional.

## [0.2.1] - 2026-12-05

### Fixed

- The node and credential icons are now the official NCA Toolkit logo, in place of a generic placeholder.

## [0.2.0] - 2026-12-05

The node now follows [Chowderr's fork](https://github.com/hamchowderr/no-code-architects-toolkit) of the No-Code Architects Toolkit. Workflows made with 0.1.x keep working: they stay on node version 1, with the same parameters and output.

### Added

- Node version 1.1, the default for new nodes. Its **Simplify** option (on by default) returns only the toolkit's result instead of the full response envelope. Version 1 has the option too, off by default.
- Video: Add Motion Graphics, Get Motion Catalog, Reframe Video, Replace Background, Cut Out Speaker, Check Lip Sync, Pick Thumbnail Frames.
- Audio: Align, Find Beats.
- Media: Check Footage, Get CLIP Vectors, Download, Generate ASS Subtitles.
- Image: Create Carousel, Get Carousel Catalog, Create Thumbnail, Screenshot Webpage.
- FFmpeg › Compose, Code › Execute Python, Google Cloud Storage › Upload, Status › Get Health.
- Storage: Get Info, Get Many, Check Exists, Get Signed Link, Copy, Delete, Create Folder, and multipart uploads (Start, Sign Parts, Complete, Abort).
- Caption Video: box, box color, box padding and pop styles. Concatenate Videos: per-video and global transitions. Convert to MP3: sample rate. S3 Upload: download headers.

### Fixed

- Transcribe sent `max_words_per_line`, which the toolkit refuses. It now sends `words_per_line`.
- Caption, Concatenate and other operations sent empty lists such as `replace: {}`, which the toolkit refuses. Empty fields are now left out.
- Get Health and other GET requests no longer send a JSON content type with no body.

### Changed

- Clearer descriptions for every field, written to be read by people and AI agents.
- Builds with `@n8n/node-cli` 1.4 in strict mode. Releases are published from GitHub Actions with npm provenance.

## [0.1.8] - 2025-11-18

- Last version published by hand. See the git history for 0.1.0 to 0.1.8.
