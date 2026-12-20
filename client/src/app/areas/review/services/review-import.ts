import type { ReviewDocumentDraft } from './review.models.ts';
import { parseReviewDocumentDraft } from './review.models.ts';

export interface ReviewPreset extends ReviewDocumentDraft {
  id: string;
  subjectId: string;
  topic: string;
  testId?: string;
}

export function parseReviewFile(raw: string): ReviewDocumentDraft[] {
  const value: unknown = JSON.parse(raw);
  if (isRecord(value) && value['version'] === 2 && Array.isArray(value['documents'])) {
    return parseDocuments(value['documents']);
  }
  if (isRecord(value) && value['version'] === 1 && Array.isArray(value['materials'])) {
    return parseDocuments(value['materials'].map(migrateMaterial));
  }
  throw new Error('Invalid review file');
}

export function parseReviewCatalog(value: unknown, language = 'it'): ReviewPreset[] {
  if (!isRecord(value) || value['version'] !== 2 || !Array.isArray(value['documents'])
    || !value['documents'].length || value['documents'].length > 1000) {
    throw new Error('Invalid review catalog');
  }
  const presets = value['documents'].map((item: unknown): ReviewPreset => {
    if (!isRecord(item) || typeof item['id'] !== 'string' || !item['id'].trim()
      || item['subjectId'] !== undefined && (typeof item['subjectId'] !== 'string'
        || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item['subjectId']))
      || item['topic'] !== undefined && (typeof item['topic'] !== 'string'
        || !item['topic'].trim() || item['topic'].length > 60)
      || item['testId'] !== undefined && (typeof item['testId'] !== 'string'
        || !item['testId'].trim() || item['testId'].length > 100)) {
      throw new Error('Invalid review catalog item');
    }
    const translations = item['translations'];
    const translation = language === 'it' || !isRecord(translations)
      ? undefined
      : translations[language];
    if (translation !== undefined && !isRecord(translation)) {
      throw new Error('Invalid review catalog translation');
    }
    const localizedItem = translation ? { ...item, ...translation } : item;
    if (localizedItem['topic'] !== undefined && (typeof localizedItem['topic'] !== 'string'
      || !localizedItem['topic'].trim() || localizedItem['topic'].length > 60)) {
      throw new Error('Invalid review catalog translation');
    }
    const draft = parseReviewDocumentDraft(localizedItem);
    return {
      ...draft, id: item['id'].trim(), subjectId: typeof item['subjectId'] === 'string'
        ? item['subjectId'] : legacySubjectId(item['subject']),
      topic: typeof localizedItem['topic'] === 'string' ? localizedItem['topic'].trim() : draft.title,
      ...(typeof item['testId'] === 'string' ? { testId: item['testId'].trim() } : {}),
    };
  });
  if (new Set(presets.map(item => item.id)).size !== presets.length) {
    throw new Error('Duplicate review preset id');
  }
  const subjects = new Map<string, string>();
  for (const preset of presets) {
    const name = subjects.get(preset.subjectId);
    if (name !== undefined && name !== preset.subject) throw new Error('Conflicting review subject id');
    subjects.set(preset.subjectId, preset.subject);
  }
  return presets;
}

function legacySubjectId(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Invalid review subject');
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'general';
}

function parseDocuments(values: unknown[]): ReviewDocumentDraft[] {
  if (!values.length || values.length > 100) throw new Error('Invalid review documents');
  return values.map(parseReviewDocumentDraft);
}

function migrateMaterial(value: unknown): ReviewDocumentDraft {
  if (!isRecord(value) || typeof value['kind'] !== 'string'
    || typeof value['prompt'] !== 'string') throw new Error('Invalid legacy material');
  let blocks: unknown[];
  if (value['kind'] === 'flashcard' && typeof value['answer'] === 'string') {
    blocks = [{ type: 'heading', text: value['prompt'] }, { type: 'paragraph', text: value['answer'] }];
  } else if (value['kind'] === 'mindmap') {
    blocks = [
      { type: 'heading', text: value['prompt'] },
      { type: 'mindmap', central: value['prompt'], concepts: value['concepts'] },
    ];
  } else if (value['kind'] === 'chart') {
    blocks = [
      { type: 'heading', text: value['prompt'] },
      { type: 'chart', title: value['prompt'], points: value['points'] },
    ];
  } else {
    throw new Error('Unsupported legacy material');
  }
  return parseReviewDocumentDraft({ title: value['title'], subject: value['subject'], blocks });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
