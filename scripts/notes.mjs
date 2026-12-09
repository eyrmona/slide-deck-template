// Presenter notes from Markdown: decks/<dir>/notes.md.
//
// One section per slide. A level-2 heading that starts with the slide number begins that
// slide's notes; anything after the number is a reminder for you and is ignored:
//
//   ## 3 · Section divider
//   Speaker: Speaker One
//   Minutes: 0.5
//
//   Section one. **Move straight on.**
//
//   - a bullet
//   - [[Switch to the demo]] marks a cue: something to do, not say
//
// `Speaker:` and `Minutes:` lines are optional and go right under the heading.
// Text before the first `##` heading is ignored, so the file can start with a title or instructions.
// Supported Markdown: paragraphs, `-`/`*` and `1.` lists, **bold**, *italic*, `code` and [links](https://…).

const escHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(text) {
  // Pull out code spans first so nothing inside them is formatted.
  const code = [];
  let s = escHtml(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(c) - 1}\u0000`);
  s = s
    .replace(/\[\[(.+?)\]\]/g, '<span class="cue">$1</span>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[^)\s:]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*(.+?)\*\*|__(.+?)__/g, (_, a, b) => `<b>${a ?? b}</b>`)
    .replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)|(^|\W)_(?!\s)(.+?)_(?!\w)/g, (_, p1, a, p2, b) => `${p1 ?? p2}<i>${a ?? b}</i>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${code[i]}</code>`);
}

export function markdownToHtml(md) {
  const out = [];
  let para = [];
  let list = null; // { tag, items }
  const flushPara = () => { if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`); para = []; };
  const flushList = () => { if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`); list = null; };
  for (const raw of md.split('\n')) {
    const line = raw.trimEnd();
    const bullet = /^\s*[-*+]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (!line.trim()) { flushPara(); flushList(); continue; }
    if (bullet || numbered) {
      flushPara();
      const tag = bullet ? 'ul' : 'ol';
      if (list && list.tag !== tag) flushList();
      list ??= { tag, items: [] };
      list.items.push((bullet || numbered)[1]);
    } else if (list && /^\s{2,}\S/.test(raw)) {
      list.items[list.items.length - 1] += ` ${line.trim()}`; // a wrapped list item
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  return out.join('\n');
}

// Returns a Map of slide number (1-based) → { html, speaker, minutes }, plus warnings.
export function parseNotes(md) {
  const notes = new Map();
  const warnings = [];
  const parts = md.replace(/\r\n?/g, '\n').split(/^##[ \t]+/m).slice(1);
  for (const part of parts) {
    const [heading, ...rest] = part.split('\n');
    const num = Number(/^(\d+)/.exec(heading.trim())?.[1]);
    if (!num) { warnings.push(`notes.md: "## ${heading.trim()}" doesn't start with a slide number, so it was skipped`); continue; }
    if (notes.has(num)) warnings.push(`notes.md: slide ${num} has more than one section; the last one is used`);
    let speaker = '';
    let minutes = 0;
    let i = 0;
    while (i < rest.length && !rest[i].trim()) i += 1;
    for (let m; i < rest.length && (m = /^\s*(speaker|minutes)\s*:\s*(.*)$/i.exec(rest[i])); i += 1) {
      if (m[1].toLowerCase() === 'speaker') speaker = m[2].trim();
      else minutes = parseFloat(m[2]) || 0;
    }
    notes.set(num, { html: markdownToHtml(rest.slice(i).join('\n')), speaker, minutes });
  }
  return { notes, warnings };
}
