/**
 * Rapid YT – YouTube Converter
 * app.js – Core frontend logic
 *
 * Works in TWO modes automatically:
 *   1. PHP mode  – When hosted on Hostinger with api.php (full features)
 *   2. Direct mode – Static server / local preview (calls APIs directly from browser)
 */

/* ════════════════════════════════════════════
   1. TRANSLATIONS
════════════════════════════════════════════ */
const I18N = {
  en: {
    badge:      "Free · Fast · No Limits",
    h1:         "YouTube to MP3 Converter & 4K Video Downloader",
    subtitle:   "Convert any YouTube video to MP3 (up to 320kbps) or download 4K HD videos — completely free, no registration required.",
    placeholder:"Paste YouTube URL here...",
    convert:    "Convert",
    loading:    "Fetching video info...",
    converting: "Converting — please wait...",
    preparing:  "Preparing your download...",
    done:       "Ready! Click a quality to download.",
    error_url:  "Please paste a valid YouTube URL.",
    error_fetch:"Couldn't load video. Check the URL and try again.",
    views:      "views",
    stage_fetch_info: "Fetching video info...",
    stage_request_link: "Requesting download link...",
    stage_processing: "Processing...",
    stage_starting: "Starting download...",
    stage_failed: "Something went wrong.",
    download_started: "Download started!",
    cancel: "Cancel",
    err_rate_limited: "Too many requests. Please wait a moment and try again.",
    err_video_unavailable: "This video is unavailable or private.",
    err_geo_restricted: "This video is not available in your region.",
    err_unsupported_url: "Please enter a valid YouTube URL.",
    err_provider_outage: "Our download service is temporarily unavailable. Try again shortly.",
    err_timeout: "The request took too long. Please try again.",
    err_unknown: "Something went wrong. If this keeps happening, try a different video.",
  },
  es: {
    badge:      "Gratis · Rápido · Sin Límites",
    h1:         "Convertidor de YouTube a MP3 y Descargador 4K",
    subtitle:   "Convierte cualquier video de YouTube a MP3 (hasta 320kbps) o descarga videos 4K HD gratis, sin registro.",
    placeholder:"Pega el enlace de YouTube aquí...",
    convert:    "Convertir",
    loading:    "Obteniendo info del video...",
    converting: "Convirtiendo — por favor espera...",
    preparing:  "Preparando tu descarga...",
    done:       "¡Listo! Elige la calidad para descargar.",
    error_url:  "Ingresa un enlace válido de YouTube.",
    error_fetch:"No se pudo cargar el video. Verifica el enlace.",
    views:      "vistas",
  },
  pt: {
    badge:      "Grátis · Rápido · Sem Limites",
    h1:         "Conversor YouTube para MP3 e Downloader 4K",
    subtitle:   "Converta qualquer vídeo do YouTube em MP3 (até 320kbps) ou baixe vídeos 4K HD. Grátis, sem cadastro.",
    placeholder:"Cole o link do YouTube aqui...",
    convert:    "Converter",
    loading:    "Buscando informações do vídeo...",
    converting: "Convertendo — aguarde...",
    preparing:  "Preparando o download...",
    done:       "Pronto! Escolha a qualidade para baixar.",
    error_url:  "Cole um link válido do YouTube.",
    error_fetch:"Não foi possível carregar o vídeo.",
    views:      "visualizações",
  },
  id: {
    badge:      "Gratis · Cepat · Tanpa Batas",
    h1:         "Konverter YouTube ke MP3 dan Unduh Video 4K",
    subtitle:   "Konversi video YouTube ke MP3 (hingga 320kbps) atau unduh video 4K HD secara gratis, tanpa registrasi.",
    placeholder:"Tempel URL YouTube di sini...",
    convert:    "Konversi",
    loading:    "Mengambil info video...",
    converting: "Mengonversi — harap tunggu...",
    preparing:  "Mempersiapkan unduhan...",
    done:       "Siap! Pilih kualitas untuk mengunduh.",
    error_url:  "Masukkan URL YouTube yang valid.",
    error_fetch:"Gagal memuat video. Periksa URL Anda.",
    views:      "penayangan",
  },
  de: {
    badge:      "Kostenlos · Schnell · Unbegrenzt",
    h1:         "YouTube zu MP3 Konverter & 4K Video Downloader",
    subtitle:   "Konvertiere YouTube-Videos zu MP3 (bis 320kbps) oder lade 4K-Videos herunter — kostenlos, ohne Registrierung.",
    placeholder:"YouTube-Link hier einfügen...",
    convert:    "Konvertieren",
    loading:    "Video-Infos werden geladen...",
    converting: "Konvertierung läuft...",
    preparing:  "Download wird vorbereitet...",
    done:       "Fertig! Qualität auswählen zum Herunterladen.",
    error_url:  "Gib einen gültigen YouTube-Link ein.",
    error_fetch:"Video konnte nicht geladen werden.",
    views:      "Aufrufe",
  },
  fr: {
    badge:      "Gratuit · Rapide · Sans Limites",
    h1:         "Convertisseur YouTube en MP3 et Téléchargeur 4K",
    subtitle:   "Convertissez n'importe quelle vidéo YouTube en MP3 (jusqu'à 320kbps) ou téléchargez en 4K. Gratuit, sans inscription.",
    placeholder:"Collez le lien YouTube ici...",
    convert:    "Convertir",
    loading:    "Chargement des informations...",
    converting: "Conversion en cours...",
    preparing:  "Préparation du téléchargement...",
    done:       "Prêt ! Choisissez la qualité pour télécharger.",
    error_url:  "Entrez un lien YouTube valide.",
    error_fetch:"Impossible de charger la vidéo.",
    views:      "vues",
  },
  it: {
    badge:      "Gratuito · Veloce · Senza Limiti",
    h1:         "Convertitore YouTube in MP3 e Downloader 4K",
    subtitle:   "Converti qualsiasi video YouTube in MP3 (fino a 320kbps) o scarica video 4K HD. Gratis, senza registrazione.",
    placeholder:"Incolla il link YouTube qui...",
    convert:    "Converti",
    loading:    "Recupero informazioni video...",
    converting: "Conversione in corso...",
    preparing:  "Preparazione del download...",
    done:       "Pronto! Scegli la qualità per scaricare.",
    error_url:  "Inserisci un link YouTube valido.",
    error_fetch:"Impossibile caricare il video.",
    views:      "visualizzazioni",
  },
  tr: {
    badge:      "Ücretsiz · Hızlı · Sınırsız",
    h1:         "YouTube'dan MP3'e Dönüştürücü ve 4K Video İndirici",
    subtitle:   "Herhangi bir YouTube videosunu MP3'e (320kbps'ye kadar) dönüştürün veya 4K video indirin. Ücretsiz, kayıt gerektirmez.",
    placeholder:"YouTube bağlantısını buraya yapıştırın...",
    convert:    "Dönüştür",
    loading:    "Video bilgileri alınıyor...",
    converting: "Dönüştürülüyor...",
    preparing:  "İndirme hazırlanıyor...",
    done:       "Hazır! Kalite seçin ve indirin.",
    error_url:  "Geçerli bir YouTube bağlantısı girin.",
    error_fetch:"Video yüklenemedi. URL'yi kontrol edin.",
    views:      "görüntüleme",
  },
  ar: {
    badge:      "مجاني · سريع · بلا حدود",
    h1:         "محول يوتيوب إلى MP3 وتنزيل فيديو 4K",
    subtitle:   "حوّل أي فيديو من يوتيوب إلى MP3 بجودة تصل إلى 320kbps أو حمّل فيديوهات 4K مجاناً بدون تسجيل.",
    placeholder:"الصق رابط يوتيوب هنا...",
    convert:    "تحويل",
    loading:    "جاري تحميل معلومات الفيديو...",
    converting: "جاري التحويل...",
    preparing:  "جاري تحضير التنزيل...",
    done:       "جاهز! اختر الجودة للتنزيل.",
    error_url:  "أدخل رابط يوتيوب صالح.",
    error_fetch:"تعذر تحميل الفيديو. تحقق من الرابط.",
    views:      "مشاهدة",
  },
};

/* ════════════════════════════════════════════
   2. STATE
════════════════════════════════════════════ */
let currentLang    = localStorage.getItem('lang') || detectBrowserLang();
let currentTheme   = localStorage.getItem('theme') || 'dark';
let currentVideoId = null;
let currentVideoTitle = '';
let currentTab     = 'mp3';
let phpAvailable   = null; // null = unknown, true/false after probe
let activeDownloadController = null;
let downloadProgressTimer = null;

function detectBrowserLang() {
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return I18N[nav] ? nav : 'en';
}

/* ════════════════════════════════════════════
   3. DOM REFERENCES
════════════════════════════════════════════ */
const $  = id => document.getElementById(id);
const $q = s  => document.querySelector(s);
const $qa = s => document.querySelectorAll(s);

const els = {
  html:             document.documentElement,
  form:             $('converterForm'),
  urlInput:         $('urlInput'),
  convertBtn:       $('convertBtn'),
  pasteBtn:         $('pasteBtn'),
  clearBtn:         $('clearBtn'),
  resultPanel:      $('resultPanel'),
  loadingState:     $('loadingState'),
  loadingProgress:  $('loadingProgress'),
  errorState:       $('errorState'),
  errorMsg:         $('errorMsg'),
  videoInfo:        $('videoInfo'),
  videoThumb:       $('videoThumb'),
  thumbDuration:    $('thumbDuration'),
  videoTitle:       $('videoTitle'),
  videoChannel:     $('videoChannel'),
  videoViews:       $('videoViews'),
  videoDuration:    $('videoDuration'),
  downloadProgress: $('downloadProgress'),
  progressFill:     $('progressFill'),
  progressText:     $('progressText'),
  themeToggle:      $('themeToggle'),
  themeIcon:        $('themeIcon'),
  langBtn:          $('langBtn'),
  langDropdown:     $('langDropdown'),
  currentLang:      $('currentLang'),
  toast:            $('toast'),
  toastMsg:         $('toastMsg'),
  mobileMenuBtn:    $('mobileMenuBtn'),
  mobileNav:        $('mobileNav'),
  year:             $('year'),
  retryBtn:         $('retryBtn'),
  cancelDownloadBtn:$('cancelDownloadBtn'),
  historyPanel:     $('historyPanel'),
  historyList:      $('historyList'),
  videoThumbLink:   $('videoThumbLink'),
};

/* ════════════════════════════════════════════
   4. INIT
════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Apply ?lang= URL param if present (used by language cards)
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  if (urlLang && I18N[urlLang]) currentLang = urlLang;

  const safe = fn => { try { fn(); } catch (e) { console.warn('init failed:', e); } };
  safe(() => applyTheme(currentTheme));
  safe(() => applyLanguage(currentLang));
  safe(() => initTabs());
  safe(() => initFAQ());
  safe(() => initMobileMenu());
  safe(() => initScrollAnimations());
  safe(() => initParticles());
  if (els.year) els.year.textContent = new Date().getFullYear();
  if (els.cancelDownloadBtn) els.cancelDownloadBtn.textContent = t('cancel');
  renderHistory();

  // Probe for PHP availability once on load
  probePhpBackend();
});

/* ════════════════════════════════════════════
   5. PHP PROBE – detect if running on PHP server
════════════════════════════════════════════ */
async function probePhpBackend() {
  try {
    const r = await fetch('api.php?action=ping', { method: 'GET', signal: AbortSignal.timeout(5000) });
    if (r.ok && r.headers.get('content-type')?.includes('json')) {
      phpAvailable = true;          // confirmed working
    } else if (r.status === 404 || r.status === 403) {
      phpAvailable = false;         // definitely no PHP backend
    }
    // 5xx (server busy/transient) → leave phpAvailable = null → still try PHP on download
  } catch {
    // timeout or network error → leave phpAvailable = null → still try PHP on download
  }
}

/* ════════════════════════════════════════════
   6. THEME TOGGLE
════════════════════════════════════════════ */
function applyTheme(theme) {
  els.html.setAttribute('data-theme', theme);
  if (els.themeIcon) els.themeIcon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
  if (els.themeToggle) els.themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  localStorage.setItem('theme', theme);
  currentTheme = theme;
}

els.themeToggle?.addEventListener('click', () => applyTheme(currentTheme === 'dark' ? 'light' : 'dark'));

/* ════════════════════════════════════════════
   7. LANGUAGE
════════════════════════════════════════════ */
function applyLanguage(lang) {
  if (!I18N[lang]) lang = 'en';
  const t = I18N[lang];
  currentLang = lang;
  localStorage.setItem('lang', lang);

  $qa('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (t[key]) el.textContent = t[key];
  });
  $qa('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (t[key]) el.placeholder = t[key];
  });
  $qa('.lang-option').forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
  if (els.currentLang) els.currentLang.textContent = lang.toUpperCase();
  if (els.cancelDownloadBtn) els.cancelDownloadBtn.textContent = t('cancel');
  document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

els.langBtn?.addEventListener('click', e => {
  e.stopPropagation();
  const open = els.langDropdown.classList.toggle('open');
  els.langBtn.setAttribute('aria-expanded', String(open));
});

$qa('.lang-option').forEach(btn => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.lang);
    els.langDropdown.classList.remove('open');
    els.langBtn.setAttribute('aria-expanded', 'false');
  });
});

document.addEventListener('click', () => {
  els.langDropdown?.classList.remove('open');
  els.langBtn?.setAttribute('aria-expanded', 'false');
});

/* ════════════════════════════════════════════
   8. MOBILE MENU
════════════════════════════════════════════ */
function initMobileMenu() {
  els.mobileMenuBtn?.addEventListener('click', () => {
    const open = els.mobileNav.classList.toggle('open');
    els.mobileMenuBtn.setAttribute('aria-expanded', String(open));
    els.mobileNav.setAttribute('aria-hidden', String(!open));
  });
  $qa('.mobile-nav-link').forEach(l => l.addEventListener('click', () => {
    els.mobileNav?.classList.remove('open');
    els.mobileMenuBtn?.setAttribute('aria-expanded', 'false');
  }));
}

/* ════════════════════════════════════════════
   9. FAQ ACCORDION
════════════════════════════════════════════ */
function initFAQ() {
  $qa('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      $qa('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
}

/* ════════════════════════════════════════════
   10. FORMAT TABS
════════════════════════════════════════════ */
function initTabs() {
  const switchTab = btn => {
    currentTab = (btn.dataset.tab || 'mp3').trim();
    $qa('.tab-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    $qa('.format-options').forEach(el => el.classList.add('hidden'));
    const panel = document.getElementById(`${currentTab}-options`);
    if (panel) panel.classList.remove('hidden');
  };
  $qa('.tab-btn').forEach(btn => {
    btn.setAttribute('type', 'button');
    btn.addEventListener('click', () => switchTab(btn));
  });

  // Extra safety: delegated click for dynamically updated DOM.
  document.addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    switchTab(btn);
  });
}

/* ════════════════════════════════════════════
   11. RETRY
════════════════════════════════════════════ */
els.retryBtn?.addEventListener('click', () => { showPanel(null); els.urlInput?.focus(); });

/* ════════════════════════════════════════════
   12. PASTE BUTTON
════════════════════════════════════════════ */
els.pasteBtn?.addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (els.urlInput) {
      els.urlInput.value = text;
      updateClearBtn();
      if (isValidYouTubeUrl(text)) els.form.dispatchEvent(new Event('submit'));
    }
  } catch { els.urlInput?.focus(); }
});

/* ════════════════════════════════════════════
   13. CLEAR BUTTON
════════════════════════════════════════════ */
els.clearBtn?.addEventListener('click', () => {
  if (els.urlInput) els.urlInput.value = '';
  updateClearBtn();
  showPanel(null);
});
els.urlInput?.addEventListener('input', updateClearBtn);

function updateClearBtn() {
  els.clearBtn?.classList.toggle('hidden', !els.urlInput?.value);
}

/* ════════════════════════════════════════════
   14. FORM SUBMIT
════════════════════════════════════════════ */
els.form?.addEventListener('submit', async e => {
  e.preventDefault();
  const url = (els.urlInput?.value || '').trim();
  if (!isValidYouTubeUrl(url)) { showError(t('error_url')); return; }
  const videoId = extractVideoId(url);
  if (!videoId) { showError(t('error_url')); return; }
  currentVideoId = videoId;
  await fetchVideoInfo(videoId);
});

function t(key) { return I18N[currentLang]?.[key] || I18N.en[key] || ''; }

/* ════════════════════════════════════════════
   15. URL VALIDATION & EXTRACTION
════════════════════════════════════════════ */
function isValidYouTubeUrl(url) {
  // Matches youtube.com/watch, youtu.be, /shorts/, /embed/ — with any extra params
  return /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/.test(url);
}

function extractVideoId(url) {
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /\/shorts\/([a-zA-Z0-9_-]{11})/,
    /\/embed\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

/* ════════════════════════════════════════════
   16. FETCH VIDEO INFO
   Priority: api.php → YouTube oEmbed (direct)
════════════════════════════════════════════ */
async function fetchVideoInfo(videoId) {
  showLoading();
  animateProgress(0, 60, 1200);

  try {
    let data = null;
    let backendErrorCode = null;

    // ── Try PHP backend first ──
    if (phpAvailable !== false) {
      try {
        const r = await fetch(`api.php?action=info&id=${encodeURIComponent(videoId)}`,
          { signal: AbortSignal.timeout(8000) });
        const d = await r.json();
        if (r.ok && d?.title && !d.error) {
          data = d;
          phpAvailable = true;
        } else {
          backendErrorCode = d?.code || null;
          phpAvailable = true;
        }
      } catch {
        phpAvailable = false;
      }
    }

    // Only use direct oEmbed fallback when backend is unavailable.
    if (!data && phpAvailable === false) data = await fetchInfoDirect(videoId);

    if (!data?.title) throw new Error(backendErrorCode || 'NO_VIDEO_DATA');

    animateProgress(60, 100, 400);
    setTimeout(() => { showVideoInfo(data); resetConvertBtn(); }, 450);

  } catch (err) {
    console.error('fetchVideoInfo:', err);
    const msg = mapErrorCodeToMessage(String(err?.message || '').toUpperCase());
    showError(msg || t('error_fetch'));
  }
}

async function fetchInfoDirect(videoId) {
  const ytUrl = `https://www.youtube.com/watch?v=${videoId}`;
  // YouTube oEmbed is CORS-enabled and free
  const res = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(ytUrl)}&format=json`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) throw new Error(`oEmbed ${res.status}`);
  const d = await res.json();

  // Pick best available thumbnail
  const thumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  return {
    id:       videoId,
    title:    d.title       || 'Unknown Title',
    channel:  d.author_name || 'Unknown Channel',
    thumbnail: thumb,
    views:    null,   // not available from oEmbed
    duration: null,   // not available from oEmbed
  };
}

/* ════════════════════════════════════════════
   17. DISPLAY VIDEO INFO
════════════════════════════════════════════ */
function showVideoInfo(data) {
  const thumb = data.thumbnail || `https://img.youtube.com/vi/${currentVideoId}/hqdefault.jpg`;
  els.videoThumb.src  = thumb;
  els.videoThumb.alt  = data.title || '';
  els.videoTitle.textContent   = data.title   || 'Unknown Title';
  currentVideoTitle = data.title || 'Unknown Title';
  els.videoChannel.textContent = data.channel || data.author_name || 'Unknown';
  if (els.videoThumbLink) {
    els.videoThumbLink.href = `https://www.youtube.com/watch?v=${currentVideoId}`;
  }

  const views = data.views ? (formatNumber(parseInt(data.views)) + ' ' + t('views')) : '–';
  els.videoViews.textContent = views;

  const dur = data.duration ? formatDuration(parseInt(data.duration)) : '–';
  els.videoDuration.textContent = dur;
  els.thumbDuration.textContent  = dur;

  showPanel('video');

  // Auto-scroll to result panel so user sees video + download options immediately
  setTimeout(() => {
    els.resultPanel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 80);
}

/* ════════════════════════════════════════════
   18. DOWNLOAD HANDLER
   Priority: api.php → cobalt.tools (direct) → yt-dlp proxy
════════════════════════════════════════════ */
$qa('.quality-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    if (!currentVideoId) return;
    await startDownload(currentVideoId, btn.dataset.format, btn.dataset.quality);
  });
});

async function startDownload(videoId, format, quality) {
  if (activeDownloadController) activeDownloadController.abort();
  activeDownloadController = new AbortController();
  setQualityButtonsDisabled(true);
  showDownloadProgress(20, t('stage_request_link'));

  try {
    showDownloadProgress(60, t('stage_processing'));
    startDownloadLoaderAnimation();
    const requestTimeoutMs = format === 'mp4' ? 180000 : 90000;
    const timeoutId = setTimeout(() => activeDownloadController?.abort('TIMEOUT'), requestTimeoutMs);
    const r = await fetch(
      `api.php?action=download&id=${encodeURIComponent(videoId)}&format=${encodeURIComponent(format)}&quality=${encodeURIComponent(quality)}`,
      { signal: activeDownloadController.signal }
    );
    clearTimeout(timeoutId);
    const d = await r.json();
    if (!r.ok) throw new Error(d?.code || 'UNKNOWN');
    if (!d?.url) throw new Error(d?.code || 'UNKNOWN');
    finalizeDownload(d.url, format, quality);
  } catch (err) {
    const code = String(err?.message || '').toUpperCase();
    if (code.includes('ABORT') || code === 'TIMEOUT') {
      showDownloadProgress(100, t('stage_failed'));
      showToast(code === 'TIMEOUT' ? t('err_timeout') : t('stage_failed'), 'error');
      hideDownloadProgress();
      resetDownloadState();
      return;
    }
    showDownloadProgress(100, t('stage_failed'));
    hideDownloadProgress();
    showToast(mapErrorCodeToMessage(code), 'error');
  } finally {
    stopDownloadLoaderAnimation();
    setQualityButtonsDisabled(false);
    activeDownloadController = null;
  }
}
function finalizeDownload(url, format, quality) {
  showDownloadProgress(100, t('stage_starting'));
  const ext = format === 'mp3' ? 'mp3' : 'mp4';
  triggerDownload(url, `rapidyt-${currentVideoId}.${ext}`);
  try {
    addToHistory({
      title: currentVideoTitle || `rapidyt-${currentVideoId}`,
      thumbnail: els.videoThumb?.src || '',
      format,
      quality,
      timestamp: Date.now(),
    });
  } catch (e) {
    console.warn('history save skipped:', e);
  }
  setTimeout(hideDownloadProgress, 3000);
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.target   = '_self';
  a.rel      = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast(t('download_started'), 'success');
}

/* ════════════════════════════════════════════
   19. UI STATE HELPERS
════════════════════════════════════════════ */
function showPanel(state) {
  if (!els.resultPanel) return;
  if (state === null) { els.resultPanel.classList.add('hidden'); return; }

  els.resultPanel.classList.remove('hidden');
  els.loadingState.classList.add('hidden');
  els.errorState.classList.add('hidden');
  els.videoInfo.classList.add('hidden');

  if (state === 'loading') els.loadingState.classList.remove('hidden');
  if (state === 'error')   els.errorState.classList.remove('hidden');
  if (state === 'video')   els.videoInfo.classList.remove('hidden');
}

function showLoading() {
  showPanel('loading');
  if (els.loadingProgress) els.loadingProgress.style.width = '0%';
  const loadingText = document.querySelector('.loading-text');
  if (loadingText) loadingText.textContent = t('stage_fetch_info');
  if (els.convertBtn) { els.convertBtn.classList.add('loading'); els.convertBtn.disabled = true; }
}

function showError(msg) {
  if (els.errorMsg) els.errorMsg.textContent = msg;
  showPanel('error');
  resetConvertBtn();
}

function resetConvertBtn() {
  if (els.convertBtn) { els.convertBtn.classList.remove('loading'); els.convertBtn.disabled = false; }
}

function animateProgress(from, to, duration) {
  if (!els.loadingProgress) return;
  const start = performance.now();
  const step = now => {
    const frac = Math.min((now - start) / duration, 1);
    els.loadingProgress.style.width = `${from + (to - from) * easeOut(frac)}%`;
    if (frac < 1) requestAnimationFrame(step);
    else if (to >= 100) resetConvertBtn();
  };
  requestAnimationFrame(step);
}

function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

function showDownloadProgress(pct, text) {
  els.downloadProgress?.classList.remove('hidden');
  if (els.progressFill) els.progressFill.style.width = `${pct}%`;
  if (els.progressText) els.progressText.textContent = text;
}

function hideDownloadProgress() {
  setTimeout(() => els.downloadProgress?.classList.add('hidden'), 1500);
}

function setQualityButtonsDisabled(disabled) {
  $qa('.quality-btn').forEach(btn => {
    btn.disabled = disabled;
    btn.style.opacity = disabled ? '0.7' : '';
    btn.style.pointerEvents = disabled ? 'none' : '';
  });
}

function startDownloadLoaderAnimation() {
  stopDownloadLoaderAnimation();
  let progress = 60;
  downloadProgressTimer = setInterval(() => {
    progress = Math.min(92, progress + 2);
    showDownloadProgress(progress, t('stage_processing'));
  }, 500);
}

function stopDownloadLoaderAnimation() {
  if (downloadProgressTimer) {
    clearInterval(downloadProgressTimer);
    downloadProgressTimer = null;
  }
}

function resetDownloadState() {
  if (els.progressFill) els.progressFill.style.width = '0%';
  if (els.progressText) els.progressText.textContent = t('stage_request_link');
}

function mapErrorCodeToMessage(code) {
  const map = {
    RATE_LIMITED: t('err_rate_limited'),
    VIDEO_UNAVAILABLE: t('err_video_unavailable'),
    GEO_RESTRICTED: t('err_geo_restricted'),
    UNSUPPORTED_URL: t('err_unsupported_url'),
    PROVIDER_OUTAGE: t('err_provider_outage'),
    TIMEOUT: t('err_timeout'),
  };
  return map[code] || t('err_unknown');
}

els.cancelDownloadBtn?.addEventListener('click', () => {
  activeDownloadController?.abort();
  stopDownloadLoaderAnimation();
  setQualityButtonsDisabled(false);
  hideDownloadProgress();
  resetDownloadState();
});

function loadHistory() {
  try {
    const raw = sessionStorage.getItem('recentDownloads');
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  try {
    sessionStorage.setItem('recentDownloads', JSON.stringify(list.slice(0, 8)));
  } catch (e) {
    console.warn('sessionStorage unavailable:', e);
  }
}

function addToHistory(item) {
  const list = loadHistory();
  list.unshift(item);
  saveHistory(list);
  renderHistory();
}

function renderHistory() {
  if (!els.historyPanel || !els.historyList) return;
  const list = loadHistory();
  if (!list.length) {
    els.historyPanel.classList.add('hidden');
    return;
  }
  els.historyList.innerHTML = list.map(entry => {
    const dt = new Date(entry.timestamp).toLocaleString();
    const thumb = entry.thumbnail ? `<img src="${entry.thumbnail}" alt="" style="width:64px;height:36px;object-fit:cover;border-radius:6px;">` : '';
    return `<div style="display:flex;gap:10px;align-items:center;margin:8px 0;">
      ${thumb}
      <div>
        <div style="font-size:13px;font-weight:600;">${entry.title}</div>
        <div style="font-size:12px;opacity:.8;">${entry.format.toUpperCase()} ${entry.quality} - ${dt}</div>
      </div>
    </div>`;
  }).join('');
  els.historyPanel.classList.remove('hidden');
}

/* ════════════════════════════════════════════
   20. TOAST
════════════════════════════════════════════ */
let toastTimer = null;

function showToast(msg, type = 'success') {
  if (!els.toast) return;
  els.toastMsg.textContent = msg;
  const icon = els.toast.querySelector('.toast-icon');
  if (icon) {
    if (type === 'error') {
      icon.className = 'fas fa-exclamation-circle toast-icon';
      icon.style.color = '#FF4444';
    } else if (type === 'info') {
      icon.className = 'fas fa-external-link-alt toast-icon';
      icon.style.color = '#4A9EFF';
    } else {
      icon.className = 'fas fa-check-circle toast-icon';
      icon.style.color = '#00C864';
    }
  }
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), type === 'info' ? 5000 : 3500);
}

/* ════════════════════════════════════════════
   21. FORMAT HELPERS
════════════════════════════════════════════ */
function formatNumber(n) {
  if (!n || isNaN(n)) return '–';
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toLocaleString();
}

function formatDuration(sec) {
  if (!sec || isNaN(sec)) return '–';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  return `${m}:${String(s).padStart(2,'0')}`;
}

/* ════════════════════════════════════════════
   22. PARTICLES BACKGROUND
════════════════════════════════════════════ */
function initParticles() {
  const canvas = $('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [], raf;

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }

  function mkParticle() {
    return { x: Math.random() * canvas.width, y: Math.random() * canvas.height,
             r: Math.random() * 1.5 + 0.3, vx: (Math.random() - 0.5) * 0.4,
             vy: (Math.random() - 0.5) * 0.4, a: Math.random() * 0.5 + 0.1,
             red: Math.random() > 0.65 };
  }

  function init() { resize(); particles = Array.from({ length: 80 }, mkParticle); }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.red ? `rgba(255,0,0,${p.a})` : `rgba(255,255,255,${p.a * 0.35})`;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    });
    raf = requestAnimationFrame(draw);
  }

  init(); draw();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf); else draw();
  });
}

/* ════════════════════════════════════════════
   23. SCROLL ANIMATIONS
════════════════════════════════════════════ */
function initScrollAnimations() {
  const targets = $qa('.step-card, .feature-card, .lang-card, .faq-item, .stat-block');
  if (!('IntersectionObserver' in window) || !targets.length) return;

  targets.forEach(el => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'none';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => obs.observe(el));
}
