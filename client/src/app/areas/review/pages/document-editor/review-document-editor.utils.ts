import type { ReviewBlock, ReviewPoint } from '../../services/review.models';

export interface ReviewChartBar {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  value: number;
}

export function reviewImageError(file: File): string | null {
  if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
    return 'reviewEditor.imageFormat';
  }
  return file.size > 1024 * 1024 ? 'reviewEditor.imageSize' : null;
}

export function reviewPointsText(block: Extract<ReviewBlock, { type: 'chart' }>): string {
  return block.points.map(point => `${point.label}: ${point.value}`).join('\n');
}

export function reviewChartBars(block: Extract<ReviewBlock, { type: 'chart' }>): ReviewChartBar[] {
  const points = block.points.filter(point => Number.isFinite(point.value) && point.value >= 0);
  const maximum = Math.max(1, ...points.map(point => point.value));
  const slot = points.length ? 480 / points.length : 0;
  return points.map((point, index) => {
    const height = point.value ? Math.max(3, point.value / maximum * 135) : 0;
    const width = Math.min(48, slot * 0.62);
    return {
      x: 20 + index * slot + (slot - width) / 2, y: 175 - height, width, height,
      label: point.label.length > 10 ? `${point.label.slice(0, 9)}…` : point.label,
      value: point.value,
    };
  });
}

export function parseReviewPoints(value: string): ReviewPoint[] {
  return value.split(/\r?\n/).map(row => row.trim()).filter(Boolean).map(row => {
    const separator = row.lastIndexOf(':');
    const label = separator > 0 ? row.slice(0, separator).trim() : '';
    const rawValue = separator > 0 ? row.slice(separator + 1).trim() : '';
    return { label, value: rawValue ? Number(rawValue) : Number.NaN };
  });
}

export function reviewEventValue(event: Event): string {
  return event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement
    ? event.target.value : '';
}

export function readReviewImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result) : reject(new Error('Image did not produce a data URL'));
    reader.onerror = () => reject(reader.error ?? new Error('Image could not be read'));
    reader.readAsDataURL(file);
  });
}
