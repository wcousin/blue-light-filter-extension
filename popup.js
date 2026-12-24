// The chrome.* namespace with callbacks works in Chrome, Edge, Firefox and Safari
const browserAPI = chrome;

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Enhanced error handling for storage operations
function safeStorageGet(keys, callback) {
  try {
    browserAPI.storage.sync.get(keys, (result) => {
      if (browserAPI.runtime.lastError) {
        console.warn('Storage get error:', browserAPI.runtime.lastError);
        callback({});
        return;
      }
      callback(result);
    });
  } catch (error) {
    console.warn('Storage access failed:', error);
    callback({});
  }
}

function safeStorageSet(data, callback) {
  try {
    browserAPI.storage.sync.set(data, () => {
      if (browserAPI.runtime.lastError) {
        console.warn('Storage set error:', browserAPI.runtime.lastError);
      }
      if (callback) callback();
    });
  } catch (error) {
    console.warn('Storage write failed:', error);
    if (callback) callback();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Translate the popup. The English text in popup.html is the fallback.
  document.documentElement.lang = browserAPI.i18n.getUILanguage();
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = browserAPI.i18n.getMessage(element.dataset.i18n) || element.textContent;
  });

  const toggle = document.getElementById('toggle');
  const brightnessSlider = document.getElementById('brightness');
  const brightnessValue = document.getElementById('brightness-value');
  const scheduleToggle = document.getElementById('schedule-toggle');
  const scheduleSettings = document.getElementById('schedule-settings');
  const startTime = document.getElementById('start-time');
  const endTime = document.getElementById('end-time');

  // Check for first install and show notice
  function showFirstInstallNotice() {
    const notice = document.createElement('div');
    notice.id = 'first-install-notice';
    notice.style.cssText = `
      background: #e8f4fd;
      border: 1px solid #bee5eb;
      border-radius: 6px;
      padding: 12px;
      margin-bottom: 16px;
      font-size: 13px;
      color: #0c5460;
      line-height: 1.4;
    `;
    const heading = document.createElement('div');
    heading.style.cssText = 'font-weight: 600; margin-bottom: 6px;';
    heading.textContent = '📝 ' + browserAPI.i18n.getMessage('setupTitle');
    const text = document.createElement('div');
    text.textContent = browserAPI.i18n.getMessage('setupText');
    notice.append(heading, text);
    
    const container = document.querySelector('.container main');
    if (container) {
      container.insertBefore(notice, container.firstChild);
    }
  }

  // Show the setup notice once, the first time the popup is opened
  browserAPI.storage.local.get({ firstInstall: false }, (result) => {
    if (browserAPI.runtime.lastError || !result.firstInstall) return;
    showFirstInstallNotice();
    browserAPI.storage.local.set({ firstInstall: false });
  });

  // Load current settings
  safeStorageGet(['enabled', 'brightness', 'schedule', 'startTime', 'endTime'], (result) => {
    const settings = {
      enabled: result.enabled || false,
      brightness: result.brightness ?? 50,
      schedule: result.schedule || false,
      startTime: result.startTime || '20:00',
      endTime: result.endTime || '06:00'
    };

    // Update UI elements
    toggle.checked = settings.enabled;
    brightnessSlider.value = settings.brightness;
    if (brightnessValue) {
      brightnessValue.textContent = settings.brightness + '%';
    }
    
    if (scheduleToggle) {
      scheduleToggle.checked = settings.schedule;
      scheduleSettings.style.display = settings.schedule ? 'block' : 'none';
    }
    
    if (startTime) startTime.value = settings.startTime;
    if (endTime) endTime.value = settings.endTime;
  });

  // Main toggle event
  toggle.addEventListener('change', () => {
    safeStorageSet({ enabled: toggle.checked });
  });

  // Brightness slider with debouncing and visual feedback
  const debouncedBrightnessUpdate = debounce((value) => {
    safeStorageSet({ brightness: parseInt(value) });
  }, 200);

  brightnessSlider.addEventListener('input', (event) => {
    const value = event.target.value;
    if (brightnessValue) {
      brightnessValue.textContent = value + '%';
    }
    debouncedBrightnessUpdate(value);
  });

  // Save right away on release, in case the popup closes before the debounce
  brightnessSlider.addEventListener('change', () => {
    safeStorageSet({ brightness: parseInt(brightnessSlider.value) });
  });

  // Schedule toggle
  if (scheduleToggle) {
    scheduleToggle.addEventListener('change', () => {
      const enabled = scheduleToggle.checked;
      safeStorageSet({ schedule: enabled });
      scheduleSettings.style.display = enabled ? 'block' : 'none';
    });
  }

  // Time inputs. A cleared field goes back to the saved time.
  function saveTime(input, key, fallback) {
    if (input.value) {
      safeStorageSet({ [key]: input.value });
      return;
    }
    safeStorageGet([key], (result) => {
      input.value = result[key] || fallback;
    });
  }

  if (startTime) {
    startTime.addEventListener('change', () => {
      saveTime(startTime, 'startTime', '20:00');
    });
  }

  if (endTime) {
    endTime.addEventListener('change', () => {
      saveTime(endTime, 'endTime', '06:00');
    });
  }

  // Keyboard navigation support
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      if (event.target === toggle) {
        event.preventDefault();
        toggle.checked = !toggle.checked;
        toggle.dispatchEvent(new Event('change'));
      }
    }
  });
});
