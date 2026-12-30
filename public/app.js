const urlForm = document.getElementById('urlForm');
const urlInput = document.getElementById('urlInput');
const clearBtn = document.getElementById('clearBtn');
const pasteBtn = document.getElementById('pasteBtn');
const fetchBtn = document.getElementById('fetchBtn');
const platformBadge = document.getElementById('platformBadge');
const platformIcon = document.getElementById('platformIcon');
const platformLabel = document.getElementById('platformLabel');
const cardPlatformIcon = document.getElementById('cardPlatformIcon');
const errorBanner = document.getElementById('errorBanner');
const previewCard = document.getElementById('previewCard');
const mediaThumb = document.getElementById('mediaThumb');
const mediaDuration = document.getElementById('mediaDuration');
const mediaExtractor = document.getElementById('mediaExtractor');
const mediaSpecs = document.getElementById('mediaSpecs');
const mediaTitle = document.getElementById('mediaTitle');
const mediaUploader = document.getElementById('mediaUploader');
const saveThumbBtn = document.getElementById('saveThumbBtn');
const saveSubsBtn = document.getElementById('saveSubsBtn');
const cleanUrlBtn = document.getElementById('cleanUrlBtn');
const copyTitleBtn = document.getElementById('copyTitleBtn');
const qrBtn = document.getElementById('qrBtn');
const filenameInput = document.getElementById('filenameInput');
const filenameExt = document.getElementById('filenameExt');
const qualityGroup = document.getElementById('qualityGroup');
const bitrateGroup = document.getElementById('bitrateGroup');
const muteToggle = document.getElementById('muteToggle');
const embedMetaCheck = document.getElementById('embedMetaCheck');
const trimToggleBtn = document.getElementById('trimToggleBtn');
const trimChevron = document.getElementById('trimChevron');
const trimPanel = document.getElementById('trimPanel');
const startTimeInput = document.getElementById('startTimeInput');
const endTimeInput = document.getElementById('endTimeInput');
const speedSelect = document.getElementById('speedSelect');
const progressSection = document.getElementById('progressSection');
const progressStatus = document.getElementById('progressStatus');
const progressPercent = document.getElementById('progressPercent');
const progressFill = document.getElementById('progressFill');
const convertBtn = document.getElementById('convertBtn');
const themeToggle = document.getElementById('themeToggle');
const shortcutsBtn = document.getElementById('shortcutsBtn');
const shortcutsModal = document.getElementById('shortcutsModal');
const closeShortcutsBtn = document.getElementById('closeShortcutsBtn');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

const singleMode = document.getElementById('singleMode');
const batchMode = document.getElementById('batchMode');
const batchInput = document.getElementById('batchInput');
const batchStartBtn = document.getElementById('batchStartBtn');
const batchQueueList = document.getElementById('batchQueueList');

const qrModal = document.getElementById('qrModal');
const qrImage = document.getElementById('qrImage');
const qrUrlText = document.getElementById('qrUrlText');
const closeQrBtn = document.getElementById('closeQrBtn');
const toastEl = document.getElementById('toast');

const PLATFORM_ICONS = {
  youtube: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`,
  twitch: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.265 3 3 6.236v13.223h4.502V21l2.532-1.541h3.516l6.185-6.185V3H4.265zm13.924 9.506-2.532 2.532h-4.502l-2.251 2.251v-2.251H5.53V4.547h12.659v7.959zM15.657 7.64h-1.688v4.502h1.688V7.64zm-4.502 0H9.467v4.502h1.688V7.64z"/></svg>`,
  reddit: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm5.74-10.72a1.47 1.47 0 0 0-2.48-.64c-1.02-.67-2.37-1.08-3.85-1.13l.66-3.09 2.15.46a1.05 1.05 0 1 0 .22-.98l-2.48-.53a.5.5 0 0 0-.59.39l-.74 3.47c-1.51.04-2.89.45-3.93 1.14a1.47 1.47 0 1 0-1.64 2.42 2.7 2.7 0 0 0-.04.45c0 2.28 2.66 4.13 5.94 4.13s5.94-1.85 5.94-4.13c0-.15-.01-.3-.04-.44.56-.27.95-.84.95-1.52h-.07zm-8.09 1.69a1.05 1.05 0 1 1 0-2.1 1.05 1.05 0 0 1 0 2.1zm5.7 0a1.05 1.05 0 1 1 0-2.1 1.05 1.05 0 0 1 0 2.1zm-5.41 2.15c.73.73 2.14.78 2.91.78s2.18-.05 2.91-.78a.38.38 0 0 1 .54.54c-.94.94-2.47 1.02-3.45 1.02s-2.51-.08-3.45-1.02a.38.38 0 0 1 .54-.54z"/></svg>`,
  soundcloud: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.56 8.87V17h8.76c1.5 0 2.68-1.18 2.68-2.66 0-1.4-1.08-2.55-2.46-2.65a4.2 4.2 0 0 0-4.1-3.36c-.82 0-1.6.24-2.26.67-.31-.2-.67-.33-1.06-.33-.86 0-1.56.7-1.56 1.56v-.36zm-2.06 1.6v6.53h1.06v-6.53H9.5zm-2 1.32v5.21h1.06v-5.21H7.5zm-2 1.15v4.06h1.06v-4.06H5.5zm-2 1.32v2.74h1.06v-2.74H3.5zm-2 1.12v1.62h1.06v-1.62H1.5z"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9v-2.89h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.19 2.24.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12z"/></svg>`,
  other: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`,
};

let state = {
  url: '',
  title: '',
  thumbnail: '',
  format: 'mp4',
  batchFormat: 'mp4',
  quality: 'best',
  audioBitrate: '320',
  noAudio: false,
  isConverting: false,
};

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

// Theme management
const savedTheme = localStorage.getItem('linkdrop-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('linkdrop-theme', next);
});

// Mode switch (Single / Batch)
document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const mode = btn.dataset.mode;
    singleMode.classList.toggle('hidden', mode !== 'single');
    batchMode.classList.toggle('hidden', mode !== 'batch');
  });
});

// Platform detection with SVG icons
function detectPlatform(url) {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return { key: 'youtube', label: 'YouTube' };
  if (lower.includes('tiktok.com')) return { key: 'tiktok', label: 'TikTok' };
  if (lower.includes('twitter.com') || lower.includes('x.com')) return { key: 'x', label: 'X' };
  if (lower.includes('instagram.com')) return { key: 'instagram', label: 'Instagram' };
  if (lower.includes('twitch.tv')) return { key: 'twitch', label: 'Twitch' };
  if (lower.includes('reddit.com') || lower.includes('redd.it')) return { key: 'reddit', label: 'Reddit' };
  if (lower.includes('soundcloud.com')) return { key: 'soundcloud', label: 'SoundCloud' };
  if (lower.includes('facebook.com') || lower.includes('fb.watch')) return { key: 'facebook', label: 'Facebook' };
  return { key: 'other', label: 'Link' };
}

function updatePlatformUI(url) {
  const { key, label } = detectPlatform(url);
  platformBadge.setAttribute('data-platform', key);
  platformIcon.innerHTML = PLATFORM_ICONS[key] || PLATFORM_ICONS.other;
  platformLabel.textContent = label;
  return { key, label };
}

updatePlatformUI('');

urlInput.addEventListener('input', () => {
  const val = urlInput.value.trim();
  updatePlatformUI(val);
  clearBtn.classList.toggle('hidden', !val);
});

clearBtn.addEventListener('click', () => {
  urlInput.value = '';
  urlInput.dispatchEvent(new Event('input'));
  previewCard.classList.add('hidden');
  clearError();
  urlInput.focus();
});

pasteBtn.addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (text) {
      urlInput.value = text.trim();
      urlInput.dispatchEvent(new Event('input'));
      urlForm.requestSubmit();
    }
  } catch {
    urlInput.focus();
  }
});

document.addEventListener('paste', (e) => {
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
  const text = e.clipboardData?.getData('text')?.trim();
  if (text && (text.startsWith('http://') || text.startsWith('https://'))) {
    urlInput.value = text;
    urlInput.dispatchEvent(new Event('input'));
    urlForm.requestSubmit();
  }
});

document.addEventListener('keydown', (e) => {
  const activeTag = document.activeElement?.tagName;
  const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

  if (e.key === 'Escape') {
    qrModal.classList.add('hidden');
    shortcutsModal.classList.add('hidden');
  } else if (!isTyping && e.key === '?') {
    shortcutsModal.classList.remove('hidden');
  } else if (!isTyping && e.key.toLowerCase() === 'd') {
    themeToggle.click();
  }
});

shortcutsBtn.addEventListener('click', () => shortcutsModal.classList.remove('hidden'));
closeShortcutsBtn.addEventListener('click', () => shortcutsModal.classList.add('hidden'));
shortcutsModal.addEventListener('click', (e) => {
  if (e.target === shortcutsModal) shortcutsModal.classList.add('hidden');
});

window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault();
  const dropped = e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain');
  if (dropped && dropped.trim().startsWith('http')) {
    urlInput.value = dropped.trim();
    urlInput.dispatchEvent(new Event('input'));
    urlForm.requestSubmit();
  }
});

function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return '';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function showError(msg) {
  errorBanner.textContent = msg;
  errorBanner.classList.remove('hidden');
}

function clearError() {
  errorBanner.classList.add('hidden');
  errorBanner.textContent = '';
}

function setFetching(loading) {
  fetchBtn.disabled = loading;
  fetchBtn.querySelector('.btn-text').classList.toggle('hidden', loading);
  fetchBtn.querySelector('.spinner').classList.toggle('hidden', !loading);
}

// Fetch metadata
urlForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = urlInput.value.trim();
  if (!url) return;

  clearError();
  setFetching(true);
  previewCard.classList.add('hidden');
  progressSection.classList.add('hidden');

  try {
    const res = await fetch('/api/info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Unable to analyze link.');
    }

    state.url = url;
    state.title = data.title;
    state.thumbnail = data.thumbnail || '';
    filenameInput.value = data.title || 'media';
    filenameExt.textContent = `.${state.format}`;

    const { key, label } = updatePlatformUI(url);
    cardPlatformIcon.innerHTML = PLATFORM_ICONS[key] || PLATFORM_ICONS.other;
    mediaExtractor.textContent = data.extractor || label;

    const specs = [data.resolution, data.fps ? `${Math.round(data.fps)}fps` : null]
      .filter(Boolean)
      .join(' · ');
    mediaSpecs.textContent = specs;
    mediaSpecs.classList.toggle('hidden', !specs);

    mediaTitle.textContent = data.title;
    mediaUploader.textContent = data.uploader;

    if (data.thumbnail) {
      mediaThumb.src = data.thumbnail;
      saveThumbBtn.classList.remove('hidden');
    } else {
      mediaThumb.src = '';
      saveThumbBtn.classList.add('hidden');
    }

    saveSubsBtn.classList.toggle('hidden', !data.hasSubtitles);

    const dur = formatDuration(data.duration);
    mediaDuration.textContent = dur;
    mediaDuration.classList.toggle('hidden', !dur);

    previewCard.classList.remove('hidden');
    updateConvertButton();
  } catch (err) {
    showError(err.message);
  } finally {
    setFetching(false);
  }
});

// Quick actions
saveThumbBtn.addEventListener('click', () => {
  if (!state.thumbnail) return;
  const a = document.createElement('a');
  a.href = `/api/thumbnail?url=${encodeURIComponent(state.thumbnail)}&title=${encodeURIComponent(state.title)}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Downloading thumbnail...');
});

saveSubsBtn.addEventListener('click', () => {
  if (!state.url) return;
  const a = document.createElement('a');
  a.href = `/api/subtitles?url=${encodeURIComponent(state.url)}&title=${encodeURIComponent(state.title)}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Extracting subtitles...');
});

cleanUrlBtn.addEventListener('click', async () => {
  if (!state.url) return;
  try {
    const parsed = new URL(state.url);
    const trackingParams = ['si', 'igsh', 'igshid', 'fbclid', 's', 'ref', 'ref_src', 'ref_url'];
    for (const key of [...parsed.searchParams.keys()]) {
      if (trackingParams.includes(key) || key.startsWith('utm_')) {
        parsed.searchParams.delete(key);
      }
    }
    await navigator.clipboard.writeText(parsed.toString());
    showToast('Clean URL copied (tracking removed)');
  } catch {}
});

copyTitleBtn.addEventListener('click', async () => {
  if (!state.title) return;
  try {
    await navigator.clipboard.writeText(state.title);
    showToast('Title copied to clipboard');
  } catch {}
});

qrBtn.addEventListener('click', () => {
  if (!state.url) return;
  qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(state.url)}`;
  qrUrlText.textContent = state.url;
  qrModal.classList.remove('hidden');
});

closeQrBtn.addEventListener('click', () => qrModal.classList.add('hidden'));
qrModal.addEventListener('click', (e) => {
  if (e.target === qrModal) qrModal.classList.add('hidden');
});

// Format selection
document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.isConverting) return;
    document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.format = btn.dataset.format;
    qualityGroup.classList.toggle('hidden', state.format !== 'mp4');
    bitrateGroup.classList.toggle('hidden', state.format !== 'mp3' && state.format !== 'm4a');
    filenameExt.textContent = `.${state.format}`;
    updateConvertButton();
  });
});

document.querySelectorAll('.pill-opt[data-bitrate]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.isConverting) return;
    document.querySelectorAll('.pill-opt[data-bitrate]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.audioBitrate = btn.dataset.bitrate;
  });
});

document.querySelectorAll('.pill-opt[data-quality]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.isConverting) return;
    document.querySelectorAll('.pill-opt[data-quality]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.quality = btn.dataset.quality;
  });
});

muteToggle.addEventListener('click', () => {
  if (state.isConverting) return;
  state.noAudio = !state.noAudio;
  muteToggle.classList.toggle('active', state.noAudio);
});

trimToggleBtn.addEventListener('click', () => {
  const isHidden = trimPanel.classList.toggle('hidden');
  trimChevron.textContent = isHidden ? '▾' : '▴';
});

function updateConvertButton() {
  convertBtn.textContent = `Download ${state.format.toUpperCase()}`;
}

// History management
function getHistory() {
  try {
    return JSON.parse(localStorage.getItem('linkdrop-history') || '[]');
  } catch {
    return [];
  }
}

function saveToHistory(entry) {
  const list = getHistory().filter((item) => item.url !== entry.url);
  list.unshift(entry);
  localStorage.setItem('linkdrop-history', JSON.stringify(list.slice(0, 5)));
  renderHistory();
}

function renderHistory() {
  const list = getHistory();
  historySection.classList.toggle('hidden', list.length === 0);
  historyList.innerHTML = '';

  list.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'history-item';
    li.innerHTML = `
      <span class="history-title"></span>
      <span class="history-tag"></span>
    `;
    li.querySelector('.history-title').textContent = item.title;
    li.querySelector('.history-tag').textContent = item.format;
    li.addEventListener('click', () => {
      urlInput.value = item.url;
      urlInput.dispatchEvent(new Event('input'));
      urlForm.requestSubmit();
    });
    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener('click', () => {
  localStorage.removeItem('linkdrop-history');
  renderHistory();
});

renderHistory();

// Reusable conversion runner
function runConversionJob(payload, onProgress) {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return reject(new Error(data.error || 'Failed to start conversion.'));

      const evtSource = new EventSource(`/api/progress/${data.jobId}`);
      evtSource.onmessage = (event) => {
        const info = JSON.parse(event.data);
        onProgress(info);

        if (info.status === 'done') {
          evtSource.close();
          const fileName = info.fileName || `media.${payload.format}`;
          const fileUrl = `/api/file/${data.jobId}/${encodeURIComponent(fileName)}`;

          fetch(fileUrl)
            .then((r) => {
              if (!r.ok) throw new Error('Failed to fetch converted file.');
              return r.blob();
            })
            .then((blob) => {
              const blobUrl = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = blobUrl;
              a.download = fileName;
              document.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
              resolve(info);
            })
            .catch(reject);
        } else if (info.status === 'error') {
          evtSource.close();
          reject(new Error(info.error || 'Conversion failed.'));
        }
      };
      evtSource.onerror = () => {
        evtSource.close();
        reject(new Error('Connection lost during conversion.'));
      };
    } catch (err) {
      reject(err);
    }
  });
}

// Single conversion
convertBtn.addEventListener('click', async () => {
  if (!state.url || state.isConverting) return;

  clearError();
  state.isConverting = true;
  convertBtn.disabled = true;
  convertBtn.textContent = 'Converting...';

  progressSection.classList.remove('hidden');
  progressStatus.textContent = 'Starting...';
  progressPercent.textContent = '0%';
  progressFill.style.width = '0%';

  try {
    await runConversionJob(
      {
        url: state.url,
        format: state.format,
        quality: state.quality,
        audioBitrate: state.audioBitrate,
        speed: speedSelect.value,
        noAudio: state.noAudio,
        embedMeta: embedMetaCheck.checked,
        startTime: startTimeInput.value.trim(),
        endTime: endTimeInput.value.trim(),
        title: filenameInput.value.trim() || state.title,
      },
      (info) => {
        progressFill.style.width = `${info.progress}%`;
        progressPercent.textContent = `${info.progress}%`;
        if (info.status === 'downloading') progressStatus.textContent = 'Downloading media...';
        else if (info.status === 'processing') progressStatus.textContent = 'Processing & merging...';
        else if (info.status === 'done') progressStatus.textContent = 'Complete! Saving file...';
      }
    );

    saveToHistory({ url: state.url, title: state.title, format: state.format });
    showToast(`Saved ${state.format.toUpperCase()}!`);
  } catch (err) {
    progressSection.classList.add('hidden');
    showError(err.message);
  } finally {
    state.isConverting = false;
    convertBtn.disabled = false;
    updateConvertButton();
  }
});

// Batch mode
document.querySelectorAll('.batch-fmt-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.batch-fmt-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.batchFormat = btn.dataset.format;
  });
});

batchStartBtn.addEventListener('click', async () => {
  const urls = batchInput.value
    .split(/\r?\n/)
    .map((u) => u.trim())
    .filter((u) => u.startsWith('http://') || u.startsWith('https://'));

  if (urls.length === 0) {
    showToast('Paste at least one valid URL');
    return;
  }

  batchStartBtn.disabled = true;
  batchQueueList.classList.remove('hidden');
  batchQueueList.innerHTML = '';

  const rows = urls.map((url) => {
    const li = document.createElement('li');
    li.className = 'batch-item';
    li.innerHTML = `<span class="batch-item-url"></span><span class="batch-item-status">Queued</span>`;
    li.querySelector('.batch-item-url').textContent = url;
    batchQueueList.appendChild(li);
    return { url, statusEl: li.querySelector('.batch-item-status') };
  });

  for (let i = 0; i < rows.length; i++) {
    const item = rows[i];
    item.statusEl.textContent = 'Analyzing...';
    try {
      const infoRes = await fetch('/api/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: item.url }),
      });
      const meta = await infoRes.json();
      const title = infoRes.ok && meta.title ? meta.title : `media-${i + 1}`;

      await runConversionJob(
        { url: item.url, format: state.batchFormat, quality: 'best', title },
        (prog) => {
          item.statusEl.textContent = prog.status === 'processing' ? 'Merging...' : `${prog.progress}%`;
        }
      );

      item.statusEl.textContent = 'Done';
      item.statusEl.classList.add('done');
    } catch {
      item.statusEl.textContent = 'Failed';
      item.statusEl.classList.add('error');
    }
  }

  batchStartBtn.disabled = false;
  showToast('Batch queue finished');
});
