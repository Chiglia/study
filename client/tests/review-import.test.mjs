import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createReviewDocuments } from '../src/app/areas/review/services/review-library.ts';
import { parseReviewCatalog, parseReviewFile } from '../src/app/areas/review/services/review-import.ts';
import { groupLessonSteps } from '../src/app/areas/review/pages/lesson/review-lesson.utils.ts';

const document = {
  title: 'Ciclo dell’acqua', subject: 'Scienze',
  blocks: [
    { type: 'paragraph', text: 'Le fasi principali del ciclo.' },
    { type: 'mindmap', central: 'Ciclo', concepts: ['Evaporazione', 'Condensazione'] },
    { type: 'chart', title: 'Dati', points: [{ label: 'A', value: 3 }, { label: 'B', value: 5 }] },
  ],
};

const legacyMaterial = {
  title: 'Cellule', subject: 'Biologia', kind: 'flashcard',
  prompt: 'Cos’è la cellula?', answer: 'L’unità fondamentale della vita.',
};

test('importa documenti v2 e converte file legacy v1 in documenti', () => {
  const imported = parseReviewFile(JSON.stringify({ version: 2, documents: [document] }));
  assert.deepEqual(imported, [document]);

  const legacy = parseReviewFile(JSON.stringify({ version: 1, materials: [
    legacyMaterial,
    { ...legacyMaterial, title: 'Mappa', kind: 'mindmap', prompt: 'Sistema', answer: '', concepts: ['A', 'B'] },
    { ...legacyMaterial, title: 'Grafico', kind: 'chart', prompt: 'Dati', answer: '', points: [{ label: 'A', value: 1 }, { label: 'B', value: 2 }] },
  ] }));
  assert.equal(legacy.length, 3);
  assert.equal(legacy[0].blocks[1].text, legacyMaterial.answer);
  assert.equal(legacy[1].blocks[1].type, 'mindmap');
  assert.equal(legacy[2].blocks[1].type, 'chart');
});

test('rifiuta versioni, raccolte e blocchi non validi', () => {
  for (const raw of [
    '{',
    JSON.stringify({ version: 1, documents: [document] }),
    JSON.stringify({ version: 2, documents: [] }),
    JSON.stringify({ version: 2, documents: [{ ...document, title: '' }] }),
    JSON.stringify({ version: 1, materials: [{ ...legacyMaterial, kind: 'unknown' }] }),
    JSON.stringify({ version: 1, materials: [{ ...legacyMaterial, kind: 'mindmap', concepts: ['solo'] }] }),
  ]) assert.throws(() => parseReviewFile(raw));
});

test('catalogo e modello pubblici rispettano lo schema documentale', async () => {
  assert.throws(() => parseReviewCatalog({ version: 2, documents: [
    { id: 'same', ...document }, { id: 'same', ...document },
  ] }));
  const catalog = parseReviewCatalog(JSON.parse(await readFile(
    new URL('../public/review-catalog.json', import.meta.url), 'utf8',
  )));
  const quizCatalog = JSON.parse(await readFile(
    new URL('../public/test-catalog.json', import.meta.url), 'utf8',
  ));
  assert.equal(catalog.length, 14);
  assert.equal(catalog.find(item => item.id === 'fractions').testId, 'frazioni');
  assert.ok(catalog.every(lesson => lesson.testId && quizCatalog.tests.some(test =>
    test.id === lesson.testId && test.questions.length >= 10)));
  assert.equal(new Set(catalog.map(lesson => lesson.testId)).size, catalog.length);
  assert.ok(catalog.every(item => item.blocks.length >= 15));
  assert.ok(catalog.every(item => item.blocks
    .filter(block => block.type === 'heading' || block.type === 'paragraph')
    .reduce((length, block) => length + block.text.length, 0) >= 2000));
  assert.ok(catalog.every(item => {
    const steps = groupLessonSteps(item.title, item.blocks);
    const activitySteps = steps.filter(step =>
      step.blocks.some(({ block }) => ['exercise', 'reflection', 'fill-blank'].includes(block.type))).length;
    if (item.id === 'html') return steps.length >= 16 && activitySteps >= 12 && activitySteps < steps.length;
    return steps.length >= 7 && activitySteps >= (item.id === 'fractions' ? 3 : 4)
      && activitySteps <= 6 && activitySteps < steps.length;
  }));
  assert.ok(catalog.every(item => (item.id === 'html' ? ['image', 'mindmap'] : ['image', 'mindmap', 'chart']).every(type =>
    item.blocks.some(block => block.type === type))));
  assert.deepEqual(new Set(catalog.map(item => item.subject)), new Set([
    'Matematica', 'Fisica', 'Chimica', 'Informatica', 'Biologia', 'Geografia',
  ]));
  assert.deepEqual(new Set(catalog.filter(item => item.subject === 'Matematica').map(item => item.topic)), new Set([
    'Insiemi', 'Frazioni', 'Equazioni di primo grado',
  ]));
  assert.deepEqual(new Set(catalog.filter(item => item.subject === 'Fisica').map(item => item.topic)), new Set([
    'Moto rettilineo uniforme', 'Leggi di Newton',
  ]));
  assert.deepEqual(new Set(catalog.filter(item => item.subject === 'Chimica').map(item => item.topic)), new Set([
    "Struttura dell'atomo e tavola periodica", 'Legami e reazioni chimiche',
  ]));
  assert.deepEqual(new Set(catalog.filter(item => item.subject === 'Informatica').map(item => item.topic)), new Set([
    'HTML', 'JavaScript', 'Python',
  ]));
  assert.deepEqual(new Set(catalog.filter(item => item.subject === 'Biologia').map(item => item.topic)), new Set([
    'Cellule', 'Genetica',
  ]));
  assert.deepEqual(new Set(catalog.filter(item => item.subject === 'Geografia').map(item => item.topic)), new Set([
    'Geografia fisica', 'Clima',
  ]));
  for (const illustration of catalog.flatMap(item =>
    item.blocks.filter(block => block.type === 'image').map(block => block.src))) {
    const svg = await readFile(new URL(`../public${illustration}`, import.meta.url), 'utf8');
    assert.match(svg, /<svg /);
  }
  const template = parseReviewFile(await readFile(
    new URL('../public/review-template.json', import.meta.url), 'utf8',
  ));
  assert.ok(catalog.every(item => item.blocks.length > 1));
  assert.equal(template.length, 1);
});

test('frazioni ed equazioni terminano senza il passo Prova tu in entrambe le lingue', async () => {
  const raw = JSON.parse(await readFile(new URL('../public/review-catalog.json', import.meta.url), 'utf8'));
  for (const language of ['it', 'en']) {
    const catalog = parseReviewCatalog(raw, language);
    for (const [id, count, testId] of [['fractions', 8, 'frazioni'], ['linear-equations', 7, 'linear-equations']]) {
      const lesson = catalog.find(item => item.id === id);
      assert.equal(lesson.testId, testId);
      const steps = groupLessonSteps(lesson.title, lesson.blocks);
      assert.equal(steps.length, count);
      assert.ok(steps.every(step => !['Prova tu', 'Try it yourself'].includes(step.title)));
    }
  }
});

test('mantiene compatibile il catalogo senza sottoargomenti e rifiuta topic non validi', () => {
  const legacyCatalog = parseReviewCatalog({ version: 2, documents: [{ id: 'legacy', ...document }] });
  assert.equal(legacyCatalog[0].topic, document.title);
  assert.throws(() => parseReviewCatalog({
    version: 2, documents: [{ id: 'invalid-topic', ...document, topic: ' '.repeat(61) }],
  }));
  assert.equal(parseReviewCatalog({
    version: 2, documents: [{ id: 'linked', ...document, testId: 'topic-quiz' }],
  })[0].testId, 'topic-quiz');
  assert.throws(() => parseReviewCatalog({
    version: 2, documents: [{ id: 'invalid-test', ...document, testId: ' ' }],
  }));
});

test('accetta illustrazioni locali del percorso e rifiuta immagini remote o percorsi non autorizzati', () => {
  const image = { type: 'image', src: '/review-assets/fractions-model.svg', alt: 'Una frazione divisa in parti' };
  assert.equal(parseReviewFile(JSON.stringify({ version: 2, documents: [{ ...document, blocks: [image] }] }))[0].blocks[0].src,
    image.src);
  for (const src of ['https://example.com/image.svg', '/review-assets/../secret.svg', '/other/image.svg']) {
    assert.throws(() => parseReviewFile(JSON.stringify({
      version: 2, documents: [{ ...document, blocks: [{ ...image, src }] }],
    })));
  }
});

test('crea copie importate indipendenti con pianificazione azzerata', () => {
  const original = {
    ...document, id: 'source', createdAt: 1, updatedAt: 2, dueAt: 3, reviews: 9, intervalDays: 30,
  };
  const documents = createReviewDocuments([original, original], 100, (() => {
    let id = 0;
    return () => `new-${++id}`;
  })());
  assert.deepEqual(documents.map(item => item.id), ['new-1', 'new-2']);
  assert.ok(documents.every(item => item.createdAt === 100 && item.dueAt === 100));
  assert.ok(documents.every(item => item.reviews === 0 && item.intervalDays === 0));
});
