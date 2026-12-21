export interface FillBlankBlock {
  type: 'fill-blank';
  question: string;
  before: string;
  after: string;
  answers: string[];
  explanation: string;
}

export function parseFillBlank(value: Record<string, unknown>): FillBlankBlock {
  const { question, before, after, answers, explanation } = value;
  if (typeof question !== 'string' || !question.trim() || question.length > 500
    || typeof before !== 'string' || before.length > 1000
    || typeof after !== 'string' || after.length > 1000
    || !Array.isArray(answers) || answers.length < 1 || answers.length > 6
    || answers.some(answer => typeof answer !== 'string' || !answer.trim() || answer.length > 100)
    || typeof explanation !== 'string' || !explanation.trim() || explanation.length > 2000) {
    throw new Error('Invalid fill-in-the-blank block');
  }
  return { type: 'fill-blank', question: question.trim(), before, after,
    answers: answers.map(answer => answer.trim()), explanation: explanation.trim() };
}

export function matchesFillBlank(value: string, answers: string[]): boolean {
  const normalized = value.trim().toLowerCase();
  return normalized.length > 0 && answers.some(answer => answer.trim().toLowerCase() === normalized);
}
