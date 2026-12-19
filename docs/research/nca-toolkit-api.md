# NCA Toolkit API: the build contract

The node follows **Chowderr's fork** of the No-Code Architects Toolkit, [hamchowderr/no-code-architects-toolkit](https://github.com/hamchowderr/no-code-architects-toolkit) (GPL-2.0), not Stephen Pope's upstream. The fork is a superset: every upstream endpoint is still there, some take new fields, and about 30 endpoints are new.

Checked against fork `main` at `b39a767` (2026-12-19; first written at `355eb88`, 2026-12-03). Upstream `stephengpope/no-code-architects-toolkit` `main` is at `d9bb567` (2025-11-11, build 219); the fork is 49 commits ahead and 0 behind.

Sources, in order:

1. The fork's endpoint docs, `docs/<category>/<name>.md` in the fork repo (one page per endpoint).
2. The route's JSON Schema in `routes/v1/**` (the `@validate_payload` decorator). `nca-toolkit-routes.json` next to this file holds every schema, extracted with Python's `ast` from the fork source. A `schema` that is a string is a schema built from constants in the route file; read that file.
3. The service code in `services/v1/**`, as the tiebreaker.

## 1. Connection

- Base URL: the toolkit's own address (self-hosted; Chowderr's is `https://media.otakusolutions.io`). No path prefix; every route starts with `/v1/`.
- Auth: header `X-API-Key: <API_KEY>`. A missing or wrong key is `401 {"message": "Unauthorized"}`.
- Credential test: `GET /v1/toolkit/authenticate` (cheap, never queued).
- JSON bodies everywhere (`Content-Type: application/json`). Unknown fields are refused: most schemas set `additionalProperties: false`, so the node never sends a key the schema does not list.

## 2. The response envelope

Every route answers with the same envelope:

```json
{
  "code": 200,
  "id": "<your id, if sent>",
  "job_id": "<uuid>",
  "response": <the result: a URL, an object or a list>,
  "message": "success",
  "pid": 123, "queue_id": 456, "run_time": 1.234, "queue_time": 0, "total_time": 1.234,
  "queue_length": 0, "build_number": 219
}
```

`response` is the only part a workflow usually needs. It is `null` unless `code` is 200.

## 3. Sync and async

- **No `webhook_url`:** the request runs while the HTTP call waits and returns the envelope with `code` 200. Long jobs (transcription, motion, cutout) can outlast proxy timeouts.
- **With `webhook_url`:** the toolkit answers at once with `202` and `message: "processing"`, then POSTs the finished envelope to `webhook_url`. With Redis (`REDIS_URL`) the job goes on the shared queue; otherwise on the worker's own queue.
- `id` (optional) is echoed back in the envelope and the webhook, for matching.
- Status of a job: `POST /v1/toolkit/job/status` with `job_id`; recent jobs: `POST /v1/toolkit/jobs/status` with `since_seconds`.
- Queue full: `429` with `message: "MAX_QUEUE_LENGTH (n) reached"`.
- Health (fork only): `GET /v1/toolkit/health` (CPU, memory, disk, queue and job counts; never queued).

## 4. Errors

- `400` with `{"message": "..."}`: schema validation (`validate_payload`) or a caller mistake the route checks itself (bad LUT file, a transition the clips can't take, FFmpeg Compose reading local files).
- `401` Unauthorized, `429` queue full, `500` with the error text in `message` for a failed job.
- `BLOCK_PRIVATE_URLS=true` (set on Chowderr's toolkit) refuses input URLs that point at private or local addresses.

## 5. Gotchas

- Aliases: `/v1/media/transform/mp3` = `/v1/media/convert/mp3`; `/v1/image/transform/video` = `/v1/image/convert/video`. The node uses the `convert` paths (what 0.1.8 used, and what the docs show).
- `docs/media/cut.md` in the fork documents `/v1/media/cut`, but no route serves it (2026-12-05). Not in the node.
- `/v1/BETA/media/download` keeps `BETA` in its path.
- `docs/ffmpeg/ffmpeg_compose.md` calls `webhook_url` required, but the schema does not require it and the route runs synchronously without one (live, 2026-12-05).
- A GET with `Content-Type: application/json` and no body is answered 400 by Flask before the route runs (live, `/v1/toolkit/health` and `/authenticate`, 2026-12-05). The node sets no default Content-Type; n8n adds it only when there is a JSON body.
- Storage requests (`/v1/storage/*`) answer at once, outside the queue, and their schemas refuse `webhook_url` and `id`; the node hides those two fields for Storage and Get Health. A storage body with no fields (`{}`) is refused with 400 "Missing JSON in request" when n8n sends no body at all, so Get Many always sends at least `max_keys` (live, 2026-12-05).
- `/v1/media/feedback` is a web page, not an API. Not in the node.
- The toolkit on Chowderr's Coolify runs an image built from a fork commit (`ghcr.io/hamchowderr/no-code-architects-toolkit:sha-<commit>`), which can lag `main`. Check the tag before calling a behaviour verified.

## 6. Endpoint inventory and node coverage

Source "fork" means the endpoint exists only in the fork. Coverage names the node operation, or the beads issue (⬜) that adds it.

| Method | Path | Source | Route file | Node |
|---|---|---|---|---|
| POST | `/v1/audio/align` | fork | `routes/v1/audio/align.py` | Audio › Align |
| POST | `/v1/audio/beats` | fork | `routes/v1/audio/beats.py` | Audio › Find Beats |
| POST | `/v1/audio/concatenate` | upstream | `routes/v1/audio/concatenate.py` | Audio › Concatenate |
| POST | `/v1/code/execute/python` | upstream | `routes/v1/code/execute/execute_python.py` | Code › Execute Python |
| POST | `/v1/ffmpeg/compose` | upstream | `routes/v1/ffmpeg/ffmpeg_compose.py` | FFmpeg › Compose |
| POST | `/v1/gcp/upload` | upstream | `routes/v1/gcp/upload.py` | Google Cloud Storage › Upload |
| POST | `/v1/image/carousel` | fork | `routes/v1/image/carousel.py` | Image › Create Carousel |
| GET | `/v1/image/carousel/catalog` | fork | `routes/v1/image/carousel.py` | Image › Get Carousel Catalog |
| POST | `/v1/image/transform/video` | upstream | `routes/v1/image/convert/image_to_video.py` | Image › Convert to Video (`/v1/image/convert/video`) |
| POST | `/v1/image/screenshot/webpage` | upstream | `routes/v1/image/screenshot_webpage.py` | Image › Screenshot Webpage |
| POST | `/v1/image/thumbnail` | fork | `routes/v1/image/thumbnail.py` | Image › Create Thumbnail |
| POST | `/v1/media/check` | fork | `routes/v1/media/check.py` | Media › Check Footage |
| POST | `/v1/media/convert` | upstream | `routes/v1/media/convert/media_convert.py` | Media › Convert |
| POST | `/v1/media/transform/mp3` | upstream | `routes/v1/media/convert/media_to_mp3.py` | Media › Convert to MP3 (`/v1/media/convert/mp3`) |
| POST | `/v1/BETA/media/download` | upstream | `routes/v1/media/download.py` | Media › Download |
| POST | `/v1/media/generate/ass` | upstream | `routes/v1/media/generate_ass.py` | Media › Generate ASS Subtitles |
| POST | `/v1/media/look` | fork | `routes/v1/media/look.py` | Media › Get CLIP Vectors |
| POST | `/v1/media/transcribe` | upstream | `routes/v1/media/media_transcribe.py` | Media › Transcribe |
| POST | `/v1/media/metadata` | upstream | `routes/v1/media/metadata.py` | Media › Get Metadata |
| POST | `/v1/media/silence` | upstream | `routes/v1/media/silence.py` | Media › Detect Silence |
| POST | `/v1/s3/upload` | upstream | `routes/v1/s3/upload.py` | S3 › Upload |
| POST | `/v1/storage/info` | fork | `routes/v1/storage/storage.py` | Storage › Get Info |
| POST | `/v1/storage/sign` | fork | `routes/v1/storage/storage.py` | Storage › Get Signed Link |
| POST | `/v1/storage/sign/many` | fork | `routes/v1/storage/storage.py` | Storage › Get Signed Links |
| POST | `/v1/storage/list` | fork | `routes/v1/storage/storage.py` | Storage › Get Many |
| POST | `/v1/storage/exists` | fork | `routes/v1/storage/storage.py` | Storage › Check Exists |
| POST | `/v1/storage/copy` | fork | `routes/v1/storage/storage.py` | Storage › Copy |
| POST | `/v1/storage/delete` | fork | `routes/v1/storage/storage.py` | Storage › Delete |
| POST | `/v1/storage/folder` | fork | `routes/v1/storage/storage.py` | Storage › Create Folder |
| POST | `/v1/storage/upload/start` | fork | `routes/v1/storage/storage.py` | Storage › Start Upload |
| POST | `/v1/storage/upload/sign` | fork | `routes/v1/storage/storage.py` | Storage › Sign Upload Parts |
| POST | `/v1/storage/upload/complete` | fork | `routes/v1/storage/storage.py` | Storage › Complete Upload |
| POST | `/v1/storage/upload/abort` | fork | `routes/v1/storage/storage.py` | Storage › Abort Upload |
| GET | `/v1/toolkit/authenticate` | upstream | `routes/v1/toolkit/authenticate.py` | credential test |
| GET | `/v1/toolkit/health` | fork | `routes/v1/toolkit/health.py` | Status › Get Health |
| POST | `/v1/toolkit/job/status` | upstream | `routes/v1/toolkit/job_status.py` | Status › Get Job |
| POST | `/v1/toolkit/jobs/status` | upstream | `routes/v1/toolkit/jobs_status.py` | Status › Get Many Jobs |
| GET | `/v1/toolkit/test` | upstream | `routes/v1/toolkit/test.py` | not in the node (a self-test that writes a file to storage) |
| POST | `/v1/video/background` | fork | `routes/v1/video/background.py` | Video › Replace Background |
| POST | `/v1/video/caption` | upstream | `routes/v1/video/caption_video.py` | Video › Caption |
| POST | `/v1/video/concatenate` | upstream | `routes/v1/video/concatenate.py` | Video › Concatenate |
| POST | `/v1/video/cut` | upstream | `routes/v1/video/cut.py` | Video › Cut |
| POST | `/v1/video/cutout` | fork | `routes/v1/video/cutout.py` | Video › Cut Out Speaker |
| POST | `/v1/video/motion` | fork | `routes/v1/video/motion.py` | Video › Add Motion Graphics |
| GET | `/v1/video/motion/catalog` | fork | `routes/v1/video/motion.py` | Video › Get Motion Catalog |
| POST | `/v1/video/reframe` | fork | `routes/v1/video/reframe.py` | Video › Reframe Video |
| POST | `/v1/video/split` | upstream | `routes/v1/video/split.py` | Video › Split |
| POST | `/v1/video/sync/check` | fork | `routes/v1/video/sync_check.py` | Video › Check Lip Sync |
| POST | `/v1/video/thumbnail` | upstream | `routes/v1/video/thumbnail.py` | Video › Thumbnail |
| POST | `/v1/video/screens` | fork | `routes/v1/video/screens.py` | Video › Find Slides |
| POST | `/v1/video/thumbnail/frames` | fork | `routes/v1/video/thumbnail_frames.py` | Video › Pick Thumbnail Frames |
| POST | `/v1/video/trim` | upstream | `routes/v1/video/trim.py` | Video › Trim |
Fork changes to endpoints the node already covers (ncat-8xb):

- `/v1/video/caption` settings: `box`, `box_color`, `box_padding` (0–200), `pop`.
- `/v1/video/concatenate`: `transition` (`type`, `duration`, `color` `#RRGGBB`) for all joins, or per clip on each `video_urls[]` item.
- `/v1/media/generate/ass`: the same four settings, plus `segments` (your own transcript with word timings).
- `/v1/toolkit/job/status` and `/jobs/status` read Redis first when the shared queue is on. No request change.
- `/v1/ffmpeg/compose` refuses requests that read or write local files (400), and accepts `.cube` colour tables (LUTs) by URL.

## 7. Open items

- Run `/tmp`-free harness: built node through n8n-core RoutingNode, bodies checked against the route schemas (see the PR for ncat-8xb). Verify the sync/async behaviour live on the hosted toolkit (timeouts on long sync jobs through Coolify's proxy).
