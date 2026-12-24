// The chrome.* namespace with callbacks works in Chrome, Edge, Firefox and Safari
const browserAPI = chrome;

// Settings are never written here: the popup and content script supply defaults
// for anything missing, so updates and new devices can't overwrite saved values.
browserAPI.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    browserAPI.storage.local.set({ firstInstall: true });
  }
  // Older versions kept this flag in synced storage
  browserAPI.storage.sync.remove('firstInstall');
});

function updateIcon(enabled) {
  const suffix = enabled ? '' : '-off';
  const path = {
    16: `icons/icon16${suffix}.png`,
    48: `icons/icon48${suffix}.png`,
    128: `icons/icon128${suffix}.png`
  };
  (browserAPI.action || browserAPI.browserAction).setIcon({ path });
}

function syncIcon() {
  browserAPI.storage.sync.get({ enabled: false }, (result) => {
    if (browserAPI.runtime.lastError) return;
    updateIcon(result.enabled);
  });
}

browserAPI.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.enabled) {
    updateIcon(Boolean(changes.enabled.newValue));
  }
});

// Icon changes don't survive a browser restart. The listener wakes this script
// at startup, and the call below covers installs, updates and re-enabling.
browserAPI.runtime.onStartup.addListener(syncIcon);
syncIcon();
