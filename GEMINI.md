# Developer Context: Drive to Gmail Attachment Extension

## 🎯 Project Purpose
A Chrome Extension that allows users to right-click a file in Google Drive and instantly create a Gmail draft with that file attached.

## 🏗 Architecture & Key Decisions (Popup Approach)

### 1. The "Clean Popup" Strategy
- **Mechanism:** The extension opens a dedicated Chrome popup window (`type: "popup"`) for the Gmail draft. 
- **Flagging:** A custom `ext=1` query parameter is added to the Gmail URL.
- **UI Isolation:** `content_script.js` detects this flag and injects aggressive CSS to hide all Gmail "shell" elements (sidebar, header, search), forcing the compose window to occupy 100% of the popup area.

### 2. Auto-Close Logic
- **Detection:** `content_script.js` uses a `MutationObserver` and periodic polling to watch for the "Message sent" snackbar or the disappearance of the compose dialog.
- **Action:** Triggers `window.close()` once the message is successfully sent or discarded.

### 3. Deep-Linking & Fallbacks
- **Primary Route:** `https://mail.google.com/mail/u/0/?ext=1#inbox?compose=${messageId}`.
- **Auto-Clicker:** If Gmail loads the inbox list instead of the compose overlay, the content script automatically finds the row with the matching legacy message ID and clicks it.

### 4. Secrets Management
- Same as master: Use `manifest.template.json` + `.env` + `build.py`.

## 🛠 Useful Commands
- `python3 build.py`: Regenerates `manifest.json`.
- `git checkout alternative-approach`: The branch containing this popup-based UI.

## 🚀 Potential Next Steps
- Implement "Export and Attach" for Google Docs.
- Add support for multiple file selections.