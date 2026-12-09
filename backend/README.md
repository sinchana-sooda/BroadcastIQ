# BroadcastIQ Backend (Optional, Local)

This backend is **optional** for the scripted demo modules, but it is **required for real
transcription and translation of uploaded audio/video**.

It provides:
- `GET /api/v1/health` — ASR and translation readiness, including auto-detect support
- `POST /api/v1/transcribe` — real local transcription for uploaded MP4/WebM video or common audio files
- `POST /api/v1/translate` — real text translation of timestamped transcript segments

No translated speech/dubbing is generated. The original broadcast audio remains the only
playback audio; translation is displayed as synchronized text.

## Requirements
- Python 3.10+
- `ffmpeg` installed and available on PATH (required for video/audio extraction)
- Python packages from `requirements.txt` (includes `faster-whisper`)
- Network access for the default translation provider, or a self-hosted provider of your choice

> Note: The first run may download the Whisper model. This can take time and disk space.

## Setup (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload --port 8000
```

Frontend expects the API at `http://localhost:8000/api/v1` by default (`VITE_API_BASE_URL` can override).

## Spoken language and translation

`POST /api/v1/transcribe` accepts `language=auto` (default) to let Whisper detect the
spoken language from the audio. It also accepts `en`, `hi`, or `kn` to force a known
source language. The response returns the resolved original language and timestamped
segments in that original language.

`POST /api/v1/translate` accepts:
```json
{
  "sourceLanguage": "hi",
  "targetLanguage": "en",
  "segments": [
    { "id": "asr-1", "startSeconds": 0, "endSeconds": 4, "text": "..." }
  ]
}
```
It returns one translated segment for every input segment with the same `id`,
`startSeconds`, and `endSeconds`. If the provider cannot translate, the endpoint returns
an explicit error; no fabricated or demo text is returned.

### Translation providers

| Provider | Config | Notes |
|---|---|---|
| `mymemory` (default) | no key required | Public MT API; supports English, Hindi, Kannada including direct Indic pairs. Subject to public rate limits. |
| `libretranslate` | `LIBRETRANSLATE_URL`, optional `LIBRETRANSLATE_API_KEY` | Self-hosted service. |
| `openai-compatible` | `TRANSLATION_BASE_URL`, `TRANSLATION_API_KEY` (not needed for localhost), `TRANSLATION_MODEL` | Higher-quality chat-model translation with strict JSON/ID validation. |

Set `TRANSLATION_PROVIDER` in `backend/.env`. The health endpoint reports which provider
is configured and whether it is ready.

## Honest limitations
- Transcription quality depends on the selected Whisper model, audio quality, and language.
- Auto-detection only accepts English, Hindi, and Kannada; other detected languages return an explicit 422.
- Translation quality depends on the configured provider and network availability. Failures are displayed in the UI instead of showing invented text.
- No API keys are required for the default local setup. If you switch to a paid/cloud ASR or translation provider, use environment variables and do not commit secrets.
