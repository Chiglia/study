import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { categoryName, normalizeCategories, reviewCategories } from '../src/app/areas/test/services/quiz-categories.ts';

const lessons = [
  { subjectId: 'mathematics', subject: 'Matematica', testId: 'fractions' },
  { subjectId: 'mathematics', subject: 'Matematica', testId: 'sets' },
  { subjectId: 'biology', subject: 'Biologia', testId: 'cells' },
];
const question = category => ({ id: 'q', text: 'Q', options: ['A', 'B'], correct: 0, category });

test('migra le categorie vecchie senza perdere risposte o sovrascrivere materie già assegnate', () => {
  const library = { version: 2, activeId: 'a', collections: [
    { id: 'a', catalogId: 'fractions', questions: [question('Scienze')],
      session: { questions: [question('Scienze')], queue: ['q'], answers: { q: 1 } }, results: [] },
    { id: 'b', questions: [question('Scienze'), question('Biologia'), question('Generale')],
      session: null, results: [] },
  ] };
  const migrated = normalizeCategories(library, lessons);
  assert.equal(migrated.collections[0].questions[0].category, 'mathematics');
  assert.equal(migrated.collections[0].session.questions[0].category, 'mathematics');
  assert.deepEqual(migrated.collections[0].session.answers, { q: 1 });
  assert.deepEqual(migrated.collections[1].questions.map(item => item.category), ['Generale', 'biology', 'Generale']);
  assert.equal(library.collections[0].questions[0].category, 'Scienze');
  assert.equal(normalizeCategories(migrated, lessons), migrated);
});

test('un collegamento ambiguo non sceglie una materia arbitraria', () => {
  const library = { version: 2, activeId: 'a', collections: [
    { id: 'a', catalogId: 'shared', questions: [question('Scienze')], session: null, results: [] },
  ] };
  const ambiguous = [...lessons, { ...lessons[0], testId: 'shared' }, { ...lessons[2], testId: 'shared' }];
  assert.equal(normalizeCategories(library, ambiguous).collections[0].questions[0].category, 'Generale');
});

test('le opzioni e le etichette seguono i nomi delle materie nella lingua attiva', () => {
  const english = lessons.map(item => ({ ...item, subject: item.subjectId === 'mathematics' ? 'Mathematics' : 'Biology' }));
  assert.deepEqual(reviewCategories(english), [
    { value: 'mathematics', label: 'Mathematics' }, { value: 'biology', label: 'Biology' },
  ]);
  assert.equal(categoryName('mathematics', english, 'General'), 'Mathematics');
  assert.equal(categoryName('Generale', english, 'General'), 'General');
});

test('ogni domanda nel catalogo usa la materia della lezione collegata o Generale', async () => {
  const root = new URL('../public/', import.meta.url);
  const review = JSON.parse(await readFile(new URL('review-catalog.json', root), 'utf8'));
  const catalog = JSON.parse(await readFile(new URL('test-catalog.json', root), 'utf8'));
  for (const item of catalog.tests) {
    const subjects = new Set(review.documents.filter(lesson => lesson.testId === item.id).map(lesson => lesson.subjectId));
    const expected = subjects.size === 1 ? [...subjects][0] : 'Generale';
    assert.ok(item.questions.every(question => question.category === expected), item.id);
  }
});
