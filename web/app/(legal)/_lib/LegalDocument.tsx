// Server Component renderer for long-form legal markdown.
// Reads the canonical policy file from the repo root and renders it with
// the shared markdown parser.

import fs from 'node:fs';
import path from 'node:path';
import { parseMarkdown, type Block, type InlineSpan } from './markdown';

interface Props {
  /** Path to a markdown file under the repo root, e.g. "policies/privacy-policy-ko.md". */
  file: string;
  /** Display title shown above the document. */
  title: string;
}

function findPolicyPath(rel: string): string {
  // walk up from cwd looking for the file (works in dev + Vercel build)
  let dir = process.cwd();
  for (let i = 0; i < 6; i += 1) {
    const candidate = path.join(dir, rel);
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  // fallback — let fs throw a clear error
  return path.join(process.cwd(), rel);
}

function renderSpans(spans: InlineSpan[]) {
  return spans.map((s, i) => {
    if (s.type === 'bold') return <strong key={i}>{s.text}</strong>;
    if (s.type === 'code')
      return (
        <code key={i} className="px-1 py-0.5 bg-slate-100 rounded text-[0.85em]">
          {s.text}
        </code>
      );
    if (s.type === 'link')
      return (
        <a
          key={i}
          href={s.href}
          target={s.href.startsWith('http') ? '_blank' : undefined}
          rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="text-[--color-brand-700] underline hover:text-[--color-brand-800]"
        >
          {s.text}
        </a>
      );
    return <span key={i}>{s.text}</span>;
  });
}

function renderBlock(block: Block, key: number) {
  switch (block.type) {
    case 'h1':
      return (
        <h1 key={key} id={block.id}>
          {block.text}
        </h1>
      );
    case 'h2':
      return (
        <h2 key={key} id={block.id} className="scroll-mt-24">
          {block.text}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={key} id={block.id} className="scroll-mt-24">
          {block.text}
        </h3>
      );
    case 'p':
      return <p key={key}>{renderSpans(block.spans)}</p>;
    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="border-l-4 border-amber-300 bg-amber-50/40 px-4 py-2 text-slate-700"
        >
          {renderSpans(block.spans)}
        </blockquote>
      );
    case 'ul':
      return (
        <ul key={key}>
          {block.items.map((item, i) => (
            <li key={i}>{renderSpans(item)}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key}>
          {block.items.map((item, i) => (
            <li key={i}>{renderSpans(item)}</li>
          ))}
        </ol>
      );
    case 'table':
      return (
        <div key={key} className="not-prose overflow-x-auto my-4">
          <table className="min-w-full text-sm border border-slate-200 rounded-lg">
            <thead className="bg-slate-50">
              <tr>
                {block.header.map((c, i) => (
                  <th
                    key={i}
                    className="px-4 py-2 text-left font-semibold text-slate-700 border-b"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {block.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((c, ci) => (
                    <td key={ci} className="px-4 py-2 align-top text-slate-700">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'hr':
      return <hr key={key} className="my-8 border-slate-200" />;
    default:
      return null;
  }
}

export default function LegalDocument({ file, title }: Props) {
  const md = fs.readFileSync(findPolicyPath(file), 'utf8');
  const blocks = parseMarkdown(md);

  // Strip the original H1 (we render `title` as the page heading via layout context).
  const body = blocks.filter((b) => b.type !== 'h1');

  return (
    <article className="prose prose-slate max-w-none" lang="ko">
      <h1>{title}</h1>
      {body.map((b, i) => renderBlock(b, i))}
    </article>
  );
}
