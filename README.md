# Lava AI Mobile 2.0

Capacitor Android chat app with API URL/key/model settings, multi-chat history, and file attachments.

## Attachments
- Images: sent as OpenAI-compatible `image_url` content; requires a vision-capable model.
- Video: file name/size context only; current chat-completions endpoint does not analyze video itself.
- ZIP: reads a limited set of text/code files safely in-browser (up to 40 entries, snippets capped).
- Text/code: embeds file content into the user message.
- PDF/DOCX: currently sends a notice only; add a document parser/backend for actual text extraction.
- Up to 8 files per message, each max 20 MB.

## Install dependencies and sync
```bash
npm install
npx cap sync android
```
Then build Android APK with Gradle/Android Studio or your CI workflow.

Default API is `http://127.0.0.1:3001/v1`; change it in Settings if your API server is hosted elsewhere. Keep API keys private. For shared/public releases, use a backend proxy rather than shipping a provider key inside the APK.
