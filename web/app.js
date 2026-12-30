import { FFmpeg } from 'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js';
import { fetchFile, toBlobURL } from 'https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js';

const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const fileNameLabel = document.getElementById('fileNameLabel');
const fileMetaLabel = document.getElementById('fileMetaLabel');
const errorBanner = document.getElementById('errorBanner');
const editorCard = document.getElementById('editorCard');
const presetGroup = document.getElementById('presetGroup');
const muteToggle = document.getElementById('muteToggle');
const startTimeInput = document.getElementById('startTimeInput');
const endTimeInput = document.getElementById('endTimeInput');
const speedSelect = document.getElementById('speedSelect');
const progressSection = document.getElementById('progressSection');
const progressStatus = document.getElementById('progressStatus');
const progressPercent = document.getElementById('progressPercent');
const progressFill = document.getElementById('progressFill');
const convertBtn = document.getElementById('convertBtn');
const themeToggle = document.getElementById('themeToggle');
const privacyBtn = document.getElementById('privacyBtn');
const privacyModal = document.getElementById('privacyModal');
const closePrivacyBtn = document.getElementById('closePrivacyBtn');
const downloadDesktopLink = document.getElementById('downloadDesktopLink');
const supportLink = document.getElementById('supportLink');

// Apply monetization / links config
const cfg = window.LINKDROP_CONFIG || {};
if (cfg.desktopDownloadUrl && downloadDesktopLink) {
  downloadDesktopLink.href = cfg.desktopDownloadUrl;
}
if (cfg.supportUrl && supportLink) {
  supportLink.href = cfg.supportUrl;
  if (cfg.supportLabel) supportLink.textContent = cfg.supportLabel;
}
if (cfg.adsenseClientId) {
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsenseClientId)}`;
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
}

privacyBtn?.addEventListener('click', () => privacyModal.classList.remove('hidden'));
closePrivacyBtn?.addEventListener('click', () => privacyModal.classList.add('hidden'));
privacyModal?.addEventListener('click', (e) => {
  if (e.target === privacyModal) privacyModal.classList.add('hidden');
});

let ffmpeg = null;
let selectedFile = null;
let format = 'mp4';
let preset = 'balanced';
let noAudio = false;

// Theme
const savedTheme = localStorage.getItem('linkdrop-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('linkdrop-theme', next);
});

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function handleFile(file) {
  if (!file) return;
  selectedFile = file;
  fileNameLabel.textContent = file.name;
  fileMetaLabel.textContent = `${formatBytes(file.size)} · Ready to convert locally`;
  editorCard.classList.remove('hidden');
  errorBanner.classList.add('hidden');
}

fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  handleFile(e.dataTransfer.files[0]);
});

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    format = btn.dataset.format;
    presetGroup.classList.toggle('hidden', format !== 'mp4');
    convertBtn.textContent = `Convert & Save ${format.toUpperCase()}`;
  });
});

document.querySelectorAll('.pill-opt[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pill-opt[data-preset]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    preset = btn.dataset.preset;
  });
});

muteToggle.addEventListener('click', () => {
  noAudio = !noAudio;
  muteToggle.classList.toggle('active', noAudio);
});

async function loadFFmpeg() {
  if (ffmpeg) return ffmpeg;
  ffmpeg = new FFmpeg();
  ffmpeg.on('progress', ({ progress }) => {
    const pct = Math.min(99, Math.max(0, Math.round(progress * 100)));
    progressFill.style.width = `${pct}%`;
    progressPercent.textContent = `${pct}%`;
  });

  const baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });
  return ffmpeg;
}

convertBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  errorBanner.classList.add('hidden');
  convertBtn.disabled = true;
  progressSection.classList.remove('hidden');
  progressStatus.textContent = 'Loading WebAssembly FFmpeg...';
  progressPercent.textContent = '0%';
  progressFill.style.width = '0%';

  try {
    const ff = await loadFFmpeg();
    progressStatus.textContent = 'Processing locally...';

    const inputExt = selectedFile.name.split('.').pop() || 'mp4';
    const inputName = `input.${inputExt}`;
    const outputName = `output.${format}`;

    await ff.writeFile(inputName, await fetchFile(selectedFile));

    const args = ['-i', inputName];
    const start = startTimeInput.value.trim();
    const end = endTimeInput.value.trim();
    if (start) args.push('-ss', start);
    if (end) args.push('-to', end);

    const speed = parseFloat(speedSelect.value);

    if (format === 'mp3' || format === 'wav') {
      args.push('-vn');
      if (speed !== 1) args.push('-filter:a', `atempo=${speed}`);
      if (format === 'mp3') args.push('-b:a', '192k');
    } else if (format === 'gif') {
      const fps = speed !== 1 ? `setpts=${(1 / speed).toFixed(3)}*PTS,` : '';
      args.push('-vf', `${fps}fps=12,scale=480:-1:flags=lanczos`, '-t', '15');
    } else {
      // MP4
      const vFilters = [];
      if (speed !== 1) vFilters.push(`setpts=${(1 / speed).toFixed(3)}*PTS`);
      if (preset === 'discord' || preset === 'whatsapp') {
        vFilters.push('scale=720:-2');
      }
      if (vFilters.length) args.push('-vf', vFilters.join(','));

      args.push('-c:v', 'libx264', '-preset', 'veryfast');
      if (preset === 'discord') args.push('-crf', '28');
      else if (preset === 'whatsapp') args.push('-crf', '32');
      else args.push('-crf', '23');

      if (noAudio) {
        args.push('-an');
      } else {
        if (speed !== 1) args.push('-filter:a', `atempo=${speed}`);
        args.push('-c:a', 'aac', '-b:a', '128k');
      }
    }

    args.push(outputName);
    await ff.exec(args);

    const data = await ff.readFile(outputName);
    const mimeMap = { mp4: 'video/mp4', gif: 'image/gif', mp3: 'audio/mpeg', wav: 'audio/wav' };
    const blob = new Blob([data.buffer], { type: mimeMap[format] || 'application/octet-stream' });
    const baseName = selectedFile.name.replace(/\.[^/.]+$/, '');

    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${baseName}_linkdrop.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    progressFill.style.width = '100%';
    progressPercent.textContent = '100%';
    progressStatus.textContent = 'Done!';
  } catch (err) {
    errorBanner.textContent = `Conversion failed: ${err.message}`;
    errorBanner.classList.remove('hidden');
  } finally {
    convertBtn.disabled = false;
  }
});
