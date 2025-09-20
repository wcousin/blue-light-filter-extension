// Cross-browser compatibility
const browserAPI = (function() {
  if (typeof browser !== 'undefined') {
    return browser; // Firefox
  }
  return chrome; // Chrome, Edge
})();

// Initialize extension settings
browserAPI.runtime.onInstalled.addListener((details) => {
  const defaultSettings = { 
    enabled: false, 
    brightness: 50,
    schedule: false,
    startTime: '20:00',
    endTime: '06:00',
    firstInstall: details.reason === 'install'
  };
  
  browserAPI.storage.sync.set(defaultSettings);
});

// Handle extension icon updates
function updateIcon(enabled) {
  const iconPath = enabled ? {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png", 
    "128": "icons/icon128.png"
  } : {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  };
  
  if (browserAPI.action) {
    browserAPI.action.setIcon({ path: iconPath });
  } else if (browserAPI.browserAction) {
    browserAPI.browserAction.setIcon({ path: iconPath });
  }
}

// Listen for storage changes to update icon
browserAPI.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    updateIcon(changes.enabled.newValue);
  }
});
