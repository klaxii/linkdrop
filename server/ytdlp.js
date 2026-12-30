const path = require('path');
const fs = require('fs');
const YTDlpWrap = require('yt-dlp-wrap').default;
const ffmpegPath = require('ffmpeg-static');

const DATA_DIR = process.env.LINKDROP_DATA_DIR || path.join(__dirname, '..');
const BIN_DIR = path.join(DATA_DIR, 'bin');
const BINARY_NAME = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
const BINARY_PATH = path.join(BIN_DIR, BINARY_NAME);

let ytDlpInstance = null;
let initPromise = null;

/**
 * Ensures the yt-dlp binary is downloaded and ready to use.
 */
async function ensureYtDlp() {
  if (ytDlpInstance) return ytDlpInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!fs.existsSync(BIN_DIR)) {
      fs.mkdirSync(BIN_DIR, { recursive: true });
    }

    if (!fs.existsSync(BINARY_PATH)) {
      console.log('[LinkDrop] Downloading yt-dlp binary for first-time setup...');
      await YTDlpWrap.downloadFromGithub(BINARY_PATH);
      if (process.platform !== 'win32') {
        fs.chmodSync(BINARY_PATH, 0o755);
      }
      console.log('[LinkDrop] yt-dlp binary ready.');
    }

    ytDlpInstance = new YTDlpWrap(BINARY_PATH);
    return ytDlpInstance;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

/**
 * Detects the social media platform from a URL.
 */
function detectPlatform(url) {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('tiktok.com')) return 'tiktok';
  if (lower.includes('twitter.com') || lower.includes('x.com')) return 'x';
  if (lower.includes('instagram.com')) return 'instagram';
  if (lower.includes('twitch.tv')) return 'twitch';
  if (lower.includes('reddit.com') || lower.includes('redd.it')) return 'reddit';
  if (lower.includes('facebook.com') || lower.includes('fb.watch')) return 'facebook';
  if (lower.includes('soundcloud.com')) return 'soundcloud';
  if (lower.includes('vimeo.com')) return 'vimeo';
  return 'other';
}

/**
 * Fetches video/audio metadata without downloading the file.
 */
async function getMetadata(url) {
  const ytDlp = await ensureYtDlp();
  const raw = await ytDlp.execPromise([
    url,
    '--dump-json',
    '--no-playlist',
    '--no-warnings',
  ]);

  const info = JSON.parse(raw);

  return {
    title: info.title || 'Untitled Media',
    uploader: info.uploader || info.channel || info.creator || 'Unknown',
    duration: info.duration || 0,
    thumbnail: info.thumbnail || null,
    platform: detectPlatform(url),
    extractor: info.extractor_key || 'Web',
    resolution: info.resolution || (info.width && info.height ? `${info.width}x${info.height}` : null),
    fps: info.fps || null,
    viewCount: info.view_count || null,
    hasSubtitles: Boolean(
      (info.subtitles && Object.keys(info.subtitles).length > 0) ||
      (info.automatic_captions && Object.keys(info.automatic_captions).length > 0)
    ),
  };
}

/**
 * Normalizes a time string (e.g. "90", "1:30", "01:02:30") for yt-dlp sections.
 */
function normalizeTime(value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /^[0-9:]+(\.[0-9]+)?$/.test(trimmed) ? trimmed : '';
}

/**
 * Builds yt-dlp arguments for the requested format, quality, and optional trim.
 */
function buildDownloadArgs(url, outputTemplate, options = {}) {
  const {
    format = 'mp4',
    quality = 'best',
    audioBitrate = '320',
    noAudio = false,
    embedMeta = true,
    startTime = '',
    endTime = '',
  } = options;

  const args = [
    url,
    '--no-playlist',
    '--no-warnings',
    '--newline',
    '--ffmpeg-location',
    ffmpegPath,
    '-o',
    outputTemplate,
  ];

  // Optional time-range clipping
  const start = normalizeTime(startTime);
  const end = normalizeTime(endTime);
  if (start || end) {
    const section = `*${start || '0'}-${end || 'inf'}`;
    args.push('--download-sections', section, '--force-keyframes-at-cuts');
  }

  const audioFormats = new Set(['mp3', 'm4a', 'wav']);
  if (audioFormats.has(format)) {
    const bitrateMap = { '320': '320K', '192': '192K', '128': '128K' };
    const audioQ = format === 'wav' ? '0' : (bitrateMap[audioBitrate] || '0');
    args.push('-x', '--audio-format', format, '--audio-quality', audioQ);
    if (embedMeta && format !== 'wav') {
      args.push('--embed-metadata', '--embed-thumbnail');
    }
    return args;
  }

  if (format === 'gif') {
    // Download compact MP4 first; server will transcode to GIF via FFmpeg
    args.push(
      '-f',
      'bv*[height<=480][ext=mp4]/b[height<=480][ext=mp4]/bv*[height<=480]/b',
      '--merge-output-format',
      'mp4',
      '--remux-video',
      'mp4'
    );
    return args;
  }

  // MP4 video: prefer H.264 + AAC for universal playback compatibility
  const heightCap = ['1080', '720', '480'].includes(quality) ? `[height<=${quality}]` : '';
  const formatSelector = noAudio
    ? `bv*${heightCap}[ext=mp4]/bv*${heightCap}/b${heightCap}`
    : `bv*${heightCap}[ext=mp4]+ba[ext=m4a]/b${heightCap}[ext=mp4]/bv*${heightCap}+ba/b${heightCap}/b`;

  args.push(
    '-f',
    formatSelector,
    '-S',
    'vcodec:h264,res,acodec:m4a',
    '--merge-output-format',
    'mp4',
    '--remux-video',
    'mp4'
  );

  if (embedMeta && !noAudio) {
    args.push('--embed-metadata');
  }

  return args;
}

module.exports = {
  ensureYtDlp,
  detectPlatform,
  getMetadata,
  buildDownloadArgs,
  BINARY_PATH,
  ffmpegPath,
};
