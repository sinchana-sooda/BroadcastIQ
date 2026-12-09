from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import importlib.util
import os
import tempfile
import shutil
import subprocess
import threading
from datetime import datetime, timezone
from typing import Any

from pydantic import BaseModel, Field

from translation import (
    TranslationError,
    LANGUAGE_NAMES,
    normalize_asr_language,
    normalize_language,
    translation_health,
    translate_segments,
)

app = FastAPI(title="BroadcastIQ Backend (Optional)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173", "http://127.0.0.1:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_MODEL_CACHE: dict[str, Any] = {}
_MODEL_LOCK = threading.Lock()


def _get_whisper_model(model_name: str, device: str, compute_type: str):
    key = f"{model_name}:{device}:{compute_type}"
    with _MODEL_LOCK:
        if key in _MODEL_CACHE:
            return _MODEL_CACHE[key]
        try:
            from faster_whisper import WhisperModel
        except Exception as exc:
            raise HTTPException(
                status_code=503,
                detail="faster-whisper is not installed. Install backend requirements (see backend/requirements.txt).",
            ) from exc
        model = WhisperModel(model_name, device=device, compute_type=compute_type)
        _MODEL_CACHE[key] = model
        return model


@app.get("/api/v1/health")
def health():
    ffmpeg_available = shutil.which("ffmpeg") is not None
    # Do not import faster-whisper here: readiness probing must stay cheap.
    whisper_available = importlib.util.find_spec("faster_whisper") is not None
    translation = translation_health()
    asr_ready = ffmpeg_available and whisper_available
    return {
        "status": "healthy" if asr_ready else "degraded",
        "service": "broadcastiq-backend",
        "version": "0.2.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "asr": {
            "engine": "faster-whisper",
            "model": os.getenv("WHISPER_MODEL", "small"),
            "ffmpeg_available": ffmpeg_available,
            "faster_whisper_available": whisper_available,
            "supportsAutoDetection": True,
            "supportedLanguages": sorted(LANGUAGE_NAMES),
            "ready": asr_ready,
        },
        "translation": translation,
        "ready": asr_ready and translation["ready"],
    }


def _run_ffmpeg_to_wav(input_path: str, output_path: str):
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise HTTPException(status_code=503, detail="ffmpeg is not installed on the server. Install ffmpeg to transcribe video/audio files.")
    cmd = [
        ffmpeg, "-y", "-i", input_path,
        "-vn", "-ac", "1", "-ar", "16000", "-f", "wav", output_path
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    if proc.returncode != 0:
        err = (proc.stderr or proc.stdout or "ffmpeg failed").strip()[-800:]
        raise HTTPException(status_code=400, detail=f"Audio extraction failed: {err}")


@app.post("/api/v1/transcribe")
def transcribe_media(file: UploadFile = File(...), language: str = Form("auto")):
    """
    Real transcription endpoint (optional local backend).
    - Extracts/normalizes audio via ffmpeg
    - Transcribes using faster-whisper, with optional language auto-detection
    - Returns original-language timestamped segments; no fake transcript is generated
    """
    name = (file.filename or "upload").lower()
    allowed = (".mp4", ".webm", ".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac")
    if not name.endswith(allowed):
        raise HTTPException(status_code=400, detail="Unsupported file type. Use MP4/WebM video or common audio formats.")

    try:
        requested_language = normalize_asr_language(language)
    except TranslationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc

    model_name = os.getenv("WHISPER_MODEL", "small")
    device = os.getenv("WHISPER_DEVICE", "cpu")
    compute_type = os.getenv("WHISPER_COMPUTE_TYPE", "int8")

    tmp_in = tmp_wav = None
    try:
        suffix = os.path.splitext(name)[1] or ".bin"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as f:
            tmp_in = f.name
            shutil.copyfileobj(file.file, f)

        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as wf:
            tmp_wav = wf.name
        _run_ffmpeg_to_wav(tmp_in, tmp_wav)

        model = _get_whisper_model(model_name, device, compute_type)
        # language=None asks Whisper to detect the spoken language from the audio.
        segments_iter, info = model.transcribe(
            tmp_wav,
            language=requested_language,
            beam_size=1,
            vad_filter=True,
        )

        detected = getattr(info, "language", None)
        resolved = detected or requested_language or "en"
        try:
            original_language = normalize_language(str(resolved), "detected spoken language")
        except TranslationError as exc:
            raise HTTPException(
                status_code=422,
                detail=(
                    f"Detected spoken language '{resolved}' is outside the supported set "
                    "(English, Hindi, Kannada). Select the spoken language explicitly or use supported media."
                ),
            ) from exc

        segments: list[dict[str, Any]] = []
        full_text: list[str] = []
        for i, seg in enumerate(segments_iter):
            text = (seg.text or "").strip()
            if not text:
                continue
            segments.append(
                {
                    "id": f"asr-{i+1}",
                    "startSeconds": max(0, float(seg.start or 0)),
                    "endSeconds": max(0, float(seg.end or 0)),
                    "text": text,
                }
            )
            full_text.append(text)

        if not segments:
            raise HTTPException(status_code=422, detail="No speech was detected in the uploaded media.")

        return {
            "success": True,
            "engine": "faster-whisper",
            "model": model_name,
            "language": original_language,
            "detectedLanguage": detected,
            "requestedLanguage": requested_language or "auto",
            "autoDetected": requested_language is None,
            "duration": getattr(info, "duration", None),
            "text": " ".join(full_text).strip(),
            "segments": segments,
        }
    except HTTPException:
        raise
    except subprocess.TimeoutExpired as exc:
        raise HTTPException(status_code=400, detail="Audio extraction timed out.") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(exc)[:300]}") from exc
    finally:
        for path in (tmp_in, tmp_wav):
            if path and os.path.exists(path):
                try:
                    os.remove(path)
                except OSError:
                    pass


class TranslateSegment(BaseModel):
    id: str = Field(min_length=1)
    startSeconds: float
    endSeconds: float
    text: str = Field(min_length=1)


class TranslateRequest(BaseModel):
    sourceLanguage: str
    targetLanguage: str
    segments: list[TranslateSegment] = Field(min_length=1)


@app.post("/api/v1/translate")
def translate_transcript(payload: TranslateRequest):
    """Translate timestamped transcript segments without changing their timing."""
    try:
        source = normalize_language(payload.sourceLanguage, "source language")
        target = normalize_language(payload.targetLanguage, "target language")
        original_segments = [segment.model_dump() for segment in payload.segments]
        translated = translate_segments(original_segments, source, target)
    except TranslationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(exc)[:300]}") from exc

    provider = os.getenv("TRANSLATION_PROVIDER", "mymemory").strip().lower() or "mymemory"
    return {
        "success": True,
        "sourceLanguage": source,
        "targetLanguage": target,
        "provider": provider,
        "identity": source == target,
        "segments": translated,
    }
