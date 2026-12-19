<div align="center">

# 🎬 n8n-nodes-ncat

### Edit video, audio and images from n8n workflows, on your own server.

**An n8n community node for the [No-Code Architects Toolkit](https://github.com/hamchowderr/no-code-architects-toolkit), a self-hosted media processing API.** Caption, trim, reframe and transcribe video, add motion graphics and sound effects, draw thumbnails and carousels, and keep the files in the toolkit's storage. Everything runs on a toolkit you host, with your own API key.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](#-license)
[![npm](https://img.shields.io/npm/v/n8n-nodes-ncat)](https://www.npmjs.com/package/n8n-nodes-ncat)
[![n8n community node](https://img.shields.io/badge/n8n-community%20node-EA4B71?logo=n8n&logoColor=white)](https://docs.n8n.io/integrations/community-nodes/)
[![Works as an AI agent tool](https://img.shields.io/badge/AI%20agent-tool%20ready-111)](#-operations)

</div>

---

[Installation](#-installation) ·
[Operations](#-operations) ·
[Credentials](#-credentials) ·
[Compatibility](#-compatibility) ·
[Usage](#-usage) ·
[Resources](#-resources) ·
[Version history](#-version-history)

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

---

## ⚡ What it does

One node and one credential. **NCA Toolkit** sends a job to your toolkit and returns its result: links to the files it made, or what it measured. It covers 48 operations across video, audio, images, media, FFmpeg, Python, storage and job status.

Typical workflows:

> _"Reframe each new podcast clip to 9:16, caption it and add a lower third."_ · _"Transcribe every upload and file the text."_ · _"Draw a branded YouTube thumbnail from the best frame of a video."_ · _"Turn a blog post into a LinkedIn carousel."_ · _"Give an AI agent the tools to cut and caption video."_

The node can also be used as a tool by n8n AI agents.

---

## 💬 What a workflow looks like

A wide interview clip becomes a captioned vertical short.

<details>
<summary><b>"Make a vertical short from an interview clip"</b>, click to expand</summary>

```
┌───────────────────────┐   ┌──────────────────────────┐   ┌──────────────────────────┐   ┌──────────────────────────┐
│ Trigger               │   │ NCA Toolkit              │   │ NCA Toolkit              │   │ NCA Toolkit              │
│ new clip URL          │──▶│ Video › Reframe Video    │──▶│ Video › Caption Video    │──▶│ Video › Add Motion       │
│                       │   │ 9:16, follow the speaker │   │ captions from speech     │   │ Graphics: lower third    │
└───────────────────────┘   └──────────────────────────┘   └──────────────────────────┘   └──────────────────────────┘
```

**Media › Check Footage** on the clip first, to catch bad footage before editing (real output, simplified):

```json
{
  "duration": 5.759, "has_video": true, "has_audio": true,
  "width": 1920, "height": 1080, "fps": 30, "rotation": 0,
  "black": [], "frozen": [],
  "loudness_lufs": -26.8, "peak_db": -0.974, "peak_count": 1
}
```

**Video › Reframe Video** output (simplified):

```json
{
  "file_url": "https://your-bucket/…_reframed.mp4",
  "width": 1080, "height": 1920, "aspect": "9:16", "follow": "speaker",
  "speakers": [{ "start": 0, "end": 60.28, "face": 2 }],
  "path": [{ "time": 0, "x": 811 }]
}
```

The next node takes the file with `{{ $json.file_url }}` as its **Video URL**.

</details>

> Illustrative. Links, sizes and timings depend on your video and your toolkit's storage.

---

## 🎯 Why this node?

- **🏠 Your server, your files.** The toolkit runs where you host it and writes to your own S3-compatible bucket or Google Cloud Storage. No media leaves for a third-party service.
- **🧩 The whole fork.** Every route of the [fork](https://github.com/hamchowderr/no-code-architects-toolkit) has an operation: speaker-following reframe, motion graphics, background replacement, lip-sync checks, beat finding, CLIP vectors, branded thumbnails, carousels and storage.
- **📐 Follows the API as documented.** Each operation sends exactly the fields the toolkit's schema lists, and leaves empty ones out, so requests are never refused for an unknown key. Nothing is worked around.
- **⏱️ Wait or hand off.** Leave **Webhook URL** empty and the node waits for the result. Set it for long jobs: the toolkit calls your webhook when done, and the node returns the job ID straight away.
- **🤖 Agent ready.** Results come back simplified, every field has a description a model can read, and complex inputs (slides, motion pieces) can be given as JSON. The toolkit's own error message is passed back, so an agent can fix its request.
- **🔁 Safe upgrade from 0.1.x.** Workflows built on 0.1.8 keep their parameters and their output.

---

## 🧠 How it works

```
          n8n workflow
               │
   ┌───────────┴──────────────┐
   │ NCA Toolkit (action)     │  declarative node: one operation = one toolkit route
   └───────────┬──────────────┘
               │  X-API-Key header
               ▼
┌───────────────────────────────────────┐        ┌──────────────────────────┐
│ https://your-toolkit/v1/...           │──────▶ │ your bucket (S3 or GCS)  │
│ No-Code Architects Toolkit (Docker)   │        │ the files it makes       │
└──────────────────┬────────────────────┘        └──────────────────────────┘
                   │  with Webhook URL set: POSTs the result when the job is done
                   ▼
            n8n Webhook node
```

Without a webhook, a request runs while the node waits, and the answer is the toolkit's envelope (`code`, `job_id`, `response`, …). With **Simplify** on, the node returns `response`, the result itself. With a webhook, the toolkit answers 202 at once and sends the full envelope to your Webhook node later.

---

## 📦 Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-ncat`.

You also need a running toolkit. Deploy the [fork](https://github.com/hamchowderr/no-code-architects-toolkit) (Docker image `ghcr.io/hamchowderr/no-code-architects-toolkit`) with an `API_KEY` and storage settings, as its README describes. The upstream [No-Code Architects Toolkit](https://github.com/stephengpope/no-code-architects-toolkit) works for the operations it has.

---

## 🧰 Operations

| Resource | Operations |
|---|---|
| Video Processing | Add Motion Graphics, Caption Video, Check Lip Sync, Concatenate Videos, Cut Out Speaker, Cut Video, Extract Thumbnail, Find Slides, Get Motion Catalog, Pick Thumbnail Frames, Reframe Video, Replace Background, Split Video, Trim Video |
| Audio Processing | Align, Concatenate, Find Beats |
| Media Operation | Check Footage, Convert Format, Convert to MP3, Detect Silence, Download, Extract Metadata, Generate ASS Subtitles, Get CLIP Vectors, Transcribe/Translate |
| Image | Convert to Video, Create Carousel, Create Thumbnail, Get Carousel Catalog, Screenshot Webpage |
| FFmpeg | Compose |
| Code | Execute Python |
| Storage | Abort Upload, Check Exists, Complete Upload, Copy, Create Folder, Delete, Get Info, Get Many, Get Signed Link, Get Signed Links, Sign Upload Parts, Start Upload |
| S3 | Upload |
| Google Cloud Storage | Upload |
| Status | Get Health, Get Job Status, Get All Jobs Status |

Some operations exist only in the fork; the route inventory in [`docs/research/nca-toolkit-api.md`](docs/research/nca-toolkit-api.md) marks which. The rest also work on the upstream toolkit.

The node can be used as a tool by n8n AI agents. **Simplify** (on by default) keeps results small. Carousel slides and motion pieces can be passed as JSON, which is easier for a model than repeated fields.

---

<a id="credentials"></a>

## 🔐 Credentials

1. Find your toolkit's API key: the `API_KEY` environment variable you deployed it with.
2. In n8n, create an **NCA Toolkit API** credential:
   - **API Key**: the key from step 1. It is sent as the `X-API-Key` header.
   - **Base URL**: your toolkit's address, such as `https://media.example.com`, with no path after it.
3. Click **Test**. n8n calls `GET /v1/toolkit/authenticate`, which answers only when the key is right.

---

## ✅ Compatibility

- Node versions: **1.2** (new nodes), **1.1** (nodes added with 0.2.x) and **1** (workflows made with 0.1.x). All have every operation. In 1.2 the optional fields sit in collections (**Job Options** for 'Webhook URL' and 'Custom Job ID', and an **Options** collection per operation), so an option you don't add is not sent and the toolkit's default applies. Create Thumbnail needs 'Words' for every layout but Clean Cover. 1 and 1.1 keep those fields at the top. **Simplify** is on in 1.1 and 1.2 and off in 1, so 0.1.x workflows keep the full envelope they always got.
- Built against the fork's API at commit `355eb88` (toolkit build 219), and tested live against it.
- Tested on n8n 2.50.6.

---

## 📖 Usage

- **Links in, links out.** Every input file is a link the toolkit can download. Results are links in your bucket, ready for the next node's URL field.
- **Long jobs.** Reframing, motion graphics and transcription of long videos can take minutes. Set **Webhook URL** to an n8n Webhook node's production URL and continue the workflow from there. **Custom Job ID** comes back in the webhook, so you can match the result to the request.
- **Speaker mask.** **Cut Out Speaker** returns a mask video. Pass it as **Mask URL** to **Replace Background** and **Add Motion Graphics** (behind-the-speaker pieces, outlines, speaker effects) so the toolkit doesn't cut the speaker out again each time.
- **Talks with slides.** **Find Slides** says which stretches of a recorded talk are slides; set **Slides and Shared Screens** to **Show Whole** on **Reframe Video** so a slide isn't cropped. **Reframe Video** can also take a **Start**/**End** range and a **Captions URL**, doing cut, reframe and captions in one encode.
- **Thumbnails.** **Pick Thumbnail Frames** finds the best stills; pass one as **Frame URL**, and its `face` box as **Face Box**, to **Image › Create Thumbnail**.
- **Storage Get Many** returns one item per file and folder, and pages through the bucket when **Return All** is on.
- **Catalogs.** **Get Carousel Catalog** and **Get Motion Catalog** list what your toolkit can draw: layouts, piece types, designs and sounds.

---

## ❓ FAQ

- **Does it work with the upstream toolkit?** For the operations upstream has, yes. The fork-only operations need the fork.
- **Why is the output smaller than in 0.1.8?** New nodes have **Simplify** on and return only the result. Turn it off for the full envelope (job ID, timings, build number). Nodes in 0.1.x workflows keep version 1, where it is off.
- **A request answers 400 with "Additional properties are not allowed".** Your toolkit is older than the fork build this node follows and doesn't know a field. Update the toolkit.
- **Do I need n8n Cloud?** No. It is a community node for self-hosted n8n. Verification for n8n Cloud is on the roadmap.

---

## 🧭 Roadmap

- Submit for n8n verification, so the node can be installed on n8n Cloud.
- Follow new routes as the fork adds them (Nextcloud storage is next).

---

## 🤝 Contributing

Development docs live in [`CLAUDE.md`](CLAUDE.md), [`AGENTS.md`](AGENTS.md) and `.claude/rules/`. The API contract is [`docs/research/nca-toolkit-api.md`](docs/research/nca-toolkit-api.md), with every route's schema in `docs/research/nca-toolkit-routes.json`. [`docs/n8n-node-checklist.md`](docs/n8n-node-checklist.md) tracks every n8n requirement.

```bash
npm install
npm run dev     # n8n with this node loaded, at http://localhost:5678
npm run lint
npm run build
npm test
```

Work is tracked with **bd (beads)**: `bd ready` to find work. One branch and one pull request per issue.

---

## 📚 Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [The toolkit fork and its endpoint docs](https://github.com/hamchowderr/no-code-architects-toolkit/tree/main/docs)
- [Upstream No-Code Architects Toolkit](https://github.com/stephengpope/no-code-architects-toolkit)

---

## 🕓 Version history

See [CHANGELOG.md](CHANGELOG.md).

---

## 🙏 Acknowledgments

- **[Stephen Pope](https://github.com/stephengpope)** and the No-Code Architects community, for the toolkit this node talks to.
- **[n8n](https://n8n.io/)**, for the workflow platform and the `@n8n/node-cli` toolchain.
- **[FFmpeg](https://ffmpeg.org/)**, which does most of the work underneath.

---

## 📜 License

**MIT.** Copyright © 2026 Otaku Solutions.
