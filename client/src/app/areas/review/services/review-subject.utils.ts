export function reviewSubjectIcon(subject: string): string {
  const normalized = subject.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  if (normalized.includes('matemat') || normalized.includes('mathemat')) return 'pi pi-calculator';
  if (normalized.includes('fisic') || normalized.includes('physics')) return 'pi pi-bolt';
  if (normalized.includes('chimic') || normalized.includes('chem')) return 'pi pi-sparkles';
  if (normalized.includes('informatic') || normalized.includes('computer science')) return 'pi pi-code';
  if (normalized.includes('biolog')) return 'pi pi-sitemap';
  if (normalized.includes('storia')) return 'pi pi-book';
  if (normalized.includes('geograf') || normalized.includes('geograph') || normalized.includes('terra')) return 'pi pi-globe';
  if (normalized.includes('astronom')) return 'pi pi-star';
  return 'pi pi-lightbulb';
}

type SubjectKey = 'geography' | 'biology' | 'computer-science' | 'mathematics' | 'physics' | 'chemistry' | 'general';

const subjectKeys: Record<string, SubjectKey> = {
  'pi pi-globe': 'geography',
  'pi pi-sitemap': 'biology',
  'pi pi-code': 'computer-science',
  'pi pi-calculator': 'mathematics',
  'pi pi-bolt': 'physics',
  'pi pi-sparkles': 'chemistry',
};

const subjectColors: Record<SubjectKey, { accent: string; shade: string }> = {
  geography: { accent: '#285e55', shade: '#153c39' },
  biology: { accent: '#356647', shade: '#1e4332' },
  'computer-science': { accent: '#464f83', shade: '#292f59' },
  mathematics: { accent: '#784577', shade: '#4c3055' },
  physics: { accent: '#3e568a', shade: '#26385e' },
  chemistry: { accent: '#86524f', shade: '#553637' },
  general: { accent: '#654b85', shade: '#392b50' },
};

export function reviewSubjectTheme(subject: string): { key: SubjectKey; accent: string; shade: string } {
  const key = subjectKeys[reviewSubjectIcon(subject)] ?? 'general';
  return { key, ...subjectColors[key] };
}

export function reviewSubjectArtwork(subject: string): string {
  return `review-assets/subject-${reviewSubjectTheme(subject).key}.svg`;
}
