# Setup Instructions

To make this extension work, you need to register it in the Google Cloud Console and set up your local secrets.

## 1. Secrets Management
This project uses a build script to keep your `client_id` secret.
1. Create a file named `.env` in the root directory (if not already present).
2. Add your Google Client ID to it:
   ```
   GOOGLE_CLIENT_ID=your_id_here.apps.googleusercontent.com
   ```
3. Run the build script to generate the `manifest.json`:
   ```bash
   python3 build.py
   ```
   *Note: `manifest.json` is ignored by Git and should never be committed.*

## 2. Get your Extension ID
1. Open Chrome and go to `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this project folder.
4. Copy the **ID** generated for the extension.

## 3. Create a Google Cloud Project
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable **Gmail API** and **Google Drive API**.

## 4. Configure OAuth Consent Screen
1. Go to **APIs & Services > OAuth consent screen**.
2. Select **External**.
3. Add the following scopes:
   - `https://www.googleapis.com/auth/gmail.compose`
   - `https://www.googleapis.com/auth/drive.readonly`

## 5. Create OAuth2 Client ID
1. Go to **APIs & Services > Credentials**.
2. Click **Create Credentials > OAuth client ID**.
3. Select **Chrome extension**.
4. Enter the **Extension ID** from Step 2.
5. Update your `.env` file with this new Client ID and run `python3 build.py` again.

## 6. Usage
- Refresh the extension in `chrome://extensions`.
- Go to Google Drive.
- Hold **Shift** and **Right-Click** on a file link.
- Select **Compose with Attachment (Gmail)**.