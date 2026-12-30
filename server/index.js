const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');
const {
  ensureYtDlp,
  detectPlatform,
  getMetadata,
  buildDownloadArgs,
  ffmpegPath,
} = require('./ytdlp');

const execFileAsync = promisify(execFile);

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.LINKDROP_DATA_DIR || path.join(__dirname, '..');
const DOWNLOADS_DIR = path.join(DATA_DIR, 'downloads');

if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

const jobs = new Map();

const MIME_TYPES = {
  mp4: 'video/mp4',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  gif: 'image/gif',
  srt: 'application/x-subrip',
};

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeFileName(title, ext) {
  const cleaned = String(title || 'media')
    .replace(/[<>:"/\\|?*\x00-\x1F#%]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return `${cleaned || 'media'}.${ext}`;
}

app.get('/api/health', async (_req, res) => {
  try {
    await ensureYtDlp();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/info', async (req, res) => {
  const { url } = req.body || {};
  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'Please enter a valid http(s) URL.' });
  }

  try {
    const metadata = await getMetadata(url);
    res.json(metadata);
  } catch (err) {
    console.error('[Info Error]', err.message);
    res.status(422).json({
      error: 'Could not fetch media info. Make sure the link is public and supported.',
    });
  }
});

app.get('/api/thumbnail', async (req, res) => {
  const { url, title = 'thumbnail' } = req.query;
  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'Invalid thumbnail URL.' });
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch thumbnail');
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const ext = contentType.includes('png')
      ? 'png'
      : contentType.includes('webp')
      ? 'webp'
      : 'jpg';
    const buffer = Buffer.from(await response.arrayBuffer());
    const fileName = sanitizeFileName(title, ext);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
    res.send(buffer);
  } catch {
    res.status(502).json({ error: 'Could not download thumbnail.' });
  }
});

app.get('/api/subtitles', async (req, res) => {
  const { url, title = 'subtitles', lang = 'es,en' } = req.query;
  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'Invalid URL.' });
  }

  const jobDir = path.join(DOWNLOADS_DIR, `sub-${crypto.randomUUID()}`);
  fs.mkdirSync(jobDir, { recursive: true });

  try {
    const ytDlp = await ensureYtDlp();
    await ytDlp.execPromise([
      url,
      '--skip-download',
      '--write-subs',
      '--write-auto-subs',
      '--sub-lang',
      String(lang),
      '--convert-subs',
      'srt',
      '--ffmpeg-location',
      ffmpegPath,
      '-o',
      path.join(jobDir, 'subs.%(ext)s'),
    ]);

    const files = fs.readdirSync(jobDir).filter((f) => f.endsWith('.srt'));
    if (files.length === 0) {
      fs.rmSync(jobDir, { recursive: true, force: true });
      return res.status(404).json({ error: 'No subtitles available for this video.' });
    }

    const subPath = path.join(jobDir, files[0]);
    const fileName = sanitizeFileName(title, 'srt');
    res.setHeader('Content-Type', MIME_TYPES.srt);
    res.download(subPath, fileName, () => {
      fs.rmSync(jobDir, { recursive: true, force: true });
    });
  } catch {
    fs.rmSync(jobDir, { recursive: true, force: true });
    res.status(422).json({ error: 'Could not extract subtitles.' });
  }
});

app.post('/api/convert', async (req, res) => {
  const {
    url,
    format = 'mp4',
    quality = 'best',
    audioBitrate = '320',
    speed = '1',
    noAudio = false,
    embedMeta = true,
    startTime = '',
    endTime = '',
    title = 'media',
  } = req.body || {};

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'Please enter a valid http(s) URL.' });
  }

  const allowedFormats = new Set(['mp4', 'mp3', 'm4a', 'wav', 'gif']);
  const cleanFormat = allowedFormats.has(format) ? format : 'mp4';
  const jobId = crypto.randomUUID();
  const jobDir = path.join(DOWNLOADS_DIR, jobId);
  fs.mkdirSync(jobDir, { recursive: true });

  const outputTemplate = path.join(jobDir, 'output.%(ext)s');
  const downloadFileName = sanitizeFileName(title, cleanFormat);

  const job = {
    id: jobId,
    status: 'starting',
    progress: 0,
    format: cleanFormat,
    filePath: null,
    fileName: downloadFileName,
    error: null,
    clients: new Set(),
  };
  jobs.set(jobId, job);

  const notify = () => {
    const payload = JSON.stringify({
      status: job.status,
      progress: job.progress,
      fileName: job.fileName,
      error: job.error,
    });
    for (const client of job.clients) {
      client.write(`data: ${payload}\n\n`);
    }
  };

  res.json({ jobId, platform: detectPlatform(url) });

  try {
    const ytDlp = await ensureYtDlp();
    const args = buildDownloadArgs(url, outputTemplate, {
      format: cleanFormat,
      quality,
      audioBitrate,
      noAudio: Boolean(noAudio),
      embedMeta: Boolean(embedMeta),
      startTime,
      endTime,
    });

    job.status = 'downloading';
    notify();

    const emitter = ytDlp.exec(args);

    emitter.on('progress', (progress) => {
      if (typeof progress.percent === 'number') {
        job.progress = Math.min(98, Math.round(progress.percent));
        job.status = job.progress >= 98 ? 'processing' : 'downloading';
        notify();
      }
    });

    emitter.on('ytDlpEvent', (eventType) => {
      if (eventType === 'ExtractAudio' || eventType === 'Merger' || eventType === 'VideoRemuxer') {
        job.status = 'processing';
        job.progress = 99;
        notify();
      }
    });

    emitter.on('error', (err) => {
      console.error(`[Job ${jobId} Error]`, err.message);
      job.status = 'error';
      job.error = 'Conversion failed. The link may be private, geo-blocked, or unsupported.';
      notify();
      fs.rmSync(jobDir, { recursive: true, force: true });
    });

    emitter.on('close', async (code) => {
      if (job.status === 'error') return;
      if (code !== 0) {
        job.status = 'error';
        job.error = 'Conversion process exited with an error.';
        notify();
        fs.rmSync(jobDir, { recursive: true, force: true });
        return;
      }

      const files = fs
        .readdirSync(jobDir)
        .filter((f) => !f.endsWith('.part') && !f.endsWith('.ytdl') && !f.endsWith('.temp'));

      if (files.length === 0) {
        job.status = 'error';
        job.error = 'No output file was generated.';
        notify();
        fs.rmSync(jobDir, { recursive: true, force: true });
        return;
      }

      let sourceFile = path.join(jobDir, files[0]);

      // If GIF requested, transcode downloaded video to optimized GIF using FFmpeg
      if (cleanFormat === 'gif') {
        try {
          job.status = 'processing';
          job.progress = 99;
          notify();

          const gifPath = path.join(jobDir, 'output.gif');
          await execFileAsync(ffmpegPath, [
            '-y',
            '-i',
            sourceFile,
            '-t',
            '15',
            '-vf',
            'fps=12,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse',
            gifPath,
          ]);
          sourceFile = gifPath;
        } catch (err) {
          console.error('[GIF Error]', err.message);
          job.status = 'error';
          job.error = 'Failed to convert video to GIF.';
          notify();
          fs.rmSync(jobDir, { recursive: true, force: true });
          return;
        }
      } else if (cleanFormat === 'mp4' && !sourceFile.toLowerCase().endsWith('.mp4')) {
        // Guarantee MP4 container even if source was webm/mkv
        try {
          job.status = 'processing';
          job.progress = 99;
          notify();

          const mp4Path = path.join(jobDir, 'final.mp4');
          await execFileAsync(ffmpegPath, [
            '-y',
            '-i',
            sourceFile,
            '-c:v',
            'libx264',
            '-preset',
            'fast',
            '-c:a',
            'aac',
            '-movflags',
            '+faststart',
            mp4Path,
          ]);
          sourceFile = mp4Path;
        } catch (err) {
          console.error('[MP4 Transcode Error]', err.message);
        }
      }

      // Optional playback speed adjustment (0.75, 1.25, 1.5, 2)
      const numericSpeed = parseFloat(speed);
      if (
        cleanFormat !== 'gif' &&
        Number.isFinite(numericSpeed) &&
        numericSpeed !== 1 &&
        numericSpeed >= 0.5 &&
        numericSpeed <= 2.0
      ) {
        try {
          job.status = 'processing';
          job.progress = 99;
          notify();

          const ext = path.extname(sourceFile);
          const speedPath = path.join(jobDir, `speed${ext}`);
          const isAudioOnly = ['mp3', 'm4a', 'wav'].includes(cleanFormat);
          const ffArgs = ['-y', '-i', sourceFile];

          if (isAudioOnly) {
            ffArgs.push('-filter:a', `atempo=${numericSpeed}`);
          } else if (noAudio) {
            ffArgs.push('-filter:v', `setpts=${(1 / numericSpeed).toFixed(4)}*PTS`, '-an');
          } else {
            ffArgs.push(
              '-filter:v',
              `setpts=${(1 / numericSpeed).toFixed(4)}*PTS`,
              '-filter:a',
              `atempo=${numericSpeed}`
            );
          }

          ffArgs.push(speedPath);
          await execFileAsync(ffmpegPath, ffArgs);
          sourceFile = speedPath;
        } catch (err) {
          console.error('[Speed Filter Error]', err.message);
        }
      }

      const finalExt = path.extname(sourceFile).replace('.', '').toLowerCase() || cleanFormat;
      job.filePath = sourceFile;
      job.fileName = sanitizeFileName(title, finalExt);
      job.format = finalExt;
      job.progress = 100;
      job.status = 'done';
      notify();

      // Auto-cleanup after 5 minutes so retries / range requests work cleanly
      setTimeout(() => {
        fs.rmSync(jobDir, { recursive: true, force: true });
        jobs.delete(jobId);
      }, 5 * 60 * 1000);
    });
  } catch (err) {
    job.status = 'error';
    job.error = err.message;
    notify();
    fs.rmSync(jobDir, { recursive: true, force: true });
  }
});

app.get('/api/progress/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  job.clients.add(res);
  res.write(
    `data: ${JSON.stringify({
      status: job.status,
      progress: job.progress,
      fileName: job.fileName,
      error: job.error,
    })}\n\n`
  );

  req.on('close', () => {
    job.clients.delete(res);
  });
});

app.get(['/api/file/:jobId', '/api/file/:jobId/:filename'], (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job || !job.filePath || !fs.existsSync(job.filePath)) {
    return res.status(404).json({ error: 'Converted file not found or expired.' });
  }

  const mime = MIME_TYPES[job.format] || 'application/octet-stream';
  res.setHeader('Content-Type', mime);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${encodeURIComponent(job.fileName)}"; filename*=UTF-8''${encodeURIComponent(job.fileName)}`
  );
  res.sendFile(job.filePath);
});

function startServer(port = PORT, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const server = app.listen(port, host, () => {
      const actualPort = server.address().port;
      console.log(`\n  LinkDrop running at http://${host}:${actualPort}\n`);
      ensureYtDlp().catch((err) => {
        console.error('[LinkDrop] Failed to initialize yt-dlp:', err.message);
      });
      resolve({ server, port: actualPort });
    });
  });
}

if (require.main === module) {
  startServer(PORT, process.env.HOST || '0.0.0.0');
}

module.exports = { app, startServer };
