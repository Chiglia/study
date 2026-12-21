import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseReviewCatalog } from '../src/app/areas/review/services/review-import.ts';
import { findSubjectLessons, indexReviewLessons } from '../src/app/areas/review/services/review-search.utils.ts';

const lesson = {
  id: 'one', subject: 'Scienze della Terra', title: 'Terra',
  blocks: [{ type: 'paragraph', text: 'Contenuto.' }],
  translations: { en: { subject: 'Earth Science', title: 'Earth' } },
};

test('mantiene gli identificativi delle materie stabili tra le lingue', async () => {
  const raw = JSON.parse(await readFile(new URL('../public/review-catalog.json', import.meta.url), 'utf8'));
  const italian = parseReviewCatalog(raw, 'it');
  const english = parseReviewCatalog(raw, 'en');
  assert.deepEqual(italian.map(item => item.subjectId), english.map(item => item.subjectId));
  assert.deepEqual(new Set(italian.map(item => item.subjectId)), new Set([
    'geography', 'biology', 'computer-science', 'mathematics', 'physics', 'chemistry',
  ]));
  assert.ok(raw.documents.every(item => typeof item.subjectId === 'string'));
});

test('gestisce cataloghi precedenti e rifiuta identificativi non validi o in conflitto', () => {
  const catalog = documents => ({ version: 2, documents });
  assert.equal(parseReviewCatalog(catalog([lesson]), 'en')[0].subjectId, 'scienze-della-terra');
  assert.equal(parseReviewCatalog(catalog([{ ...lesson, subjectId: 'earth' }]), 'en')[0].subjectId, 'earth');
  for (const subjectId of ['', 'Mixed Case', 'a/b', 42]) {
    assert.throws(() => parseReviewCatalog(catalog([{ ...lesson, subjectId }])));
  }
  assert.throws(() => parseReviewCatalog(catalog([
    { ...lesson, subjectId: 'same' },
    { ...lesson, id: 'two', subjectId: 'same', subject: 'Biologia' },
  ])));
});

test('cerca solo nella materia selezionata anche quando altre lezioni corrispondono', () => {
  const documents = [
    { ...lesson, subjectId: 'earth' },
    { ...lesson, id: 'two', subjectId: 'biology', subject: 'Biologia',
      translations: { en: { subject: 'Biology', title: 'Earth' } } },
  ];
  for (const [language, query] of [['it', 'TÉRRA'], ['en', 'EARTH']]) {
    const index = indexReviewLessons(parseReviewCatalog({ version: 2, documents }, language));
    assert.deepEqual(findSubjectLessons(index, 'earth', query).map(item => item.id), ['one']);
    assert.deepEqual(findSubjectLessons(index, 'biology', query).map(item => item.id), ['two']);
    assert.deepEqual(findSubjectLessons(index, 'earth', '').map(item => item.id), ['one']);
    assert.deepEqual(findSubjectLessons(index, 'earth', 'inesistente'), []);
    assert.deepEqual(findSubjectLessons(index, 'unknown', query), []);
  }
});
