/** Pure helpers for keeping translated transcript segments aligned to playback. */

import type { TranslatedSegmentDto, TranscriptionSegmentDto } from './api.ts';

export interface AlignedTranslation {
  translationsById: Record<string, string>;
  language: string;
}

export class TranslationAlignmentError extends Error {}

/**
 * Accept a backend translation only when it returns exactly one non-empty
 * translation per original segment with unchanged segment id and timestamps.
 * A mismatch produces an error rather than partially fabricated alignment.
 */
export function alignTranslatedSegments(
  original: TranscriptionSegmentDto[],
  translated: TranslatedSegmentDto[] | undefined,
  translatedLanguage: string
): AlignedTranslation {
  if (!Array.isArray(translated) || translated.length !== original.length) {
    throw new TranslationAlignmentError(
      'The translation response did not contain one result per original segment.'
    );
  }

  const byId = new Map<string, TranslatedSegmentDto>();
  for (const segment of translated) {
    if (!segment.id || byId.has(segment.id)) {
      throw new TranslationAlignmentError('The translation response contained duplicate or missing ids.');
    }
    byId.set(segment.id, segment);
  }

  const translationsById: Record<string, string> = {};
  for (const segment of original) {
    const id = String(segment.id || '');
    const match = byId.get(id);
    if (!match) {
      throw new TranslationAlignmentError(`Missing translated segment for id ${id}.`);
    }
    if (
      Math.abs(Number(segment.startSeconds) - Number(match.startSeconds)) > 0.001 ||
      Math.abs(Number(segment.endSeconds) - Number(match.endSeconds)) > 0.001
    ) {
      throw new TranslationAlignmentError(`Timing changed for translated segment ${id}.`);
    }
    const text = String(match.text || '').trim();
    if (!text) {
      throw new TranslationAlignmentError(`Empty translated text for segment ${id}.`);
    }
    translationsById[id] = text;
  }

  return { translationsById, language: translatedLanguage };
}
