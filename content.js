// Cross-browser compatibility
const browserAPI = (function() {
  if (typeof browser !== 'undefined') {
    return browser; // Firefox
  }
  return chrome; // Chrome, Edge
})();

let overlay;
let settings = { 
  enabled: false, 
  brightness: 50,
  schedule: false,
  startTime: '20:00',
  endTime: '06:00',
  firstInstall: false
};
let isInitialized = false;
let scheduleTimer = null;
let lastScheduleState = null;

// Improved overlay creation with better error handling
function createOverlay() {
  if (overlay || !document.documentElement) return;

  try {
    overlay = document.createElement('div');
    overlay.id = 'blue-light-filter-overlay';
    overlay.setAttribute('data-blue-light-filter', 'true');
    
    // Enhanced CSS with better browser compatibility
    overlay.style.cssText = `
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
    
    updateOverlay();
    
    // Append to document element for better compatibility
    const target = document.body || document.documentElement;
    if (target) {
      target.appendChild(overlay);
    }
  } catch (error) {
    console.warn('Blue Light Filter: Could not create overlay', error);
  }
}

// Improved overlay update with better color calculation
function updateOverlay() {
  if (!overlay) return;

  try {
    const { enabled, brightness } = settings;
    
    // Check if filter should be active based on schedule
    const shouldBeActive = enabled && (!settings.schedule || isWithinSchedule());
    
    if (!shouldBeActive) {
      overlay.style.opacity = '0';
      overlay.style.visibility = 'hidden';
      return;
    }
    
    // Improved color calculation for better blue light filtering
    const intensity = Math.max(0, Math.min(100, brightness)) / 100;
    
    // Warmer color palette that effectively reduces blue light
    const r = 255;
    const g = Math.round(200 - (50 * intensity)); // 150-200 range
    const b = Math.round(100 - (80 * intensity)); // 20-100 range
    
    overlay.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${intensity * 0.6})`;
    overlay.style.opacity = '1';
    overlay.style.visibility = 'visible';
  } catch (error) {
    console.warn('Blue Light Filter: Could not update overlay', error);
  }
}

// Schedule functionality
function isWithinSchedule() {
  if (!settings.schedule) return true;
  
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const [startHour, startMin] = settings.startTime.split(':').map(Number);
  const [endHour, endMin] = settings.endTime.split(':').map(Number);
  
  const startTime = startHour * 60 + startMin;
  const endTime = endHour * 60 + endMin;
  
  // Handle overnight schedules (e.g., 20:00 to 06:00)
  if (startTime > endTime) {
    return currentTime >= startTime || currentTime <= endTime;
  }
  
  return currentTime >= startTime && currentTime <= endTime;
}

// Real-time schedule monitoring
function checkScheduleStatus() {
  if (!settings.schedule || !settings.enabled) return;
  
  try {
    const currentScheduleState = isWithinSchedule();
    
    // Only update if the schedule state has changed
    if (lastScheduleState !== null && lastScheduleState !== currentScheduleState) {
      updateOverlay();
    }
    
    lastScheduleState = currentScheduleState;
  } catch (error) {
    console.warn('Blue Light Filter: Schedule check failed', error);
  }
}

// Start the schedule monitoring timer
function startScheduleTimer() {
  // Clear any existing timer
  stopScheduleTimer();
  
  if (settings.schedule && settings.enabled) {
    // Set initial state
    lastScheduleState = isWithinSchedule();
    
    // Check every minute (60000ms)
    scheduleTimer = setInterval(checkScheduleStatus, 60000);
    
    // Also check at the next minute boundary for more precise timing
    const now = new Date();
    const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    
    setTimeout(() => {
      checkScheduleStatus();
      // Restart timer to align with minute boundaries
      if (scheduleTimer) {
        clearInterval(scheduleTimer);
        scheduleTimer = setInterval(checkScheduleStatus, 60000);
      }
    }, msUntilNextMinute);
  }
}

// Stop the schedule monitoring timer
function stopScheduleTimer() {
  if (scheduleTimer) {
    clearInterval(scheduleTimer);
    scheduleTimer = null;
  }
  lastScheduleState = null;
}

// Improved initialization with better error handling
function initializeFilter() {
  if (isInitialized) return;
  
  try {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initializeFilter);
      return;
    }
    
    // Create overlay when document is ready
    if (document.documentElement) {
      createOverlay();
      isInitialized = true;
    } else {
      // Fallback for edge cases
      setTimeout(initializeFilter, 100);
    }
  } catch (error) {
    console.warn('Blue Light Filter: Initialization failed', error);
  }
}

// Remove existing overlay (cleanup)
function removeOverlay() {
  if (overlay && overlay.parentNode) {
    overlay.parentNode.removeChild(overlay);
    overlay = null;
  }
}

// Handle page navigation and dynamic content
function handlePageChange() {
  if (overlay && !document.contains(overlay)) {
    overlay = null;
    createOverlay();
  }
}

// Show first-time installation alert
function showFirstInstallAlert() {
  if (!settings.firstInstall) return;
  
  try {
    // Create a styled alert overlay
    const alertOverlay = document.createElement('div');
    alertOverlay.id = 'blue-light-filter-install-alert';
    alertOverlay.style.cssText = `
      position: fixed !important;
      top: 20px !important;
      right: 20px !important;
      width: 320px !important;
      max-width: calc(100vw - 40px) !important;
      background: #2c3e50 !important;
      color: white !important;
      padding: 16px !important;
      border-radius: 8px !important;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3) !important;
      z-index: 2147483647 !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      font-size: 14px !important;
      line-height: 1.4 !important;
      border: none !important;
      margin: 0 !important;
      animation: slideInRight 0.3s ease-out !important;
    `;
    
    alertOverlay.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <div style="flex-shrink: 0; width: 24px; height: 24px; background: #3498db; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px;">!</div>
        <div style="flex: 1;">
          <div style="font-weight: 600; margin-bottom: 8px; color: #ecf0f1;">Blue Light Filter Installed</div>
          <div style="margin-bottom: 12px; color: #bdc3c7;">Please refresh this page to activate the blue light filter on existing tabs.</div>
          <div style="display: flex; gap: 8px;">
            <button id="refresh-page-btn" style="background: #3498db; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 500;">Refresh Page</button>
            <button id="dismiss-alert-btn" style="background: transparent; color: #bdc3c7; border: 1px solid #4a5f7a; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">Dismiss</button>
          </div>
        </div>
      </div>
    `;
    
    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(alertOverlay);
    
    // Handle button clicks
    const refreshBtn = alertOverlay.querySelector('#refresh-page-btn');
    const dismissBtn = alertOverlay.querySelector('#dismiss-alert-btn');
    
    refreshBtn.addEventListener('click', () => {
      // Mark as no longer first install
      browserAPI.storage.sync.set({ firstInstall: false });
      window.location.reload();
    });
    
    dismissBtn.addEventListener('click', () => {
      // Mark as no longer first install and remove alert
      browserAPI.storage.sync.set({ firstInstall: false });
      alertOverlay.remove();
      style.remove();
    });
    
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
      if (document.contains(alertOverlay)) {
        browserAPI.storage.sync.set({ firstInstall: false });
        alertOverlay.style.animation = 'slideInRight 0.3s ease-out reverse';
        setTimeout(() => {
          if (document.contains(alertOverlay)) {
            alertOverlay.remove();
            style.remove();
          }
        }, 300);
      }
    }, 10000);
    
  } catch (error) {
    console.warn('Blue Light Filter: Could not show install alert', error);
    // Still mark as no longer first install
    browserAPI.storage.sync.set({ firstInstall: false });
  }
}

// Load settings and initialize
function loadSettings() {
  try {
    browserAPI.storage.sync.get(['enabled', 'brightness', 'schedule', 'startTime', 'endTime', 'firstInstall'], (result) => {
      if (browserAPI.runtime.lastError) {
        console.warn('Blue Light Filter: Storage error', browserAPI.runtime.lastError);
        return;
      }
      
      settings = { ...settings, ...result };
      initializeFilter();
      
      // Start schedule monitoring
      startScheduleTimer();
      
      // Show first install alert if needed
      if (settings.firstInstall && document.body) {
        setTimeout(showFirstInstallAlert, 1000); // Delay to ensure page is loaded
      }
    });
  } catch (error) {
    console.warn('Blue Light Filter: Could not load settings', error);
    initializeFilter(); // Initialize with defaults
  }
}

// Listen for storage changes
try {
  browserAPI.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync') {
      let shouldUpdate = false;
      let scheduleSettingsChanged = false;
      
      for (let key in changes) {
        if (settings.hasOwnProperty(key)) {
          settings[key] = changes[key].newValue;
          shouldUpdate = true;
          
          // Check if schedule-related settings changed
          if (key === 'schedule' || key === 'enabled' || key === 'startTime' || key === 'endTime') {
            scheduleSettingsChanged = true;
          }
        }
      }
      
      if (shouldUpdate) {
        updateOverlay();
        
        // Restart schedule timer if schedule settings changed
        if (scheduleSettingsChanged) {
          startScheduleTimer();
        }
      }
    }
  });
} catch (error) {
  console.warn('Blue Light Filter: Could not set up storage listener', error);
}

window.addEventListener('focus', handlePageChange);

// Handle navigation in SPAs
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(handlePageChange, 100);
  }
}).observe(document, { subtree: true, childList: true });

// Initialize
loadSettings();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  removeOverlay();
  stopScheduleTimer();
});

// Additional cleanup for page visibility changes
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // Page is hidden, stop timer to save resources
    stopScheduleTimer();
  } else {
    // Page is visible again, restart timer if needed
    if (settings.schedule && settings.enabled) {
      startScheduleTimer();
    }
    handlePageChange();
  }
});