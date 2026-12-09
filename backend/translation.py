"""BroadcastIQ transcript translation helpers.

The app deliberately does not invent translations. Every non-identity translation
comes from a real translation service configured through environment variables.
The default provider is MyMemory's public translation API, which supports the
English / Hindi / Kannada pairs needed by BroadcastIQ and requires no package
installation. Operators can switch to a self-hosted LibreTranslate instance or
an OpenAI-compatible chat model for higher quality.
"""

from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Iterable

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi",
    "kn": "Kannada",
}

SUPPORTED_LANGUAGES = frozenset(LANGUAGE_NAMES)


class TranslationError(Exception):
    """A translation failure that should be surfaced to the viewer."""

    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.status_code = status_code


def normalize_language(value: str, field_name: str = "language") -> str:
    """Normalize en-IN / hi-IN / kn-IN to en / hi / kn and validate support."""
    code = (value or "").strip().lower().split("-")[0]
    if code not in SUPPORTED_LANGUAGES:
        raise TranslationError(
            f"Unsupported {field_name} '{value}'. Supported: en-IN, hi-IN, kn-IN.",
            status_code=400,
        )
    return code


def normalize_asr_language(value: str) -> str | None:
    """Return a Whisper language code, or None for auto-detection."""
    code = (value or "").strip().lower()
    if code in {"", "auto", "detect", "none"}:
        return None
    return normalize_language(code, "spoken language")


def _request_json(
    url: str,
    *,
    method: str = "GET",
    payload: dict[str, Any] | None = None,
    headers: dict[str, str] | None = None,
    timeout: int = 20,
) -> dict[str, Any]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    request_headers = {"Accept": "application/json", **(headers or {})}
    if data is not None and "Content-Type" not in request_headers:
        request_headers["Content-Type"] = "application/json"

    request = urllib.request.Request(url, data=data, method=method, headers=request_headers)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace").strip()[-400:]
        raise TranslationError(
            f"Translation service returned HTTP {exc.code}{': ' + detail if detail else ''}"
        ) from exc
    except urllib.error.URLError as exc:
        raise TranslationError(f"Translation service is unreachable: {exc.reason}") from exc
    except TimeoutError as exc:
        raise TranslationError("Translation service timed out.") from exc

    try:
        parsed = json.loads(body)
    except json.JSONDecodeError as exc:
        raise TranslationError("Translation service returned invalid JSON.") from exc
    if not isinstance(parsed, dict):
        raise TranslationError("Translation service returned an unexpected response.")
    return parsed


def _chunk_text(text: str, max_chars: int = 450) -> list[str]:
    """Split a segment into API-safe chunks without dropping words."""
    words = text.split()
    chunks: list[str] = []
    current = ""
    for word in words:
        if len(word) > max_chars:
            if current:
                chunks.append(current)
                current = ""
            for index in range(0, len(word), max_chars):
                chunks.append(word[index : index + max_chars])
            continue
        if current and len(current) + 1 + len(word) > max_chars:
            chunks.append(current)
            current = word
        else:
            current = f"{current} {word}" if current else word
    if current:
        chunks.append(current)
    return chunks


def _translate_text_mymemory(text: str, source: str, target: str) -> str:
    endpoint = os.getenv(
        "MYMEMORY_URL", "https://api.mymemory.translated.net/get"
    ).rstrip("/")
    translated_chunks: list[str] = []
    for chunk in _chunk_text(text):
        query = urllib.parse.urlencode({"q": chunk, "langpair": f"{source}|{target}"})
        payload = _request_json(f"{endpoint}?{query}")
        if payload.get("quotaFinished") is True:
            raise TranslationError(
                "The translation provider quota is exhausted. Configure a different provider.",
                status_code=503,
            )
        try:
            status = int(payload.get("responseStatus", 0))
        except (TypeError, ValueError):
            status = 0
        if status != 200:
            detail = str(payload.get("responseDetails") or "unknown error")
            raise TranslationError(f"Translation provider error: {detail}")
        translated = str((payload.get("responseData") or {}).get("translatedText") or "").strip()
        if not translated:
            raise TranslationError("The translation provider returned empty text.")
        translated_chunks.append(translated)
    return " ".join(translated_chunks)


def _translate_text_libretranslate(text: str, source: str, target: str) -> str:
    base_url = os.getenv("LIBRETRANSLATE_URL", "http://localhost:5000").rstrip("/")
    headers: dict[str, str] = {}
    api_key = os.getenv("LIBRETRANSLATE_API_KEY", "").strip()
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    payload = _request_json(
        f"{base_url}/translate",
        method="POST",
        payload={"q": text, "source": source, "target": target, "format": "text"},
        headers=headers,
    )
    translated = str(payload.get("translatedText") or "").strip()
    if not translated:
        raise TranslationError("LibreTranslate returned empty text.")
    return translated


def _extract_json_object(content: str) -> dict[str, Any]:
    cleaned = content.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].strip().startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise TranslationError("Translation model did not return valid JSON.") from exc
    if not isinstance(parsed, dict):
        raise TranslationError("Translation model returned an unexpected JSON shape.")
    return parsed


def _translate_texts_openai(
    segments: list[dict[str, Any]], source: str, target: str
) -> dict[str, str]:
    base_url = (
        os.getenv("TRANSLATION_BASE_URL")
        or os.getenv("OPENAI_COMPATIBLE_BASE_URL")
        or os.getenv("OPENAI_API_BASE")
        or ""
    ).strip().rstrip("/")
    api_key = (
        os.getenv("TRANSLATION_API_KEY")
        or os.getenv("OPENAI_COMPATIBLE_API_KEY")
        or os.getenv("OPENAI_API_KEY")
        or ""
    ).strip()
    model = (
        os.getenv("TRANSLATION_MODEL")
        or os.getenv("OPENAI_TRANSLATION_MODEL")
        or "gpt-4o-mini"
    ).strip()
    if not base_url:
        raise TranslationError(
            "OpenAI-compatible translation is not configured. Set TRANSLATION_BASE_URL "
            "(and TRANSLATION_API_KEY when required), or use the default MyMemory provider.",
            status_code=503,
        )

    headers: dict[str, str] = {}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    elif "localhost" not in base_url and "127.0.0.1" not in base_url:
        raise TranslationError(
            "TRANSLATION_API_KEY is required for a remote OpenAI-compatible provider.",
            status_code=503,
        )

    source_name = LANGUAGE_NAMES[source]
    target_name = LANGUAGE_NAMES[target]
    system_prompt = (
        "You are a professional broadcast news translator. Translate faithfully, "
        "preserve names, numbers, and meaning. Return only JSON. Never add, omit, "
        "merge, or split transcript segments."
    )
    user_prompt = (
        f"Translate these timestamped transcript segments from {source_name} to "
        f"{target_name}. Return one JSON object with exactly this shape: "
        '{"translations":[{"id":"<original id>","text":"<translation>"}]}. '
        "Use every original id exactly once, in order, with no explanations.\n\n"
        + json.dumps(
            [
                {"id": segment["id"], "startSeconds": segment["startSeconds"], "text": segment["text"]}
                for segment in segments
            ],
            ensure_ascii=False,
        )
    )
    response = _request_json(
        f"{base_url}/chat/completions",
        method="POST",
        payload={
            "model": model,
            "temperature": 0,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "response_format": {"type": "json_object"},
        },
        headers=headers,
        timeout=60,
    )
    try:
        content = response["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as exc:
        raise TranslationError("Translation model response did not contain text.") from exc
    parsed = _extract_json_object(str(content))
    rows = parsed.get("translations")
    if rows is None:
        rows = parsed.get("segments")
    if not isinstance(rows, list):
        raise TranslationError("Translation model response did not contain translations.")

    translations: dict[str, str] = {}
    for row in rows:
        if not isinstance(row, dict):
            continue
        segment_id = str(row.get("id") or "").strip()
        text = str(row.get("text") or "").strip()
        if segment_id and text:
            translations[segment_id] = text
    return translations


def align_translated_segments(
    original_segments: Iterable[dict[str, Any]],
    translated_segments: Iterable[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Guarantee one translated result per source segment with unchanged timing."""
    originals = list(original_segments)
    translated = list(translated_segments)
    if len(originals) != len(translated):
        raise TranslationError(
            f"Translation segment count mismatch: expected {len(originals)}, got {len(translated)}."
        )

    translated_by_id: dict[str, dict[str, Any]] = {}
    for segment in translated:
        segment_id = str(segment.get("id") or "").strip()
        if not segment_id or segment_id in translated_by_id:
            raise TranslationError("Translation returned a missing or duplicate segment id.")
        translated_by_id[segment_id] = segment

    results: list[dict[str, Any]] = []
    for original in originals:
        segment_id = str(original.get("id") or "").strip()
        match = translated_by_id.get(segment_id)
        if not match:
            raise TranslationError(f"Translation is missing segment '{segment_id}'.")
        text = str(match.get("text") or "").strip()
        if not text:
            raise TranslationError(f"Translation is empty for segment '{segment_id}'.")
        try:
            start = float(original["startSeconds"])
            end = float(original["endSeconds"])
            translated_start = float(match["startSeconds"])
            translated_end = float(match["endSeconds"])
        except (KeyError, TypeError, ValueError) as exc:
            raise TranslationError(f"Invalid timestamps on segment '{segment_id}'.") from exc
        if abs(start - translated_start) > 0.001 or abs(end - translated_end) > 0.001:
            raise TranslationError(
                f"Translation changed the timing of segment '{segment_id}'."
            )
        results.append(
            {
                "id": segment_id,
                "startSeconds": start,
                "endSeconds": end,
                "text": text,
            }
        )
    return results


def translate_segments(
    segments: list[dict[str, Any]], source_language: str, target_language: str
) -> list[dict[str, Any]]:
    """Translate timestamped segments with strict one-to-one alignment."""
    source = normalize_language(source_language, "source language")
    target = normalize_language(target_language, "target language")
    originals: list[dict[str, Any]] = []
    for segment in segments:
        segment_id = str(segment.get("id") or "").strip()
        text = str(segment.get("text") or "").strip()
        if not segment_id or not text:
            raise TranslationError("Every segment needs an id and non-empty text.", status_code=400)
        originals.append(
            {
                "id": segment_id,
                "startSeconds": float(segment.get("startSeconds") or 0),
                "endSeconds": float(segment.get("endSeconds") or 0),
                "text": text,
            }
        )

    if source == target:
        return align_translated_segments(originals, originals)

    provider = os.getenv("TRANSLATION_PROVIDER", "mymemory").strip().lower()
    if provider in {"openai", "openai-compatible", "openai_compatible"}:
        translations = _translate_texts_openai(originals, source, target)
        translated = [
            {**segment, "text": translations.get(segment["id"], "")} for segment in originals
        ]
    elif provider in {"libretranslate", "libre"}:
        translated = [
            {
                **segment,
                "text": _translate_text_libretranslate(segment["text"], source, target),
            }
            for segment in originals
        ]
    elif provider in {"mymemory", "memory", ""}:
        translated = [
            {
                **segment,
                "text": _translate_text_mymemory(segment["text"], source, target),
            }
            for segment in originals
        ]
    else:
        raise TranslationError(
            f"Unknown TRANSLATION_PROVIDER '{provider}'. Use mymemory, libretranslate, "
            "or openai-compatible.",
            status_code=503,
        )

    return align_translated_segments(originals, translated)


def translation_health() -> dict[str, Any]:
    """Report provider configuration without making a network request."""
    provider = os.getenv("TRANSLATION_PROVIDER", "mymemory").strip().lower() or "mymemory"
    ready = True
    note = "Public translation API; supports en, hi, and kn including direct Indic pairs."
    if provider in {"openai", "openai-compatible", "openai_compatible"}:
        base_url = (
            os.getenv("TRANSLATION_BASE_URL")
            or os.getenv("OPENAI_COMPATIBLE_BASE_URL")
            or os.getenv("OPENAI_API_BASE")
            or ""
        ).strip()
        api_key = (
            os.getenv("TRANSLATION_API_KEY")
            or os.getenv("OPENAI_COMPATIBLE_API_KEY")
            or os.getenv("OPENAI_API_KEY")
            or ""
        ).strip()
        local = "localhost" in base_url or "127.0.0.1" in base_url
        ready = bool(base_url) and (bool(api_key) or local)
        note = "OpenAI-compatible chat translation endpoint."
    elif provider in {"libretranslate", "libre"}:
        ready = bool(os.getenv("LIBRETRANSLATE_URL", "http://localhost:5000").strip())
        note = "Self-hosted LibreTranslate endpoint."
    elif provider not in {"mymemory", "memory"}:
        ready = False
        note = "Unknown provider."

    return {
        "provider": provider,
        "ready": ready,
        "note": note,
        "supportedLanguages": sorted(SUPPORTED_LANGUAGES),
        "model": os.getenv("TRANSLATION_MODEL") if provider.startswith("openai") else None,
    }
