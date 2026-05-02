// Tiny block-level markdown parser for legal documents.
// Supports: H1/H2/H3, paragraphs, bullet lists, ordered lists, tables, blockquotes,
// horizontal rules, and inline **bold** + `code` + [text](url).
//
// Intentionally minimal — these documents are authored by us, so we control the syntax.

export type InlineSpan =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'code'; text: string }
  | { type: 'link'; text: string; href: string };

export type Block =
  | { type: 'h1'; text: string; id: string }
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string; id: string }
  | { type: 'p'; spans: InlineSpan[] }
  | { type: 'ul'; items: InlineSpan[][] }
  | { type: 'ol'; items: InlineSpan[][] }
  | { type: 'blockquote'; spans: InlineSpan[] }
  | { type: 'table'; header: string[]; rows: string[][] }
  | { type: 'hr' };

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');

export function parseInline(line: string): InlineSpan[] {
  const spans: InlineSpan[] = [];
  let i = 0;
  let buf = '';
  const flush = () => {
    if (buf) {
      spans.push({ type: 'text', text: buf });
      buf = '';
    }
  };
  while (i < line.length) {
    if (line[i] === '*' && line[i + 1] === '*') {
      const end = line.indexOf('**', i + 2);
      if (end !== -1) {
        flush();
        spans.push({ type: 'bold', text: line.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    if (line[i] === '`') {
      const end = line.indexOf('`', i + 1);
      if (end !== -1) {
        flush();
        spans.push({ type: 'code', text: line.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (line[i] === '[') {
      const close = line.indexOf(']', i + 1);
      if (close !== -1 && line[close + 1] === '(') {
        const urlEnd = line.indexOf(')', close + 2);
        if (urlEnd !== -1) {
          flush();
          spans.push({
            type: 'link',
            text: line.slice(i + 1, close),
            href: line.slice(close + 2, urlEnd),
          });
          i = urlEnd + 1;
          continue;
        }
      }
    }
    buf += line[i];
    i += 1;
  }
  flush();
  return spans;
}

export function parseMarkdown(md: string): Block[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  const isTableSep = (s: string) =>
    /^\s*\|?\s*[:|\-\s]+\|[:|\-\s|]*\|?\s*$/.test(s) && s.includes('-');
  const splitRow = (s: string) =>
    s
      .replace(/^\s*\|/, '')
      .replace(/\|\s*$/, '')
      .split('|')
      .map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (/^---+\s*$/.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length as 1 | 2 | 3;
      const text = h[2].trim();
      blocks.push({ type: `h${level}` as 'h1' | 'h2' | 'h3', text, id: slug(text) });
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      const txt: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        txt.push(lines[i].slice(2));
        i += 1;
      }
      blocks.push({ type: 'blockquote', spans: parseInline(txt.join(' ')) });
      continue;
    }

    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', header, rows });
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: InlineSpan[][] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(parseInline(lines[i].replace(/^\s*[-*]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: InlineSpan[][] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(parseInline(lines[i].replace(/^\s*\d+\.\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines: string[] = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^---+\s*$/.test(lines[i]) &&
      !lines[i].startsWith('> ') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]))
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'p', spans: parseInline(paraLines.join(' ')) });
  }

  return blocks;
}

export function plainText(spans: InlineSpan[]): string {
  return spans.map((s) => s.text).join('');
}
