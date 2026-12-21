const tags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'strong', 'em', 'br',
  'a', 'ul', 'ol', 'img', 'table', 'form', 'textarea', 'select', 'button',
  'header', 'nav', 'section', 'article', 'footer', 'div'] as const;

export type HtmlExampleTag = typeof tags[number];
export interface HtmlExample {
  tag: HtmlExampleTag;
  text: string;
  detail?: string;
  note: string;
}
export interface HtmlExamplesBlock {
  type: 'html-examples';
  examples: HtmlExample[];
}

export function parseHtmlExamples(value: Record<string, unknown>): HtmlExamplesBlock {
  if (!Array.isArray(value['examples']) || !value['examples'].length || value['examples'].length > 10) {
    throw new Error('Invalid HTML examples block');
  }
  const examples = value['examples'].map((entry: unknown): HtmlExample => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error('Invalid HTML example');
    const { tag, text, detail, note } = entry as Record<string, unknown>;
    const exampleTag = tags.find(item => item === tag);
    if (!exampleTag
      || typeof text !== 'string' || !text.trim() || text.length > 200
      || typeof note !== 'string' || !note.trim() || note.length > 500
      || detail !== undefined && (typeof detail !== 'string' || !detail.trim() || detail.length > 200)
      || ['ul', 'ol', 'table', 'select', 'br'].includes(exampleTag) && detail === undefined) {
      throw new Error('Invalid HTML example');
    }
    return { tag: exampleTag, text: text.trim(), note: note.trim(),
      ...(typeof detail === 'string' ? { detail: detail.trim() } : {}) };
  });
  return { type: 'html-examples', examples };
}

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function htmlExampleCode(example: HtmlExample, id = 'example-field'): string {
  const text = escapeHtml(example.text);
  const detail = escapeHtml(example.detail ?? '');
  const fieldId = escapeHtml(id);
  switch (example.tag) {
    case 'br': return `<p>${text}<br>${detail}</p>`;
    case 'a': return `<a href="#contatti">${text}</a>`;
    case 'ul':
    case 'ol': return `<${example.tag}>\n  <li>${text}</li>\n  <li>${detail}</li>\n</${example.tag}>`;
    case 'img': return `<img src="/review-assets/subject-computer-science.svg" alt="${text}">`;
    case 'table': return `<table>\n  <tr><th scope="col">${text}</th></tr>\n  <tr><td>${detail}</td></tr>\n</table>`;
    case 'form': return `<form>\n  <label for="${fieldId}">${text}</label>\n  <input id="${fieldId}" name="email" type="email" required>\n</form>`;
    case 'textarea': return `<label for="${fieldId}">${text}</label>\n<textarea id="${fieldId}" name="note"></textarea>`;
    case 'select': return `<label for="${fieldId}">${text}</label>\n<select id="${fieldId}" name="choice">\n  <option>${detail}</option>\n</select>`;
    case 'button': return `<button type="button">${text}</button>`;
    default: return `<${example.tag}>${text}</${example.tag}>`;
  }
}
