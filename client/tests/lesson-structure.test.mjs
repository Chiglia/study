import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { parseReviewCatalog } from '../src/app/areas/review/services/review-import.ts';
import { parseReviewDocumentDraft } from '../src/app/areas/review/services/review.models.ts';
import { groupLessonSteps, shuffleLessonAnswers } from '../src/app/areas/review/pages/lesson/review-lesson.utils.ts';
import { findReviewLessons, indexReviewLessons } from '../src/app/areas/review/services/review-search.utils.ts';
import { matchesFillBlank } from '../src/app/areas/review/services/review-fill-blank.ts';
import { htmlExampleCode } from '../src/app/areas/review/services/review-html-examples.ts';

test('la lezione HTML offre esempi completi e attività di completamento in entrambe le lingue', async () => {
  const catalog = JSON.parse(await readFile(new URL('../public/review-catalog.json', import.meta.url), 'utf8'));
  for (const language of ['it', 'en']) {
    const lesson = parseReviewCatalog(catalog, language).find(item => item.id === 'html');
    const steps = groupLessonSteps(lesson.title, lesson.blocks);
    assert.equal(steps.length, 16);
    assert.ok(lesson.blocks.filter(block => block.type === 'fill-blank').length >= 6);
    assert.ok(lesson.blocks.some(block => block.type === 'paragraph'
      && block.text.includes('<!doctype html>') && block.text.includes('</html>')));
    const exampleSteps = steps.filter(step => step.blocks.some(item => item.block.type === 'html-examples'));
    assert.ok(exampleSteps.length >= 13);
    const headingExamples = steps[3].blocks.find(item => item.block.type === 'html-examples').block.examples;
    assert.deepEqual(headingExamples.map(example => example.tag), ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br']);
  }
});

test('gli esempi HTML validano i dati e generano codice che rappresenta il risultato', () => {
  const examples = { type: 'html-examples', examples: [
    { tag: 'h1', text: 'Giardino & orto', note: 'Titolo' },
    { tag: 'ul', text: 'Menta', detail: 'Salvia', note: 'Lista' },
  ] };
  const draft = { title: 'Esempio', subject: 'HTML', blocks: [examples] };
  assert.deepEqual(parseReviewDocumentDraft(draft).blocks, [examples]);
  assert.equal(htmlExampleCode(examples.examples[0]), '<h1>Giardino &amp; orto</h1>');
  assert.equal(htmlExampleCode(examples.examples[1]), '<ul>\n  <li>Menta</li>\n  <li>Salvia</li>\n</ul>');
  assert.equal(htmlExampleCode({ tag: 'textarea', text: 'Nota', note: 'Campo' }, 'field-1'),
    '<label for="field-1">Nota</label>\n<textarea id="field-1" name="note"></textarea>');
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: [{ ...examples, examples: [
    { tag: 'script', text: 'x', note: 'x' },
  ] }] }));
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: [{ ...examples, examples: [
    { tag: 'ul', text: 'x', note: 'x' },
  ] }] }));
});

test('valida gli esercizi di completamento e confronta risposte non vuote', () => {
  const block = { type: 'fill-blank', question: 'Completa', before: '<', after: '>', answers: ['body'], explanation: 'Il corpo.' };
  const draft = { title: 'Esempio', subject: 'HTML', blocks: [block] };
  assert.deepEqual(parseReviewDocumentDraft(draft).blocks, [block]);
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: [{ ...block, answers: [' '] }] }));
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: [{ ...block, before: 'x'.repeat(1001) }] }));
  assert.equal(matchesFillBlank(' BODY ', block.answers), true);
  assert.equal(matchesFillBlank(' ', block.answers), false);
  assert.equal(matchesFillBlank('head', block.answers), false);
});

test('ogni lezione nelle due lingue alterna attività e distanzia i quiz', async () => {
  const catalog = JSON.parse(await readFile(new URL('../public/review-catalog.json', import.meta.url), 'utf8'));
  const italian = parseReviewCatalog(catalog, 'it');
  const english = parseReviewCatalog(catalog, 'en');

  for (const [index, lesson] of italian.entries()) {
    const translated = english[index];
    assert.equal(translated.id, lesson.id);
    assert.deepEqual(translated.blocks.map(block => block.type), lesson.blocks.map(block => block.type));
    for (const [language, localized] of [['it', lesson], ['en', translated]]) {
      const label = `${lesson.id} (${language})`;
      const steps = groupLessonSteps(localized.title, localized.blocks);
      assert.match(steps[0].blocks[0].block.text, language === 'it' ? /^Al termine/ : /^By the end/, label);
      assert.ok(steps.length >= 3, label);
      assert.ok(localized.blocks.some(block => block.type === 'reflection'), label);
      assert.ok(localized.blocks.some(block => block.type === 'exercise'), label);
      assert.ok(localized.blocks.some(block => ['image', 'chart', 'mindmap'].includes(block.type)), label);
      let lastQuiz = -Infinity;
      for (const [stepIndex, step] of steps.entries()) {
        assert.ok(step.title && step.blocks.length, `${label}, step ${stepIndex + 1}`);
        for (const { block } of step.blocks) {
          if (block.type === 'exercise') {
            assert.ok(stepIndex - lastQuiz >= 3, `${label}, quiz step ${stepIndex + 1}`);
            lastQuiz = stepIndex;
          }
          if (block.type === 'image') {
            assert.ok(block.alt.trim(), label);
            await access(new URL(`../public${block.src}`, import.meta.url));
          }
        }
      }
    }
  }
});

test('valida e conserva domande aperte e risposte di confronto', () => {
  const reflection = { type: 'reflection', question: 'Quanto fa 2 + 2?', answer: '4, perché 2 + 2 = 4.' };
  const draft = { title: 'Esempio', subject: 'Matematica', blocks: [reflection] };
  assert.deepEqual(parseReviewDocumentDraft(draft).blocks, [reflection]);
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: [{ ...reflection, answer: ' ' }] }));
  assert.throws(() => parseReviewDocumentDraft({ ...draft, blocks: [{ ...reflection, question: 'x'.repeat(501) }] }));
  assert.throws(() => parseReviewDocumentDraft({
    ...draft, blocks: Array.from({ length: 100 }, () => ({ ...reflection, answer: 'x'.repeat(2300), question: 'x'.repeat(500) })),
  }));
});

test('mescola ogni esercizio senza modificare il catalogo e conserva la risposta corretta', () => {
  const lesson = {
    id: 'example', title: 'Esempio', subject: 'Matematica', topic: 'Numeri',
    blocks: [
      { type: 'heading', text: '1. Primo' },
      { type: 'exercise', question: 'Primo?', options: ['A', 'B', 'C'], correctIndex: 0, explanation: 'A.' },
      { type: 'heading', text: '2. Secondo' },
      { type: 'exercise', question: 'Secondo?', options: ['X', 'Y', 'Z'], correctIndex: 2, explanation: 'Z.' },
    ],
  };
  const original = structuredClone(lesson);
  const shuffled = shuffleLessonAnswers(lesson, () => 0);
  assert.deepEqual(shuffled.blocks[1].options, ['B', 'C', 'A']);
  assert.equal(shuffled.blocks[1].correctIndex, 2);
  assert.deepEqual(shuffled.blocks[3].options, ['Y', 'Z', 'X']);
  assert.equal(shuffled.blocks[3].correctIndex, 1);
  assert.deepEqual(lesson, original);
  const unchangedOrder = shuffleLessonAnswers(lesson, () => 0.99);
  assert.deepEqual(unchangedOrder, original);
  assert.notStrictEqual(unchangedOrder.blocks[1].options, lesson.blocks[1].options);
});

test('cerca lezioni per materia, contenuto e più parole senza distinguere accenti o maiuscole', () => {
  const lessons = [
    { id: 'physics', subject: 'Fisica', topic: 'Moto', title: 'Velocità', blocks: [
      { type: 'paragraph', text: 'Il percorso rettilineo.' },
      { type: 'exercise', question: 'Domanda', options: ['Fuorviante', 'Corretta'], correctIndex: 1, explanation: 'Spiegazione' },
    ] },
    { id: 'math', subject: 'Matematica', topic: 'Equazioni', title: 'Equazioni lineari', blocks: [
      { type: 'paragraph', text: 'Calcolo della soluzione.' },
    ] },
  ];
  const index = indexReviewLessons(lessons);
  assert.deepEqual(findReviewLessons(index, '  RETTILINEO  velocita ').map(item => item.id), ['physics']);
  assert.deepEqual(findReviewLessons(index, 'soluzione matematica').map(item => item.id), ['math']);
  assert.deepEqual(findReviewLessons(index, 'velocita', 'Matematica'), []);
  assert.deepEqual(findReviewLessons(index, '', 'Matematica').map(item => item.id), ['math']);
  assert.deepEqual(findReviewLessons(index, 'fuorviante'), []);
  assert.deepEqual(findReviewLessons(index, 'inesistente'), []);
  const ranked = indexReviewLessons([
    { ...lessons[0], id: 'content', blocks: [{ type: 'paragraph', text: 'Le equazioni del moto.' }] },
    lessons[1],
  ]);
  assert.deepEqual(findReviewLessons(ranked, 'equazioni').map(item => item.id), ['math', 'content']);
});

test('il catalogo può crescere oltre cento lezioni mantenendo un limite esplicito', () => {
  const makeCatalog = count => ({
    version: 2,
    documents: Array.from({ length: count }, (_, index) => ({
      id: `lesson-${index}`, title: `Lezione ${index}`, subject: 'Matematica',
      blocks: [{ type: 'paragraph', text: 'Contenuto.' }],
    })),
  });
  assert.equal(parseReviewCatalog(makeCatalog(150)).length, 150);
  assert.equal(parseReviewCatalog(makeCatalog(1000)).length, 1000);
  assert.throws(() => parseReviewCatalog(makeCatalog(1001)));
});
