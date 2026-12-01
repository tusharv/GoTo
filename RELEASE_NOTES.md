# GoTo Extension - Release Notes
## Version 1.0.4.2 - MV3 Service Worker Reliability

**Release Date:** December 2025

### What's New

- Omnibox handlers wait for config to finish loading after the service worker wakes from idle (Chrome MV3 compliant)
- Custom keywords load only from `chrome.storage.local` for faster cold start (no `tabs` permission required)
- Options page syncs legacy localStorage custom keywords into Chrome storage on load
- New tab avoids errors when Typed.js is not ready after tab visibility changes

### Impact

- Fixes intermittent `goto` failures when the service worker was inactive; no new permissions

---

## Version 1.0.4.1 - Documentation Update & Peerlist Keywords

**Release Date:** October 2025

### What's New

- Added Peerlist search keywords to README (peerlist, peer)
- Release notes updated and landing page mentions Peerlist
- Host permissions removed from manifest.json

### Impact

- Documentation-only update; no functional or permission changes

---

## Version 1.0.4 - Releases Page & Metadata Update

**Release Date:** October 2025

### What's New

- Releases page added
- Streamlined page and RELEASE_NOTES.md through @scripts/
- Added NPM support for npm.com/search
- Added Peerlist search support (peerlist, peer)

### Documentation & Metadata

- Landing page now links to Releases page
- RELEASE_NOTES.md streamlined through @scripts/generate-release-notes.js

### Impact

- Docs and metadata only; no breaking changes

---

## Version 1.0.3 - Version Bump & Contributors Update

**Release Date:** October 2025

### What's New

- **Notes: Lightweight Notes widget on the New Tab page**
  - Add, edit, complete, and delete notes
  - Draggable panel with snap-back and viewport clamping
  - Collapsible with persistent state; quick toggle via footer button
  - Local-only storage (no sync/server), supports up to 50 notes
  - Character counter with soft/limit thresholds
- Calendar Shortcut: Added cal keyword to open Google Calendar; supports searching via goto cal {query}

### Documentation & Metadata

- Version updated to 1.0.3 in src/manifest.json
- Updated package.json version to 1.0.3
- Contributors updates in README.md and synced .all-contributorsrc

### UI & UX

- Refined Options and New Tab layouts, spacing, and affordances
- Improved wallpaper refresh behavior and helpful console messages
- Better empty states and focus management in Notes

---

## Version 1.0.2 - Custom Keyword Support

### What's New

- Support for custom keyword

---

## Version 1.0.1 - Manifest V3 and UI Refresh

### What's New

- Support for Manifest 3
- New Layout
- Updated Option Page
- New Tab background configuration
- Fix dead links

---

## Version 0.3.0 - Structure and Visual Updates

### What's New

- Structure Updated
- Auto Suggest added
- Gradient images added
- Added Saavn, Gaana, Spotify

---

## Version 0.2.3 - Site Support

### What's New

- Added Producthunt and localhost

---

## Version 0.2.2 - Keyword Updates and Performance

### What's New

- Added urbandictionary, update flipkart
- Loading new image after 5 mins
- Default image optimized

---

## Version 0.2.1 - Content and UX Improvements

### What's New

- Added https://www.geeksforgeeks.org/ and Updated WebMakerApp to new url https://webmaker.app/app/
- Added visibility check for optimization
- Message and Time/Date are not selectable
- Message is not looping forever, Stops after 1 cycle
- Unsplash attribution update
- Updating category from Productivity to Search tool

---

## Version 0.2.0 - Renamed to GoTo; Visual Refresh

### What's New

- ramu is replaced with goto keyword
- icon and logo updated (Logo by https://www.onlinewebfonts.com/icon/ )
- Beautiful background images powered by Unsplash
- GoTo was previously Ramu and updated to 0.2.0 with better graphics and more site support

---
---

**Installation:** [Chrome Web Store](https://chrome.google.com/webstore/detail/goto/iabecofjidglogmhkccmgihafpoaccmd)

**Support:** For issues or feature requests, please visit our [GitHub repository](https://github.com/tusharv/GoTo)

**License:** GNU General Public License v3.0
