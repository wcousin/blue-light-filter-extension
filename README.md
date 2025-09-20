# Blue Light Filter - Cross-Browser Extension

A lightweight, cross-browser blue light filter extension that helps reduce eye strain during screen time. Works on Chrome, Firefox, Edge, and other Chromium-based browsers.

## Features

- **Cross-browser compatibility** - Works on Chrome, Firefox, Edge, Safari, and other browsers
- **Adjustable intensity** - Fine-tune the filter strength from 0-100%
- **Schedule support** - Automatically enable/disable based on time of day
- **Improved performance** - Optimized overlay rendering with better error handling
- **Accessibility** - Full keyboard navigation and screen reader support
- **Dark mode support** - Adapts to system theme preferences

## Installation

### Chrome / Edge / Chromium-based browsers
1. Download or clone this repository
2. Open Chrome/Edge and go to `chrome://extensions/` or `edge://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension should now appear in your browser toolbar

### Firefox
1. Download or clone this repository
2. Rename `manifest-v2.json` to `manifest.json` (backup the original first)
3. Open Firefox and go to `about:debugging`
4. Click "This Firefox" → "Load Temporary Add-on"
5. Select the `manifest.json` file from the extension folder

### Safari (macOS)
1. Enable Safari Developer menu: Safari → Preferences → Advanced → Show Develop menu
2. Develop → Allow Unsigned Extensions
3. Convert the extension using Safari's web extension converter or use as a user script

## Usage

1. **Enable/Disable**: Click the main toggle to turn the blue light filter on or off
2. **Adjust Intensity**: Use the slider to control how strong the filter effect is (0-100%)
3. **Schedule**: Enable automatic scheduling to turn the filter on/off at specific times
   - Set start time (when filter turns on)
   - Set end time (when filter turns off)
   - Supports overnight schedules (e.g., 8 PM to 6 AM)

## Technical Improvements

### Cross-Browser Compatibility
- Uses feature detection for `browser` vs `chrome` APIs
- Supports both Manifest V2 and V3
- Handles different browser action APIs (`action` vs `browserAction`)

### Bug Fixes
- **Improved overlay handling**: Better DOM insertion and cleanup
- **Enhanced error handling**: Graceful fallbacks for storage and DOM operations
- **Performance optimizations**: Debounced updates and efficient re-rendering
- **SPA compatibility**: Handles single-page application navigation
- **Frame support**: Works correctly in iframes and embedded content

### Accessibility
- Full keyboard navigation support
- ARIA labels and roles for screen readers
- High contrast mode compatibility
- Focus indicators for all interactive elements

### Security
- Content Security Policy compliant
- No external dependencies
- Minimal permissions required
- Safe DOM manipulation practices

## Development

### File Structure
```
├── manifest.json          # Manifest V3 (Chrome, Edge)
├── manifest-v2.json      # Manifest V2 (Firefox)
├── background.js         # Service worker / background script
├── content.js           # Content script for overlay
├── popup.html          # Extension popup interface
├── popup.js           # Popup functionality
├── styles.css        # Popup and UI styles
└── icons/           # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Building for Different Browsers

**Chrome/Edge (Manifest V3):**
- Use `manifest.json` as-is
- Service worker background script

**Firefox (Manifest V2):**
- Rename `manifest-v2.json` to `manifest.json`
- Uses persistent background script

### Testing
- Test on multiple browsers and versions
- Verify overlay works on various websites
- Check performance with heavy DOM manipulation
- Test accessibility with screen readers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Test across multiple browsers
4. Submit a pull request

## License

MIT License - feel free to use and modify as needed.

## Changelog

### v3.0
- Added cross-browser compatibility
- Implemented scheduling feature
- Improved accessibility
- Enhanced error handling
- Better performance optimization
- Dark mode support
- Manifest V2 and V3 support