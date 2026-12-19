import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeTests } from '../src/app/areas/test/services/merge-tests.ts';
import { activeCollection, emptyLibrary, parseLibrary, saveCollection, updateCollection } from '../src/app/areas/test/services/quiz-library.ts';
import { createSession } from '../src/app/areas/test/services/quiz-state.ts';

const question = { id: 'shared', text: 'Una domanda', options: ['A', 'B'], correct: 0, category: 'Generale' };

function libraryWithTests() {
  let library = saveCollection(emptyLibrary(), 'a', 'Algebra');
  library = updateCollection(library, { questions: [question], session: createSession([question]) });
  library = saveCollection(library, 'b', 'Biologia');
  library = updateCollection(library, { questions: [{ ...question, text: 'Altra domanda' }] });
  return saveCollection(library, 'c', 'Chimica');
}

function ids(...values) {
  return () => values.shift();
}

test('unisce più test mantenendo originali e domande con identificativi distinti', () => {
  const library = libraryWithTests();
  const merged = mergeTests(library, ['a', 'b', 'c'], 'Unione', false, ids('new', 'q1', 'q2'));
  assert.deepEqual(merged.collections.slice(0, 3), library.collections);
  assert.deepEqual(activeCollection(merged).questions.map(q => [q.id, q.text]), [
    ['q1', 'Una domanda'], ['q2', 'Altra domanda'],
  ]);
  assert.equal(activeCollection(merged).session, null);
  assert.deepEqual(activeCollection(merged).results, []);
  assert.deepEqual(parseLibrary(JSON.stringify(merged)), merged);
});

test('elimina solo i test selezionati quando richiesto', () => {
  const merged = mergeTests(libraryWithTests(), ['a', 'b'], 'Unione', true, ids('new', 'q1', 'q2'));
  assert.deepEqual(merged.collections.map(item => item.id), ['c', 'new']);
  assert.equal(merged.activeId, 'new');
  assert.deepEqual(parseLibrary(JSON.stringify(merged)), merged);
});

test('consente il nome del test di partenza anche conservando gli originali', () => {
  const library = libraryWithTests();
  const merged = mergeTests(library, ['a', 'b'], 'Algebra', false, ids('new', 'q1', 'q2'));
  assert.deepEqual(merged.collections.map(item => item.name), ['Algebra', 'Biologia', 'Chimica', 'Algebra']);
  assert.equal(saveCollection(merged, 'new', 'Algebra').activeId, 'new');
  const repeated = mergeTests(merged, ['a', 'c'], 'Algebra', true, ids('newer', 'q3'));
  assert.equal(activeCollection(repeated).name, 'Algebra');
  assert.deepEqual(parseLibrary(JSON.stringify(repeated)), repeated);
});

test('rifiuta selezioni, nomi e identificativi non validi senza modificare gli originali', () => {
  const library = libraryWithTests();
  const before = structuredClone(library);
  for (const [sources, name, createId] of [
    [['a'], 'Unione', ids('new')],
    [['a', 'a'], 'Unione', ids('new')],
    [['a', 'missing'], 'Unione', ids('new')],
    [['a', 'b'], 'Biologia', ids('new', 'q1', 'q2')],
    [['a', 'b'], '', ids('new', 'q1', 'q2')],
    [['a', 'b'], 'Unione', ids('a')],
    [['a', 'b'], 'Unione', ids('new', 'q1', 'q1')],
  ]) {
    assert.throws(() => mergeTests(library, sources, name, true, createId));
    assert.deepEqual(library, before);
  }
});
