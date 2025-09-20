// Cross-browser compatibility
const browserAPI = (function() {
  if (typeof browser !== 'undefined') {
    return browser; // Firefox
  }
  return chrome; // Chrome, Edge
})();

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
    notice.innerHTML = `
      <div style="font-weight: 600; margin-bottom: 6px;">📝 First Time Setup</div>
      <div>Please refresh any open tabs to activate the blue light filter on existing pages.</div>
    `;
    
    const container = document.querySelector('.container main');
    if (container) {
      container.insertBefore(notice, container.firstChild);
    }
  }

  // Load current settings
  safeStorageGet(['enabled', 'brightness', 'schedule', 'startTime', 'endTime', 'firstInstall'], (result) => {
    const settings = {
      enabled: result.enabled || false,
      brightness: result.brightness || 50,
      schedule: result.schedule || false,
      startTime: result.startTime || '20:00',
      endTime: result.endTime || '06:00',
      firstInstall: result.firstInstall || false
    };

    // Show first install notice if needed
    if (settings.firstInstall) {
      showFirstInstallNotice();
    }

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

  // Schedule toggle
  if (scheduleToggle) {
    scheduleToggle.addEventListener('change', () => {
      const enabled = scheduleToggle.checked;
      safeStorageSet({ schedule: enabled });
      scheduleSettings.style.display = enabled ? 'block' : 'none';
    });
  }

  // Time inputs
  if (startTime) {
    startTime.addEventListener('change', () => {
      safeStorageSet({ startTime: startTime.value });
    });
  }

  if (endTime) {
    endTime.addEventListener('change', () => {
      safeStorageSet({ endTime: endTime.value });
    });
  }

  // Review button functionality
  const reviewButton = document.getElementById('review-button');
  if (reviewButton) {
    reviewButton.addEventListener('click', () => {
      // Open Chrome Web Store review page
      const reviewUrl = 'https://chromewebstore.google.com/detail/blue-light-filter-blocker/aooknomoecjcbgegkfchifikmlcogfda/reviews?authuser=1';
      
      try {
        if (browserAPI.tabs) {
          browserAPI.tabs.create({ url: reviewUrl });
        } else {
          // Fallback for browsers that don't support tabs API in popup
          window.open(reviewUrl, '_blank');
        }
      } catch (error) {
        // Final fallback
        window.open(reviewUrl, '_blank');
      }
    });
  }

  // Keyboard navigation support
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      if (event.target === toggle) {
        event.preventDefault();
        toggle.checked = !toggle.checked;
        toggle.dispatchEvent(new Event('change'));
      } else if (event.target === reviewButton) {
        event.preventDefault();
        reviewButton.click();
      }
    }
  });
});
