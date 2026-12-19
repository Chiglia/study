import type { QuizLibrary } from './quiz.models';
import { saveCollection, updateCollection } from './quiz-library.ts';

export function mergeTests(
  library: QuizLibrary, sourceIds: string[], name: string, deleteSources: boolean,
  createId: () => string = () => crypto.randomUUID(),
): QuizLibrary {
  if (sourceIds.length < 2 || new Set(sourceIds).size !== sourceIds.length) {
    throw new Error('Seleziona almeno due test diversi.');
  }
  const sources = sourceIds.map(id => {
    const source = library.collections.find(item => item.id === id);
    if (!source) throw new Error('Il test non esiste.');
    return source;
  });
  const id = createId();
  if (!id || library.collections.some(item => item.id === id)) {
    throw new Error('Identificativo del test gia presente.');
  }
  const questionIds = new Set<string>();
  const questions = sources.flatMap(source => source.questions.map(question => {
    const questionId = createId();
    if (!questionId || questionIds.has(questionId)) {
      throw new Error('Identificativo della domanda gia presente.');
    }
    questionIds.add(questionId);
    return { ...question, id: questionId, options: [...question.options] };
  }));
  const sourceName = sources[0].name.toLocaleLowerCase();
  const sameAsSource = name.trim().toLocaleLowerCase() === sourceName;
  const nameCheckLibrary = sameAsSource
    ? { ...library, collections: library.collections.filter(item => item.name.toLocaleLowerCase() !== sourceName) }
    : library;
  const created = saveCollection(nameCheckLibrary, id, name);
  const collection = created.collections.find(item => item.id === id);
  if (!collection) throw new Error('Il test non esiste.');
  const merged = updateCollection({
    ...library, activeId: id, collections: [...library.collections, collection],
  }, { questions });
  return deleteSources
    ? { ...merged, collections: merged.collections.filter(item => !sourceIds.includes(item.id)) }
    : merged;
}
