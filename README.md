# LinkDrop

A minimalist, universal media link converter for **YouTube, TikTok, X (Twitter), Instagram**, and 1,000+ other platforms. Built with Node.js, Express, `yt-dlp`, and FFmpeg, featuring a clean, distraction-free UI with real-time conversion progress.

- **Online Link Converter:** https://linkdrop-u9e7.onrender.com/
- **Browser Studio (Zero-Upload Compressor/GIF/MP3):** https://klaxii.github.io/linkdrop/
- **Windows Installer (.exe):** https://github.com/klaxii/linkdrop/releases/latest

## Features

- **Multi-Platform Support**: Automatically detects links from YouTube, TikTok, X, Instagram, Twitch, Reddit, SoundCloud, and Facebook with platform SVG icons.
- **Metadata & Quick Actions**: Displays title, creator, resolution, FPS, and duration, with **Save Thumbnail**, **Subtitles (.srt)**, **Clean Link** (strips tracking parameters), **Copy Title**, and **QR Code** mobile handoff.
- **Flexible Formats**: Convert to universal H.264 **MP4** (`Best`, `1080p`, `720p`, `480p`, **Mute**), animated **GIF**, or **MP3 / M4A / WAV** with selectable audio bitrate (`320k`, `192k`, `128k`).
- **Trim & Speed**: Optional `Start` → `End` time-range clipping and playback speed adjustment (`0.75x` – `2.0x`).
- **Batch Mode**: Switch to `Batch` to paste multiple URLs and download them sequentially.
- **Minimalist UX**: Dark & light themes (`D`), keyboard shortcuts modal (`?`), global `Ctrl+V` paste, editable output filename, drag-and-drop URLs, and recent history.
- **Zero External Setup**: Automatically downloads the standalone `yt-dlp` binary on first run and bundles `ffmpeg-static`.

## Tech Stack

- **Backend**: Node.js, Express, Server-Sent Events (SSE)
- **Media Engine**: `yt-dlp-wrap`, `ffmpeg-static`
- **Frontend**: Vanilla HTML5, CSS3 (Custom Properties), ES6+ JavaScript

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/your-username/linkdrop.git
cd linkdrop

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

Open `http://localhost:3000` in your browser.

> **Note**: On the very first run, LinkDrop automatically downloads the latest `yt-dlp` binary into `bin/`.

## Project Structure

```text
linkdrop/
├── public/             # Full-featured UI for local server & Desktop App
├── server/             # Express API, yt-dlp manager & FFmpeg pipeline
├── electron/           # Windows Desktop App (.exe) wrapper
├── web/                # Zero-cost static web app (ffmpeg.wasm) for Cloudflare/GitHub Pages
├── package.json
└── README.md
```

## Desktop App (.exe for Windows)

```bash
# Run in desktop window
npm run desktop

# Build Windows installer (.exe) into dist/
npm run build:win
```

## Free Static Web Hosting ($0/month)

The `web/` folder is a **100% client-side** version powered by WebAssembly FFmpeg (`ffmpeg.wasm`) — no backend server, no IP blocks, and zero hosting cost:

1. Push to GitHub and connect the `web/` directory to **Cloudflare Pages**, **GitHub Pages**, or **Vercel**.
2. Attach your custom domain for free.
3. Users can compress videos for Discord (<25MB) / WhatsApp (<16MB), create GIFs, extract MP3/WAV, trim, and change speed directly in their browser, with a built-in banner linking to your Desktop `.exe` app.

## Support

If LinkDrop saved you time, you can support the project on [Ko-fi](https://ko-fi.com/klaxxii).

## License

MIT
