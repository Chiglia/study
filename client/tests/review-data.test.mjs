import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parseReviewDocument, parseReviewDocumentDraft, scheduleReview } from '../src/app/areas/review/services/review.models.ts';
import { parseReviewCatalog } from '../src/app/areas/review/services/review-import.ts';
import { parseReviewLibrary } from '../src/app/areas/review/services/review-library.ts';
import { reviewSubjectArtwork, reviewSubjectIcon, reviewSubjectTheme } from '../src/app/areas/review/services/review-subject.utils.ts';
import { parseReviewPoints, reviewChartBars } from '../src/app/areas/review/pages/document-editor/review-document-editor.utils.ts';
import { groupLessonSteps } from '../src/app/areas/review/pages/lesson/review-lesson.utils.ts';

const draft = {
  title: 'Cellule', subject: 'Biologia',
  blocks: [
    { type: 'heading', text: 'Struttura' },
    { type: 'paragraph', text: 'La cellula è l’unità fondamentale della vita.' },
    { type: 'mindmap', central: 'Cellula', concepts: ['Membrana', 'Nucleo'] },
    { type: 'chart', title: 'Esempio', points: [{ label: 'A', value: 3 }, { label: 'B', value: 5 }] },
  ],
};

const document = {
  ...draft, id: 'doc-1', createdAt: 100, updatedAt: 100, dueAt: 100, reviews: 0, intervalDays: 0,
};

const legacyCard = {
  id: 'legacy-1', title: 'Cellule', subject: 'Biologia', kind: 'flashcard',
  prompt: 'Cos’è la cellula?', answer: 'L’unità fondamentale della vita.',
  createdAt: 100, dueAt: 200, reviews: 2, intervalDays: 1,
};

test('associa illustrazioni ai macro argomenti nelle due lingue e usa un fallback', () => {
  for (const [italian, english] of [
    ['Geografia', 'Geography'], ['Biologia', 'Biology'], ['Informatica', 'Computer Science'],
    ['Matematica', 'Mathematics'], ['Fisica', 'Physics'], ['Chimica', 'Chemistry'],
  ]) {
    const artwork = reviewSubjectArtwork(italian);
    assert.equal(reviewSubjectArtwork(english), artwork);
    assert.ok(existsSync(new URL(`../public/${artwork}`, import.meta.url)), artwork);
  }
  const fallback = reviewSubjectArtwork('Argomento sconosciuto');
  assert.equal(fallback, 'review-assets/subject-general.svg');
  assert.ok(existsSync(new URL(`../public/${fallback}`, import.meta.url)));
});

test('ogni materia dispone di un tema e di una presentazione localizzata', () => {
  const subjects = ['Geografia', 'Biologia', 'Informatica', 'Matematica', 'Fisica', 'Chimica', 'Sconosciuta'];
  const themes = subjects.map(reviewSubjectTheme);
  assert.equal(new Set(themes.map(theme => theme.key)).size, subjects.length);
  assert.equal(new Set(themes.map(theme => theme.accent)).size, subjects.length);
  for (const language of ['it', 'en']) {
    const translations = JSON.parse(readFileSync(new URL(`../public/i18n/${language}.json`, import.meta.url), 'utf8'));
    for (const theme of themes) assert.ok(translations.reviewStudio.subjectIntroductions[theme.key]);
  }
});

test('valida documenti composti da blocchi e rifiuta contenuti non validi', () => {
  assert.deepEqual(parseReviewDocument(document), { ...document, blocks: draft.blocks });
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: [] }));
  assert.throws(() => parseReviewDocumentDraft({
    ...draft, blocks: [{ type: 'chart', title: 'Dati', points: [{ label: '', value: -1 }, { label: 'B', value: 2 }] }],
  }));
  assert.throws(() => parseReviewDocumentDraft({
    ...draft, blocks: [{ type: 'image', src: 'https://example.com/image.png', alt: 'Immagine' }],
  }));
  assert.throws(() => parseReviewDocumentDraft({ ...draft, title: ' '.repeat(101) }));
  assert.throws(() => parseReviewDocumentDraft({
    ...draft, blocks: [{ type: 'exercise', question: 'Calcola', options: ['A', 'B'], correctIndex: 2, explanation: 'Spiega' }],
  }));
  const exercise = {
    type: 'exercise', question: 'Quanto fa 2 + 2?', options: ['3', '4'],
    correctIndex: 1, explanation: 'Due più due fa quattro.',
  };
  assert.deepEqual(parseReviewDocumentDraft({ ...draft, blocks: [exercise] }).blocks[0], exercise);
  assert.throws(() => parseReviewDocumentDraft({
    ...draft, blocks: [{ ...exercise, options: [''] }],
  }));
  assert.throws(() => parseReviewDocumentDraft({
    ...draft, blocks: [{ ...exercise, explanation: ' ' }],
  }));
  const oversizedExercises = Array.from({ length: 100 }, () => ({
    type: 'exercise', question: 'q'.repeat(500), options: Array(6).fill('o'.repeat(300)),
    correctIndex: 0, explanation: 'e'.repeat(2000),
  }));
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: oversizedExercises }));
});

test('raggruppa una lezione in passi per concetto e conserva gli esercizi con i loro blocchi', () => {
  const blocks = parseReviewDocumentDraft({
    ...draft,
    blocks: [
      { type: 'heading', text: '1. Concetto iniziale' },
      { type: 'paragraph', text: 'Spiegazione iniziale.' },
      { type: 'exercise', question: 'Quale risposta?', options: ['Corretta', 'Sbagliata'], correctIndex: 0, explanation: 'Perché sì.' },
      { type: 'heading', text: '2. Concetto successivo' },
      { type: 'paragraph', text: 'La seconda idea usa la prima.' },
    ],
  }).blocks;
  const steps = groupLessonSteps('Lezione', blocks);
  assert.deepEqual(steps.map(step => step.title), ['Concetto iniziale', 'Concetto successivo']);
  assert.deepEqual(steps[0].blocks.map(item => item.index), [1, 2]);
  assert.equal(steps[0].blocks[1].block.type, 'exercise');
  assert.equal(groupLessonSteps('Lezione', draft.blocks)[0].title, 'Struttura');
});

test('migra la libreria legacy conservando pianificazione e convertendo mappe e grafici', () => {
  const cards = [
    legacyCard,
    { ...legacyCard, id: 'legacy-map', kind: 'mindmap', prompt: 'Sistema', concepts: ['A', 'B'], answer: '' },
    { ...legacyCard, id: 'legacy-chart', kind: 'chart', prompt: 'Dati', points: [{ label: 'A', value: 1 }, { label: 'B', value: 2 }], answer: '' },
  ];
  const result = parseReviewLibrary(JSON.stringify({ version: 1, cards }));
  assert.equal(result.migrated, true);
  assert.equal(result.documents[0].dueAt, 200);
  assert.equal(result.documents[0].reviews, 2);
  assert.equal(result.documents[0].blocks[1].type, 'paragraph');
  assert.equal(result.documents[1].blocks[1].type, 'mindmap');
  assert.equal(result.documents[2].blocks[1].type, 'chart');
  assert.throws(() => parseReviewLibrary(JSON.stringify({
    version: 1, cards: [{ ...legacyCard, id: 'bad-map', kind: 'mindmap', concepts: ['only one'] }],
  })));
});

test('rifiuta librerie corrotte o con identificativi duplicati', () => {
  assert.throws(() => parseReviewLibrary('{'));
  assert.throws(() => parseReviewLibrary(JSON.stringify({ version: 3, documents: [] })));
  assert.throws(() => parseReviewLibrary(JSON.stringify({ version: 2, documents: [document, document] })));
});

test('programma richiami progressivamente più distanti e anticipa quelli difficili', () => {
  const first = scheduleReview(document, true, 1000);
  assert.equal(first.intervalDays, 1);
  assert.equal(first.dueAt, 1000 + 86400000);
  const second = scheduleReview(first, true, 2000);
  assert.equal(second.intervalDays, 2);
  const difficult = scheduleReview(second, false, 3000);
  assert.equal(difficult.intervalDays, 0);
  assert.equal(difficult.dueAt, 3000 + 600000);
});

test('gestisce righe del grafico incomplete senza mostrare barre non valide', () => {
  const points = parseReviewPoints('Gennaio: 12\nSenza separatore\nFebbraio: ');
  assert.deepEqual(points[0], { label: 'Gennaio', value: 12 });
  assert.equal(points[1].label, '');
  assert.ok(Number.isNaN(points[1].value));
  assert.ok(Number.isNaN(points[2].value));
  assert.equal(reviewChartBars({ type: 'chart', title: 'Dati', points }).length, 1);
});

test('carica tutte le lezioni con titoli e contenuti nella lingua selezionata', async () => {
  const { readFile } = await import('node:fs/promises');
  const catalog = JSON.parse(await readFile(new URL('../public/review-catalog.json', import.meta.url), 'utf8'));
  const italian = parseReviewCatalog(catalog, 'it');
  const english = parseReviewCatalog(catalog, 'en');

  assert.equal(english.length, italian.length);
  for (const [index, lesson] of italian.entries()) {
    const translated = english[index];
    assert.equal(translated.id, lesson.id);
    assert.notEqual(translated.subject, lesson.subject);
    if (!['HTML', 'JavaScript', 'Python'].includes(lesson.topic)) assert.notEqual(translated.topic, lesson.topic);
    assert.notEqual(translated.title, lesson.title);
    assert.equal(translated.blocks.length, lesson.blocks.length);
    assert.deepEqual(translated.blocks.map(block => block.type), lesson.blocks.map(block => block.type));
    for (const [blockIndex, block] of lesson.blocks.entries()) {
      const englishBlock = translated.blocks[blockIndex];
      if (block.type === 'heading' || block.type === 'paragraph') {
        assert.notEqual(englishBlock.text, block.text, `${lesson.id} block ${blockIndex}`);
      } else if (block.type === 'exercise') {
        assert.notEqual(englishBlock.question, block.question, `${lesson.id} exercise ${blockIndex}`);
        assert.notEqual(englishBlock.explanation, block.explanation, `${lesson.id} explanation ${blockIndex}`);
      } else if (block.type === 'image') {
        assert.notEqual(englishBlock.alt, block.alt, `${lesson.id} image ${blockIndex}`);
      } else if (block.type === 'mindmap') {
        assert.notEqual(englishBlock.central, block.central, `${lesson.id} mind map ${blockIndex}`);
        assert.equal(englishBlock.concepts.length, block.concepts.length);
      } else if (block.type === 'chart') {
        assert.notEqual(englishBlock.title, block.title, `${lesson.id} chart ${blockIndex}`);
        assert.equal(englishBlock.points.length, block.points.length);
      }
    }
  }
});

test('mantiene le icone delle materie coerenti tra italiano e inglese', () => {
  assert.equal(reviewSubjectIcon('Matematica'), 'pi pi-calculator');
  assert.equal(reviewSubjectIcon('Mathematics'), 'pi pi-calculator');
  assert.equal(reviewSubjectIcon('Fisica'), 'pi pi-bolt');
  assert.equal(reviewSubjectIcon('Physics'), 'pi pi-bolt');
  assert.equal(reviewSubjectIcon('Chimica'), 'pi pi-sparkles');
  assert.equal(reviewSubjectIcon('Chemistry'), 'pi pi-sparkles');
  assert.equal(reviewSubjectIcon('Informatica'), 'pi pi-code');
  assert.equal(reviewSubjectIcon('Computer Science'), 'pi pi-code');
  assert.equal(reviewSubjectIcon('Biologia'), 'pi pi-sitemap');
  assert.equal(reviewSubjectIcon('Biology'), 'pi pi-sitemap');
  assert.equal(reviewSubjectIcon('Geografia'), 'pi pi-globe');
  assert.equal(reviewSubjectIcon('Geography'), 'pi pi-globe');
});
