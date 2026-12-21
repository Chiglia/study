import test from 'node:test';
import assert from 'node:assert/strict';
import { linkedLessonId } from '../src/app/areas/test/pages/quiz/quiz-review.utils.ts';

const lessons = [
  { id: 'fractions', testId: 'math' },
  { id: 'fractions-extra', testId: 'math' },
  { id: 'cells', testId: 'biology' },
  { id: 'notes' },
];

test('ritorna alla lezione di provenienza solo se collegata al test', () => {
  assert.equal(linkedLessonId('math', lessons, 'fractions-extra'), 'fractions-extra');
  assert.equal(linkedLessonId('math', lessons, 'cells'), null);
});

test('trova la lezione univoca anche senza provenienza', () => {
  assert.equal(linkedLessonId('biology', lessons, null), 'cells');
  assert.equal(linkedLessonId('biology', lessons, 'fractions'), 'cells');
});

test('non sceglie una lezione arbitraria quando non esiste un collegamento univoco', () => {
  assert.equal(linkedLessonId('math', lessons, null), null);
  assert.equal(linkedLessonId('unknown', lessons, 'cells'), null);
  assert.equal(linkedLessonId(undefined, lessons, 'notes'), null);
});
