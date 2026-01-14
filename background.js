// background.js

const MENU_ID = "drive-to-gmail-attachment";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "Compose with Attachment (Gmail)",
      contexts: ["all"],
      documentUrlPatterns: ["https://drive.google.com/*", "https://docs.google.com/*"]
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID) return;
  try {
    showNotification("Processing", "Creating Gmail draft...");
    let fileId = extractFileId(info.linkUrl);
    if (!fileId && tab.id) {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: findSelectedFileIdInDom,
      });
      fileId = results?.[0]?.result;
    }
    if (fileId) {
      await createGmailDraft(fileId);
    } else {
      showNotification("Error", "No file identified.");
    }
  } catch (err) {
    showNotification("Error", err.message);
  }
});

function findSelectedFileIdInDom() {
  const getFileIdFromUrl = (url) => {
    if (!url) return null;
    const r1 = new RegExp("/d/([a-zA-Z0-9_-]+)");
    const r2 = new RegExp("id=([a-zA-Z0-9_-]+)");
    const m = url.match(r1) || url.match(r2);
    return m ? m[1] : null;
  };
  const selected = document.querySelectorAll('[aria-selected="true"]');
  for (const el of selected) {
    const id = el.getAttribute("data-id") || el.dataset.id;
    if (id && id.length > 5) return id;
    const link = el.querySelector('a[href*="/d/"], a[href*="id="]');
    if (link) {
      const lid = getFileIdFromUrl(link.href);
      if (lid) return lid;
    }
  }
  return getFileIdFromUrl(window.location.href);
}

function extractFileId(url) {
  if (!url) return null;
  const r1 = new RegExp("/d/([a-zA-Z0-9_-]+)");
  const r2 = new RegExp("id=([a-zA-Z0-9_-]+)");
  const m = url.match(r1) || url.match(r2);
  return m ? m[1] : null;
}

async function openGmailDraft(draftData) {
  const messageId = draftData.message.id;
  // Move ext=1 to the query string (before the hash) for better detection.
  // Use #inbox?compose=ID which is Gmail's most standard way to trigger an overlay.
  const composeUrl = `https://mail.google.com/mail/u/0/?ext=1#inbox?compose=${messageId}`;
  
  console.log("Creating popup window for URL:", composeUrl);
  
  chrome.windows.create({
    url: composeUrl,
    type: "popup",
    width: 900,
    height: 800,
    focused: true
  }, (window) => {
    if (chrome.runtime.lastError) {
      console.error("Popup creation failed:", chrome.runtime.lastError.message);
    }
  });
}

async function createGmailDraft(fileId) {
  const token = await getAuthToken();
  const metaResp = await fetch("https://www.googleapis.com/drive/v3/files/" + fileId + "?fields=name,mimeType", {
    headers: { "Authorization": "Bearer " + token }
  });
  const fileMeta = await metaResp.json();
  const fileName = fileMeta.name;

  if (fileMeta.mimeType.startsWith("application/vnd.google-apps.")) {
    return createDraftWithLink(fileId, fileName, token);
  }

  const contentResp = await fetch("https://www.googleapis.com/drive/v3/files/" + fileId + "?alt=media", {
    headers: { "Authorization": "Bearer " + token }
  });
  const blob = await contentResp.blob();
  const base64Content = await blobToBase64(blob);

  const boundary = "boundary_multi_part";
  const parts = [
    "Subject: Attached: " + fileName,
    "MIME-Version: 1.0",
    "Content-Type: multipart/mixed; boundary=\"" + boundary + "\"",
    "",
    "--" + boundary,
    "Content-Type: text/plain; charset=\"UTF-8\"",
    "",
    "I've attached the file: " + fileName,
    "",
    "--" + boundary,
    "Content-Type: " + fileMeta.mimeType + "; name=\"" + fileName + "\"",
    "Content-Disposition: attachment; filename=\"" + fileName + "\"",
    "Content-Transfer-Encoding: base64",
    "",
    base64Content,
    "--" + boundary + "--"
  ];
  const mimeMessage = parts.join("\r\n");

  const encodedMessage = btoa(unescape(encodeURIComponent(mimeMessage)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const draftResponse = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/drafts", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message: { raw: encodedMessage } })
  });

  const draftData = await draftResponse.json();
  if (draftData.id) {
    showNotification("Success", "Draft created!");
    openGmailDraft(draftData); // Use full data to get message.id
  } else {
    throw new Error(draftData.error?.message || "Failed to create draft");
  }
}

async function createDraftWithLink(fileId, fileName, token) {
  const parts = [
    "Subject: Shared: " + fileName,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=\"UTF-8\"",
    "",
    "I've shared a Google Doc with you: " + fileName + "\n\nView it here: https://docs.google.com/open?id=" + fileId
  ];
  const rawMessage = parts.join("\r\n");

  const encodedMessage = btoa(unescape(encodeURIComponent(rawMessage)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const draftResponse = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/drafts", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message: { raw: encodedMessage } })
  });
  const draftData = await draftResponse.json();
  if (draftData.id) {
    openGmailDraft(draftData);
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function getAuthToken() {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
      else resolve(token);
    });
  });
}

function showNotification(title, message) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: title,
    message: message
  });
}