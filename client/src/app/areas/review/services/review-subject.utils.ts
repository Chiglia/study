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

export function reviewSubjectArtwork(subject: string): string {
  const artwork: Record<string, string> = {
    'pi pi-globe': 'geography',
    'pi pi-sitemap': 'biology',
    'pi pi-code': 'computer-science',
    'pi pi-calculator': 'mathematics',
    'pi pi-bolt': 'physics',
    'pi pi-sparkles': 'chemistry',
  };
  return `review-assets/subject-${artwork[reviewSubjectIcon(subject)] ?? 'general'}.svg`;
}
