// The chrome.* namespace with callbacks works in Chrome, Edge, Firefox and Safari
const browserAPI = chrome;

const DEFAULTS = {
  enabled: false,
  brightness: 50,
  schedule: false,
  startTime: '20:00',
  endTime: '06:00'
};

let settings = { ...DEFAULTS };
let overlay = null;
let scheduleTimer = null;
let reattachTimer = null;

// Attach the overlay to <html>, so it can appear before <body> exists and
// survives pages that replace their <body>
function ensureOverlay() {
  const root = document.documentElement;
  if (!(root instanceof HTMLElement)) return; // e.g. standalone SVG or XML files

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'blue-light-filter-overlay';
    overlay.setAttribute('data-blue-light-filter', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = `
      display: block !important;
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      z-index: 2147483647 !important;
      pointer-events: none !important;
      transition: opacity 0.3s ease !important;
      mix-blend-mode: multiply !important;
      border: none !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
      background-clip: border-box !important;
    `;
  }

  if (overlay.parentNode !== root) {
    root.appendChild(overlay);
  }
}

function toMinutes(time, fallback) {
  const valid = /^\d{1,2}:\d{2}/.test(time) ? time : fallback;
  const [hours, minutes] = valid.split(':').map(Number);
  return hours * 60 + minutes;
}

// The start minute is included and the end minute is not
function isWithinSchedule() {
  const now = new Date();
  const current = now.getHours() * 60 + now.getMinutes();
  const start = toMinutes(settings.startTime, DEFAULTS.startTime);
  const end = toMinutes(settings.endTime, DEFAULTS.endTime);

  if (start === end) return true; // Same start and end means all day
  if (start > end) return current >= start || current < end; // Overnight
  return current >= start && current < end;
}

function updateOverlay() {
  const active = settings.enabled && (!settings.schedule || isWithinSchedule());

  if (!active) {
    if (overlay) {
      overlay.style.opacity = '0';
      overlay.style.visibility = 'hidden';
    }
    return;
  }

  ensureOverlay();
  if (!overlay) return;

  const intensity = Math.max(0, Math.min(100, settings.brightness)) / 100;
  const g = Math.round(200 - 50 * intensity); // 150-200 range
  const b = Math.round(100 - 80 * intensity); // 20-100 range

  overlay.style.backgroundColor = `rgba(255, ${g}, ${b}, ${intensity * 0.6})`;
  overlay.style.opacity = '1';
  overlay.style.visibility = 'visible';
}

// Update the filter now, then again at each minute boundary while a schedule
// is in use and the tab is visible
function refresh() {
  clearTimeout(scheduleTimer);
  updateOverlay();

  if (settings.enabled && settings.schedule && !document.hidden) {
    scheduleTimer = setTimeout(refresh, 60000 - (Date.now() % 60000) + 50);
  }
}

browserAPI.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;

  for (const key of Object.keys(changes)) {
    if (key in DEFAULTS) {
      settings[key] = changes[key].newValue ?? DEFAULTS[key];
    }
  }
  refresh();
});

browserAPI.storage.sync.get(DEFAULTS, (result) => {
  if (browserAPI.runtime.lastError) {
    console.warn('Blue Light Filter: Storage error', browserAPI.runtime.lastError);
    return;
  }
  settings = { ...DEFAULTS, ...result };
  refresh();
});

// Catch up after the tab was hidden or restored with the Back button
document.addEventListener('visibilitychange', refresh);
window.addEventListener('pageshow', refresh);

// Put the overlay back if the page removes it. The delay avoids a tight loop
// with pages that remove unknown elements.
const observer = new MutationObserver(() => {
  if (!overlay || overlay.parentNode === document.documentElement) return;
  clearTimeout(reattachTimer);
  reattachTimer = setTimeout(() => {
    watchRoot();
    updateOverlay();
  }, 100);
});

function watchRoot() {
  observer.disconnect();
  observer.observe(document, { childList: true });
  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true });
  }
}
watchRoot();
