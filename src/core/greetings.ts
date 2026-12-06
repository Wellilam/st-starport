export interface ParsedGreeting {
  raw: string;
  title: string;
  desc: string;
  group: string;
  body: string;
}

const META_TITLE_RE = /<!--\s*(?:title|t)\s*[:：]\s*([\s\S]*?)\s*-->/i;
const META_DESC_RE = /<!--\s*(?:description|desc|des|d)\s*[:：]\s*([\s\S]*?)\s*-->/i;
const META_GROUP_RE = /<!--\s*(?:group|grp|g)\s*[:：]\s*([\s\S]*?)\s*-->/i;

export function parseGreetingMetaAndBody(rawText: string): ParsedGreeting {
  const raw = String(rawText ?? '');
  const titleMatch = raw.match(META_TITLE_RE);
  const descMatch = raw.match(META_DESC_RE);
  const groupMatch = raw.match(META_GROUP_RE);

  const title = titleMatch ? titleMatch[1].trim() : '';
  const desc = descMatch ? descMatch[1].trim() : '';
  const group = groupMatch ? groupMatch[1].trim() : '';

  let body = raw
    .replace(/^[ \t]*<!--\s*(?:title|t)\s*[:：][\s\S]*?-->[ \t]*\r?\n?/gim, '')
    .replace(/^[ \t]*<!--\s*(?:description|desc|des|d)\s*[:：][\s\S]*?-->[ \t]*\r?\n?/gim, '')
    .replace(/^[ \t]*<!--\s*(?:group|grp|g)\s*[:：][\s\S]*?-->[ \t]*\r?\n?/gim, '')
    .replace(/<!--\s*(?:title|t)\s*[:：][\s\S]*?-->/gi, '')
    .replace(/<!--\s*(?:description|desc|des|d)\s*[:：][\s\S]*?-->/gi, '')
    .replace(/<!--\s*(?:group|grp|g)\s*[:：][\s\S]*?-->/gi, '');
  body = body.replace(/^\r?\n+/, '');

  return { raw, title, desc, group, body };
}

export function serializeGreetingMetaAndBody(item: {
  title?: string;
  desc?: string;
  group?: string;
  body?: string;
}): string {
  const lines: string[] = [];
  const t = String(item.title ?? '').trim();
  const d = String(item.desc ?? '').trim();
  const g = String(item.group ?? '').trim();
  if (t) lines.push(`<!-- title: ${t} -->`);
  if (d) lines.push(`<!-- desc: ${d} -->`);
  if (g) lines.push(`<!-- group: ${g} -->`);
  const cleanBody = String(item.body ?? '');
  if (lines.length) {
    return cleanBody ? `${lines.join('\n')}\n${cleanBody}` : lines.join('\n');
  }
  return cleanBody;
}

export function buildGreetingPreviewText(item: { desc?: string; body?: string }, maxLen = 88): string {
  const d = String(item.desc ?? '').trim();
  if (d) return d;
  const plain = String(item.body ?? '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(?:style|script)[\s\S]*?<\/(?:style|script)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return '（空开场白）';
  return plain.length > maxLen ? `${plain.slice(0, maxLen)}…` : plain;
}
