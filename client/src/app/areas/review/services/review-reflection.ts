export interface ReflectionBlock {
  type: 'reflection';
  question: string;
  answer: string;
}

export function parseReflection(value: Record<string, unknown>): ReflectionBlock {
  const { question, answer } = value;
  if (typeof question !== 'string' || !question.trim() || question.length > 500
    || typeof answer !== 'string' || !answer.trim() || answer.length > 2300) {
    throw new Error('Invalid reflection block');
  }
  return { type: 'reflection', question: question.trim(), answer: answer.trim() };
}
