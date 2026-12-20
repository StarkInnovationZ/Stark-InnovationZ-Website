/* Formatting for project intros and step text written in the admin page. */
import { Fragment, type ReactNode } from 'react';

/* ── image links ── */
function driveId(url: string): string | null {
  const m = url.match(/\/file\/d\/([\w-]{20,})/) || url.match(/[?&]id=([\w-]{20,})/) || url.match(/\/d\/([\w-]{20,})/);
  return m ? m[1] : null;
}
/* a line that is only a picture link: Drive photo, Drive thumbnail, or a direct image file */
function imageFromLine(line: string): string | null {
  const v = line.trim();
  if (!/^https?:\/\/\S+$/.test(v)) return null;
  if (/drive\.google\.com\/(file\/d\/|open\?id=|uc\?|thumbnail\?)/.test(v)) {
    const id = driveId(v);
    return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1600` : null;
  }
  if (/\.(png|jpe?g|webp|gif|avif)(\?\S*)?$/i.test(v) || /googleusercontent\.com\//.test(v)) return v;
  return null;
}

/* ── inline text: **bold** and bare links. Built as React nodes, never as HTML. ── */
function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|(https?:\/\/[^\s<>()]+[^\s<>().,!?;:'"])/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(<strong key={`${keyBase}-b${k++}`} style={{ color: 'var(--text)' }}>{m[1]}</strong>);
    else out.push(
      <a key={`${keyBase}-a${k++}`} href={m[2]} target="_blank" rel="noopener noreferrer"
        className="underline underline-offset-2 hover:opacity-80" style={{ color: 'var(--orange)', wordBreak: 'break-word' }}>
        {m[2]}
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const withBreaks = (lines: string[], key: string) =>
  lines.map((l, i) => <Fragment key={`${key}-${i}`}>{i > 0 && <br />}{inline(l, `${key}-${i}`)}</Fragment>);

/* Blank line = new block. "## " / "### " headings, "- " bullets, "1. " numbered steps,
   a picture link alone on a line = image, anything else = paragraph. */
export function renderContent(content: string): ReactNode[] {
  const blocks = content.replace(/\r\n/g, '\n').split(/\n\s*\n/).map(b => b.split('\n').filter(l => l.trim() !== '')).filter(b => b.length);
  return blocks.map((lines, bi) => {
    const key = `b${bi}`;
    const first = lines[0].trim();

    if (lines.length === 1 && first.startsWith('### '))
      return <h3 key={key} className="font-grotesk font-bold text-xl mt-8 mb-3" style={{ color: 'var(--text)' }}>{inline(first.slice(4), key)}</h3>;
    if (lines.length === 1 && first.startsWith('## '))
      return <h2 key={key} className="font-grotesk font-bold text-2xl mt-10 mb-4" style={{ color: 'var(--text)' }}>{inline(first.slice(3), key)}</h2>;

    if (lines.every(l => /^\s*[-*•]\s+/.test(l)))
      return (
        <ul key={key} className="my-5 flex flex-col gap-2">
          {lines.map((l, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden className="mt-[0.6em] w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--orange)' }} />
              <span>{inline(l.replace(/^\s*[-*•]\s+/, ''), `${key}-${i}`)}</span>
            </li>
          ))}
        </ul>
      );
    if (lines.every(l => /^\s*\d+[.)]\s+/.test(l)))
      return (
        <ol key={key} className="my-5 flex flex-col gap-2.5">
          {lines.map((l, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-grotesk font-bold flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                style={{ background: 'var(--orange3)', color: 'var(--orange)' }}>{i + 1}</span>
              <span className="pt-0.5">{inline(l.replace(/^\s*\d+[.)]\s+/, ''), `${key}-${i}`)}</span>
            </li>
          ))}
        </ol>
      );

    const img = lines.length === 1 ? imageFromLine(first) : null;
    if (img)
      return (
        <figure key={key} className="my-8">
          <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer"
            className="w-full h-auto rounded-2xl" style={{ border: '3px solid var(--ink)' }} />
        </figure>
      );

    return <p key={key} className="my-5">{withBreaks(lines, key)}</p>;
  });
}
