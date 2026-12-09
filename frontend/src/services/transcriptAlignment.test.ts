import assert from 'node:assert/strict';
import test from 'node:test';
import type { TranslatedSegmentDto, TranscriptionSegmentDto } from './api.ts';
import {
  alignTranslatedSegments,
  TranslationAlignmentError,
} from './transcriptAlignment.ts';

const original: TranscriptionSegmentDto[] = [
  { id: 'asr-1', startSeconds: 0, endSeconds: 2.5, text: 'Original one' },
  { id: 'asr-2', startSeconds: 2.5, endSeconds: 5, text: 'Original two' },
];

const validTranslation: TranslatedSegmentDto[] = [
  { id: 'asr-1', startSeconds: 0, endSeconds: 2.5, text: 'Translated one' },
  { id: 'asr-2', startSeconds: 2.5, endSeconds: 5, text: 'Translated two' },
];

test('accepts a one-to-one translation with unchanged timestamps', () => {
  const result = alignTranslatedSegments(original, validTranslation, 'hi-IN');
  assert.deepEqual(result.translationsById, {
    'asr-1': 'Translated one',
    'asr-2': 'Translated two',
  });
  assert.equal(result.language, 'hi-IN');
});

test('rejects a missing translated segment', () => {
  assert.throws(
    () => alignTranslatedSegments(original, validTranslation.slice(0, 1), 'hi-IN'),
    TranslationAlignmentError
  );
});

test('rejects changed timestamps', () => {
  const shifted = validTranslation.map((segment, index) =>
    index === 0 ? { ...segment, startSeconds: 0.5 } : segment
  );
  assert.throws(
    () => alignTranslatedSegments(original, shifted, 'hi-IN'),
    TranslationAlignmentError
  );
});

test('rejects duplicate ids and empty text', () => {
  const duplicate = [validTranslation[0], { ...validTranslation[0] }];
  assert.throws(
    () => alignTranslatedSegments(original, duplicate, 'hi-IN'),
    TranslationAlignmentError
  );

  const empty = [validTranslation[0], { ...validTranslation[1], text: '   ' }];
  assert.throws(
    () => alignTranslatedSegments(original, empty, 'hi-IN'),
    TranslationAlignmentError
  );
});
