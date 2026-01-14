# Developer Context: Drive to Gmail Attachment Extension

This file provides critical context for future AI agents or developers working on this codebase.

## 🎯 Project Purpose
A Chrome Extension that allows users to right-click a file in Google Drive and instantly create a Gmail draft with that file attached.

## 🏗 Architecture & Key Decisions

### 1. Secrets Management (Build-Time Injection)
- **Constraint:** Chrome Extension manifests are static and cannot read environment variables.
- **Solution:** We use a `manifest.template.json` file. The actual `manifest.json` is generated locally by `build.py` which pulls the `GOOGLE_CLIENT_ID` from a local-only `.env` file.
- **Rule:** Never edit `manifest.json` directly; edit the template. Never commit `.env` or `manifest.json`.

### 2. File Detection Strategy
- **Constraint:** Google Drive's UI is a complex Single Page App (SPA). Standard link capturing is unreliable.
- **Solution:** The extension uses `chrome.scripting.executeScript` to inject `findSelectedFileIdInDom()` into the active tab. It looks for `aria-selected="true"` elements and extracts IDs from `data-id` attributes or child links.

### 3. Gmail Deep-Linking
- **Challenge:** Gmail's internal routing is brittle. Using `?compose=ID` often causes a persistent "Loading..." hang or reloads the entire application.
- **Solution:** We currently use the native hash route: `https://mail.google.com/mail/u/0/#drafts/${messageId}`. 
- **Tab Re-use:** The extension searches for an existing Gmail tab using `chrome.tabs.query`. If found, it updates that tab to the draft URL instead of opening a new one.

### 4. Binary vs. Google Doc Handling
- **Binary Files:** Fetched via Drive API (`alt=media`), converted to Base64, and wrapped in a multipart MIME message for the Gmail API.
- **Google Docs/Sheets/Slides:** These cannot be "downloaded" as binary without an export step. Currently, the extension generates a shared link in the email body for these types.

## ⚠️ Known Constraints
- **The "Shift + Right-Click" Rule:** Google Drive overrides the standard browser context menu. For this extension's menu item to appear, users **must** hold `Shift` while right-clicking.
- **Permissions:** `host_permissions` must include `https://mail.google.com/*` to allow the extension to query and update existing Gmail tabs.

## 🛠 Useful Commands
- `python3 build.py`: Regenerates `manifest.json` from the template.
- `chrome://extensions` -> **Reload**: Must be done after every `background.js` change or manifest regeneration.

## 🚀 Potential Next Steps
- Implement "Export and Attach" for Google Docs (e.g., automatically convert a Doc to PDF before attaching).
- Explore using a Content Script to inject the menu item directly into Google Drive's custom context menu (complex DOM manipulation).
- Add support for multiple file selections.
