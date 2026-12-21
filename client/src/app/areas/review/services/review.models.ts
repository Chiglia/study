import { parseReflection, type ReflectionBlock } from './review-reflection.ts';
import { parseFillBlank, type FillBlankBlock } from './review-fill-blank.ts';
import { parseHtmlExamples, type HtmlExamplesBlock } from './review-html-examples.ts';

export interface ReviewPoint {
  label: string;
  value: number;
}
export interface ParagraphBlock {
  type: 'paragraph';
  text: string;
}
export interface HeadingBlock {
  type: 'heading';
  text: string;
}
export interface ImageBlock {
  type: 'image';
  src: string;
  alt: string;
}
export interface MindMapBlock {
  type: 'mindmap';
  central: string;
  concepts: string[];
}
export interface ChartBlock {
  type: 'chart';
  title: string;
  points: ReviewPoint[];
}

export interface ExerciseBlock {
  type: 'exercise';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type ReviewBlock = ParagraphBlock | HeadingBlock | ImageBlock | MindMapBlock | ChartBlock | ExerciseBlock | ReflectionBlock | FillBlankBlock | HtmlExamplesBlock;

export interface ReviewDocumentDraft {
  title: string;
  subject: string;
  blocks: ReviewBlock[];
}

export interface ReviewDocument extends ReviewDocumentDraft {
  id: string;
  createdAt: number;
  updatedAt: number;
  dueAt: number;
  reviews: number;
  intervalDays: number;
}

export interface ReviewScheduleState {
  dueAt: number;
  reviews: number;
  intervalDays: number;
}

export function parseReviewDocumentDraft(value: unknown): ReviewDocumentDraft {
  if (!isRecord(value) || !isString(value['title']) || !value['title'].trim()
    || value['title'].trim().length > 100 || !isString(value['subject'])
    || value['subject'].length > 60 || !Array.isArray(value['blocks'])
    || value['blocks'].length < 1 || value['blocks'].length > 100) {
    throw new Error('Invalid review document');
  }
  const blocks = value['blocks'].map(parseBlock);
  const imageSize = blocks.reduce((total, block) => total + (block.type === 'image' ? block.src.length : 0), 0);
  const textSize = blocks.reduce((total, block) => total + (
    block.type === 'paragraph' || block.type === 'heading' ? block.text.length
      : block.type === 'exercise'
        ? block.question.length + block.options.join('').length + block.explanation.length
        : block.type === 'reflection' ? block.question.length + block.answer.length
        : block.type === 'fill-blank' ? block.question.length + block.before.length + block.after.length
          + block.answers.join('').length + block.explanation.length
        : block.type === 'html-examples' ? block.examples.reduce((sum, item) =>
          sum + item.text.length + (item.detail?.length ?? 0) + item.note.length, 0) : 0), 0);
  if (imageSize > 2800000 || textSize > 250000) throw new Error('Review document is too large');
  return { title: value['title'].trim(), subject: value['subject'].trim(), blocks };
}

export function parseReviewDocument(value: unknown): ReviewDocument {
  const draft = parseReviewDocumentDraft(value);
  if (!isRecord(value) || !isString(value['id']) || !value['id'].trim()
    || !isNumber(value['createdAt']) || !isNumber(value['updatedAt']) || !isNumber(value['dueAt'])
    || !isNumber(value['reviews']) || value['reviews'] < 0 || !Number.isInteger(value['reviews'])
    || !isNumber(value['intervalDays']) || value['intervalDays'] < 0
    || !Number.isInteger(value['intervalDays'])) {
    throw new Error('Invalid saved review document');
  }
  return {
    ...draft, id: value['id'], createdAt: value['createdAt'], updatedAt: value['updatedAt'],
    dueAt: value['dueAt'], reviews: value['reviews'], intervalDays: value['intervalDays'],
  };
}

export function scheduleReview(document: ReviewDocument, remembered: boolean, now: number): ReviewDocument {
  return { ...document, ...scheduleReviewProgress(document, remembered, now) };
}

export function scheduleReviewProgress(
  progress: ReviewScheduleState, remembered: boolean, now: number,
): ReviewScheduleState {
  const intervalDays = remembered
    ? progress.reviews === 0 ? 1 : Math.min(Math.max(1, progress.intervalDays) * 2, 30)
    : 0;
  return {
    reviews: progress.reviews + 1, intervalDays,
    dueAt: now + (remembered ? intervalDays * 86400000 : 10 * 60000),
  };
}

function parseBlock(value: unknown): ReviewBlock {
  if (!isRecord(value) || !isString(value['type'])) throw new Error('Invalid document block');
  if (value['type'] === 'reflection') return parseReflection(value);
  if (value['type'] === 'fill-blank') return parseFillBlank(value);
  if (value['type'] === 'html-examples') return parseHtmlExamples(value);
  if (value['type'] === 'paragraph' || value['type'] === 'heading') {
    if (!isString(value['text']) || value['text'].length > 100000) throw new Error('Invalid text block');
    return { type: value['type'], text: value['text'] };
  }
  if (value['type'] === 'image') {
    const embeddedImage = isString(value['src'])
      && /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value['src']);
    const lessonIllustration = isString(value['src'])
      && /^\/review-assets\/[a-z0-9-]+\.svg$/.test(value['src']);
    if (!isString(value['src']) || value['src'].length > 1400000
      || !embeddedImage && !lessonIllustration
      || !isString(value['alt']) || !value['alt'].trim() || value['alt'].length > 300) {
      throw new Error('Invalid image block');
    }
    return { type: 'image', src: value['src'], alt: value['alt'].trim() };
  }
  if (value['type'] === 'mindmap') {
    if (!isString(value['central']) || !value['central'].trim() || value['central'].length > 500
      || !isStringArray(value['concepts']) || value['concepts'].length < 2
      || value['concepts'].length > 30 || value['concepts'].some(item => !item.trim())) {
      throw new Error('Invalid concept map block');
    }
    return {
      type: 'mindmap', central: value['central'].trim(),
      concepts: value['concepts'].map(item => item.trim()),
    };
  }
  if (value['type'] === 'chart') {
    if (!isString(value['title']) || !value['title'].trim() || value['title'].length > 500
      || !isReviewPoints(value['points']) || value['points'].length < 2
      || value['points'].length > 20 || value['points'].some(point => !point.label.trim())) {
      throw new Error('Invalid chart block');
    }
    return {
      type: 'chart', title: value['title'].trim(),
      points: value['points'].map(point => ({ label: point.label.trim(), value: point.value })),
    };
  }
  if (value['type'] === 'exercise') {
    const question = value['question'];
    const options = value['options'];
    const correctIndex = value['correctIndex'];
    const explanation = value['explanation'];
    if (!isString(question) || !question.trim() || question.length > 500
      || !isStringArray(options) || options.length < 2 || options.length > 6
      || options.some(option => !option.trim() || option.length > 300)
      || !isNumber(correctIndex) || !Number.isInteger(correctIndex)
      || correctIndex < 0 || correctIndex >= options.length
      || !isString(explanation) || !explanation.trim() || explanation.length > 2000) {
      throw new Error('Invalid exercise block');
    }
    return {
      type: 'exercise', question: question.trim(), options: options.map(option => option.trim()),
      correctIndex, explanation: explanation.trim(),
    };
  }
  throw new Error('Unsupported document block');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isReviewPoints(value: unknown): value is ReviewPoint[] {
  return Array.isArray(value) && value.every(point =>
    isRecord(point) && isString(point['label']) && isNumber(point['value']) && point['value'] >= 0);
}
