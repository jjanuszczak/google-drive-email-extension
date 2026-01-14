# Setup Instructions

To use this extension, you must register it in the Google Cloud Console and configure your local environment.

## 1. Prerequisites
- **Python 3**: Required to run the build script.
- **Chrome Browser**: To run the extension.

## 2. Secrets Management (.env)
This project uses a build script to keep your `client_id` secret out of version control.
1. Create a file named `.env` in the root directory.
2. Add your Google Client ID to it:
   ```env
   GOOGLE_CLIENT_ID=your_id_here.apps.googleusercontent.com
   ```
3. Run the build script to generate the actual `manifest.json`:
   ```bash
   python3 build.py
   ```
   *Note: `.env` and `manifest.json` are listed in `.gitignore` and will never be committed to GitHub.*

## 3. Get your Extension ID
1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** (toggle in the top right).
3. Click **Load unpacked** and select this project folder.
4. Locate the extension and copy its **ID** (e.g., `abcdefg...`).

## 4. Google Cloud Console Configuration
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable the following APIs:
   - **Gmail API**
   - **Google Drive API**
4. **OAuth Consent Screen**:
   - Set user type to **External** (or Internal for Workspace).
   - Add your email and app name.
   - Add these scopes:
     - `https://www.googleapis.com/auth/gmail.compose`
     - `https://www.googleapis.com/auth/drive.readonly`
5. **Credentials**:
   - Click **Create Credentials** > **OAuth client ID**.
   - Select **Chrome extension**.
   - Paste the **Extension ID** from Step 3.
   - Copy the generated **Client ID**.

## 5. Finalize Installation
1. Update your `.env` file with the Client ID from the previous step.
2. Regenerate the manifest:
   ```bash
   python3 build.py
   ```
3. Go back to `chrome://extensions` and click the **Reload** icon on the extension card.

## 6. Usage
1. Open [Google Drive](https://drive.google.com).
2. **Select a file** (click it once).
3. Hold **Shift** and **Right-Click** the file.
4. Select **Compose with Attachment (Gmail)** from the native menu.
5. Authorize the extension on first use.
