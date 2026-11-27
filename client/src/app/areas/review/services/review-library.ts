import type { ReviewDocument, ReviewDocumentDraft } from './review.models.ts';
import { parseReviewDocument, parseReviewDocumentDraft } from './review.models.ts';

export function parseReviewLibrary(serialized: string): { documents: ReviewDocument[]; migrated: boolean } {
  const value: unknown = JSON.parse(serialized);
  if (!isRecord(value) || !Array.isArray(value['documents']) && !Array.isArray(value['cards'])) {
    throw new Error('Invalid review library');
  }
  const documents = value['version'] === 2 && Array.isArray(value['documents'])
    ? value['documents'].map(parseReviewDocument)
    : value['version'] === 1 && Array.isArray(value['cards'])
      ? value['cards'].map(migrateCard)
      : null;
  if (!documents || new Set(documents.map(document => document.id)).size !== documents.length) {
    throw new Error('Invalid or duplicate review documents');
  }
  return { documents, migrated: value['version'] === 1 };
}

export function createReviewDocuments(
  drafts: ReviewDocumentDraft[],
  now: number,
  createId: () => string = () => crypto.randomUUID(),
): ReviewDocument[] {
  if (!drafts.length) throw new Error('Cannot import an empty document collection');
  return drafts.map(draft => ({
    ...parseReviewDocumentDraft(draft), id: createId(), createdAt: now, updatedAt: now,
    dueAt: now, reviews: 0, intervalDays: 0,
  }));
}

function migrateCard(value: unknown): ReviewDocument {
  if (!isRecord(value) || typeof value['id'] !== 'string' || typeof value['title'] !== 'string'
    || typeof value['subject'] !== 'string' || typeof value['kind'] !== 'string'
    || typeof value['prompt'] !== 'string' || typeof value['createdAt'] !== 'number'
    || typeof value['dueAt'] !== 'number' || typeof value['reviews'] !== 'number'
    || typeof value['intervalDays'] !== 'number') {
    throw new Error('Invalid legacy review material');
  }
  let blocks: unknown[];
  if (value['kind'] === 'flashcard' && typeof value['answer'] === 'string') {
    blocks = [
      { type: 'heading', text: value['prompt'] },
      { type: 'paragraph', text: value['answer'] },
    ];
  } else if (value['kind'] === 'mindmap' && Array.isArray(value['concepts'])) {
    blocks = [
      { type: 'heading', text: value['prompt'] },
      { type: 'mindmap', central: value['prompt'], concepts: value['concepts'] },
    ];
  } else if (value['kind'] === 'chart' && Array.isArray(value['points'])) {
    blocks = [
      { type: 'heading', text: value['prompt'] },
      { type: 'chart', title: value['prompt'], points: value['points'] },
    ];
  } else {
    throw new Error('Unsupported legacy review material');
  }
  const draft = parseReviewDocumentDraft({
    title: value['title'], subject: value['subject'], blocks,
  });
  if (!value['id'].trim() || !Number.isFinite(value['createdAt']) || !Number.isFinite(value['dueAt'])
    || !Number.isInteger(value['reviews']) || value['reviews'] < 0
    || !Number.isInteger(value['intervalDays']) || value['intervalDays'] < 0) {
    throw new Error('Invalid legacy review schedule');
  }
  return {
    ...draft, id: value['id'], createdAt: value['createdAt'], updatedAt: value['createdAt'],
    dueAt: value['dueAt'], reviews: value['reviews'], intervalDays: value['intervalDays'],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
