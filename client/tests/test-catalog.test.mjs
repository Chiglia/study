import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { importCatalogTest, parseCatalog, prepareCatalogTest } from '../src/app/areas/test/services/test-catalog.ts';
import { parseUserTest } from '../src/app/areas/test/services/test-file.ts';
import { parseReviewCatalog } from '../src/app/areas/review/services/review-import.ts';
import {
  activeCollection,
  emptyLibrary,
  parseLibrary,
  saveCollection,
} from '../src/app/areas/test/services/quiz-library.ts';

const preset = {
  id: 'math',
  name: 'Matematica',
  questions: [
    { id: 'q1', text: 'Quanto fa 2 + 2?', options: ['4', '5'], correct: 0, category: 'Scienze' },
  ],
};
let sequence = 0;
const createId = () => `import-${++sequence}`;

test('importazione crea una copia completa senza modificare catalogo o raccolta originale', () => {
  const library = saveCollection(emptyLibrary(), 'existing', 'Personale');
  const before = structuredClone(library);
  const imported = importCatalogTest(library, preset, createId);
  const collection = activeCollection(imported);
  assert.deepEqual(library, before);
  assert.deepEqual(imported.collections[0], before.collections[0]);
  assert.equal(collection.name, preset.name);
  assert.equal(collection.questions[0].text, preset.questions[0].text);
  assert.notEqual(collection.questions[0].id, preset.questions[0].id);
  assert.equal(collection.session, null);
  assert.deepEqual(collection.results, []);
  collection.questions[0].options[0] = 'Modificata';
  assert.equal(preset.questions[0].options[0], '4');
  assert.deepEqual(parseLibrary(JSON.stringify(imported)), imported);
});

test('importazioni ripetute e nomi lunghi ricevono nomi e identificativi distinti', () => {
  let library = saveCollection(emptyLibrary(), 'existing', 'matematica');
  library = importCatalogTest(library, preset, createId);
  library = importCatalogTest(library, preset, createId);
  assert.deepEqual(
    library.collections.map((item) => item.name),
    ['matematica', 'Matematica (2)', 'Matematica (3)'],
  );
  const long = { ...preset, name: 'a'.repeat(100) };
  library = importCatalogTest(library, long, createId);
  library = importCatalogTest(library, long, createId);
  assert.equal(activeCollection(library).name.length, 100);
  assert.deepEqual(parseLibrary(JSON.stringify(library)), library);
});

test('avvia il quiz collegato senza duplicarlo e seleziona la raccolta corretta', () => {
  const other = { ...preset, id: 'other', name: 'Altro argomento' };
  let library = importCatalogTest(emptyLibrary(), preset, createId);
  const preparedId = library.activeId;
  library = importCatalogTest(library, other, createId);
  const otherId = library.activeId;

  const started = prepareCatalogTest(library, preset, createId);
  assert.equal(started.collections.length, 2);
  assert.equal(started.activeId, preparedId);
  assert.equal(started.collections.find(item => item.id === preparedId).catalogId, preset.id);
  assert.deepEqual(started.collections.find(item => item.id === preparedId).session.queue,
    started.collections.find(item => item.id === preparedId).questions.map(question => question.id));
  assert.equal(started.collections.find(item => item.id === otherId).session, null);

  const restarted = prepareCatalogTest(started, preset, createId);
  assert.equal(restarted.collections.length, 2);
  assert.equal(restarted.activeId, preparedId);
  assert.deepEqual(restarted.collections.find(item => item.id === preparedId).session.answers, {});
});

test('catalogo rifiuta schema errato, domande vuote, risposte non valide e id duplicati', () => {
  for (const value of [
    null,
    {},
    { tests: [null] },
    { tests: [{ ...preset, questions: [] }] },
    { tests: [{ ...preset, questions: [{ ...preset.questions[0], correct: 9 }] }] },
    { tests: [preset, preset] },
  ]) {
    assert.throws(() => parseCatalog(value));
  }
  assert.throws(() => parseLibrary(JSON.stringify({
    version: 2, activeId: 'broken', collections: [{
      id: 'broken', name: 'Errato', modifiedAt: 0, catalogId: ' ',
      questions: [], session: null, results: [],
    }],
  })));
  assert.throws(() =>
    importCatalogTest(saveCollection(emptyLibrary(), 'same', 'Altro'), preset, () => 'same'),
  );
  assert.deepEqual(parseCatalog({ tests: [] }), []);
});

test('il JSON pubblico contiene test validi e importabili', async () => {
  const raw = await readFile(new URL('../public/test-catalog.json', import.meta.url), 'utf8');
  const catalog = parseCatalog(JSON.parse(raw));
  assert.equal(catalog.length, 18);
  for (const preset of catalog) {
    assert.ok(preset.questions.length >= 10, `${preset.name}: servono almeno 10 domande`);
  }
  assert.equal(catalog.find(item => item.id === 'frazioni').name, 'Frazioni');
  let library = emptyLibrary();
  for (const preset of catalog) library = importCatalogTest(library, preset, createId);
  assert.equal(library.collections.length, catalog.length);
  assert.deepEqual(parseLibrary(JSON.stringify(library)), library);
});

test('ogni lezione avvia un test dedicato nelle due lingue', async () => {
  const review = JSON.parse(await readFile(new URL('../public/review-catalog.json', import.meta.url), 'utf8'));
  const tests = parseCatalog(JSON.parse(await readFile(new URL('../public/test-catalog.json', import.meta.url), 'utf8')));
  const italian = parseReviewCatalog(review, 'it');
  const english = parseReviewCatalog(review, 'en');
  assert.deepEqual(english.map(item => item.testId), italian.map(item => item.testId));
  for (const lesson of italian) {
    const preset = tests.find(item => item.id === lesson.testId);
    assert.ok(preset, `Test mancante per ${lesson.id}`);
    const library = prepareCatalogTest(emptyLibrary(), preset, createId);
    const collection = activeCollection(library);
    assert.equal(collection.catalogId, lesson.testId);
    assert.equal(collection.session.questions.length, 10);
    assert.equal(collection.session.queue.length, 10);
  }
});

test('il test sugli insiemi verifica operazioni e cardinalità degli esempi', async () => {
  const raw = JSON.parse(await readFile(new URL('../public/test-catalog.json', import.meta.url), 'utf8'));
  const preset = parseCatalog(raw).find(item => item.id === 'sets');
  const expected = new Map([
    ['sets-5', 'Nessuno'], ['sets-6', '{3}'], ['sets-7', '{1, 2, 3, 4, 5}'],
    ['sets-8', '{1, 2}'], ['sets-9', '{2, 4}'], ['sets-10', '5'],
  ]);
  assert.ok(preset);
  for (const [id, answer] of expected) {
    const question = preset.questions.find(item => item.id === id);
    assert.ok(question, id);
    assert.equal(question.options[question.correct], answer, id);
  }
});

test('importa un file personale senza id e valida le domande', () => {
  const raw = JSON.stringify({
    name: 'Il mio test',
    questions: [{
      text: 'Qual è la risposta?',
      category: 'Generale',
      options: ['Sì', 'No'],
      correct: 0,
    }],
  });
  const parsed = parseUserTest(raw, createId);
  assert.equal(parsed.name, 'Il mio test');
  assert.notEqual(parsed.id, parsed.questions[0].id);
  assert.equal(parsed.questions[0].text, 'Qual è la risposta?');
  assert.equal(importCatalogTest(emptyLibrary(), parsed, createId).collections[0].name, 'Il mio test');
});

test('rifiuta file personali con nome, domande o risposte non valide', () => {
  for (const value of [
    '{',
    JSON.stringify({ name: ' ', questions: [preset.questions[0]] }),
    JSON.stringify({ name: 'Vuoto', questions: [] }),
    JSON.stringify({ name: 'Errato', questions: [{ ...preset.questions[0], correct: 9 }] }),
  ]) {
    assert.throws(() => parseUserTest(value, createId));
  }
});

test('il modello scaricabile segue il formato di importazione', async () => {
  const raw = await readFile(new URL('../public/test-template.json', import.meta.url), 'utf8');
  assert.equal(parseUserTest(raw, createId).name, 'Il mio test');
});
