// The Claude directory's automatic policy check refuses plugins whose text contains commands or
// web addresses (install steps, download and shell commands, package-manager names, variables,
// settings or credentials file names, hook and agent names, addresses, character codes, code
// that looks like an address, and links that aren't plain). It matches words, so this test is
// deliberately stricter than the check: it keeps the plugin folder free of all of it.
// Exceptions, as the directory allows: the link fields of plugin.json and the url of the
// connector entry, and web addresses (not commands) in the plugin's own README and LICENSE.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', 'plugin');
const LINK_FIELDS = new Set([
  'homepage',
  'repository',
  'documentationUrl',
  'supportUrl',
  'privacyPolicyUrl',
  'url',
]);

const ADDRESS: [string, RegExp][] = [
  ['web address', /https?:\/\/|\bwww\./i],
  [
    'domain',
    /\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(it|com|org|net|gov|edu|io|eu|info|app|dev|ai|be|de|fr|uk|ch|va)\b/i,
  ],
  ['email address', /[\w.+-]+@[\w-]+\.[\w.-]+/],
];
const COMMAND: [string, RegExp][] = [
  ['download wording', /\bdownload/i],
  ['link wording', /\blinks?\b|\blinked\b/i],
  ['install wording', /\binstall/i],
  [
    'package manager or shell tool',
    /\b(npm|npx|pnpm|yarn|bunx|pip|pipx|uvx|brew|apt|apt-get|curl|wget|sudo|chmod|bash|powershell)\b/i,
  ],
  ['git command', /\bgit (clone|pull|push|checkout)\b/i],
  ['variable', /\$[A-Za-z_]{2,}|\$\{/],
  [
    'settings or credentials file',
    /\.mcp\.json|settings(\.local)?\.json|\.env\b|\bcredentials?\b|\bsettings?\b|\btokens?\b|api key/i,
  ],
  [
    'hook or agent name',
    /\bhooks?\b|SessionStart|PreToolUse|PostToolUse|UserPromptSubmit|\bagents?\b|CLAUDE\.md|AGENTS\.md/i,
  ],
  ['script or shell wording', /\bscripts?\b|\bshell\b|\bterminal\b|command line/i],
  ['command-line option', /(^|\s)--[a-z][a-z-]+/i],
  ['option reference', /user_config/i],
  ['character code', /&#\d+;|&[a-z]{2,8};/i],
  ['code that looks like an address', /\b(window|document|location|navigator)\.[a-z]/i],
  ['markdown link', /\[[^\]\n]*\]\([^)\n]*\)/],
  ['address query', /\?[a-z]+=/i],
];

// A file name whose extension is also an internet domain ending (".md" is Moldova) can read as
// a bare domain to the directory's check. Only the plugin's own file names are allowed.
const DOMAIN_LIKE =
  /\b[\w<>-]+(\.[\w<>-]+)*\.([a-z]{2}|com|net|org|gov|edu|int|zip|mov|app|dev|biz|xyz|top|info|site|online)\b/gi;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

// For JSON files, check every string value except the allowed link fields.
function jsonStrings(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return LINK_FIELDS.has(key) ? [] : [value];
  if (Array.isArray(value)) return value.flatMap((v) => jsonStrings(v, key));
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => jsonStrings(v, k));
  return [];
}

function findings(path: string): string[] {
  const rel = relative(ROOT, path);
  if (/\.(png|jpe?g|gif|webp)$/i.test(rel)) return [];
  const raw = readFileSync(path, 'utf8');
  const isJson = rel.endsWith('.json');
  const text = isJson ? jsonStrings(JSON.parse(raw)).join('\n') : raw;
  const lenient = rel === 'README.md' || rel === 'LICENSE';
  const rules = [...(lenient ? [] : ADDRESS), ...(rel === 'LICENSE' ? [] : COMMAND)];
  const out: string[] = [];
  const own = new Set(files(ROOT).map((f) => f.split('/').pop()));
  text.split('\n').forEach((line, i) => {
    if (!lenient) {
      for (const m of line.replace(/https?:\/\/\S+/g, '').matchAll(DOMAIN_LIKE)) {
        const name = m[0].split('/').pop() ?? '';
        if (!own.has(name) && !/^(e\.g|i\.e)$/i.test(m[0]))
          out.push(`${rel}:${i + 1} domain-like name: ${m[0]}`);
      }
    }
    for (const [label, re] of rules) {
      // In the README, a web address may itself contain words such as "contact"; check the
      // line with addresses removed so only the surrounding words count.
      const probe = lenient ? line.replace(/https?:\/\/\S+/g, '') : line;
      if (re.test(probe))
        out.push(`${rel}:${isJson ? '' : i + 1} ${label}: ${line.trim().slice(0, 100)}`);
    }
  });
  return out;
}

describe('plugin folder passes the directory text policy', () => {
  it('has no commands or web addresses outside the allowed places', () => {
    const all = files(ROOT).flatMap(findings);
    expect(all).toEqual([]);
  });

  it('has no code blocks (once live, any text change in a plugin with code blocks is refused)', () => {
    // Fenced (``` or ~~~) and indented (4 spaces after a blank line, outside lists) blocks.
    const bad: string[] = [];
    for (const p of files(ROOT).filter((f) => f.endsWith('.md'))) {
      const lines = readFileSync(p, 'utf8').split('\n');
      lines.forEach((line, i) => {
        const indented = /^( {4}|\t)\S/.test(line) && (lines[i - 1] ?? '').trim() === '';
        if (/^\s*(```|~~~)/.test(line) || indented) bad.push(`${relative(ROOT, p)}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it('names no address-like word that the published version does not have', () => {
    // Once live, an update that "names a new web address" is refused, and the check counts
    // file paths, at-sign ids and names with an extension. This list is what the published plugin has;
    // adding to it means the update needs an appeal.
    const KNOWN = new Set([
      '-i/-e/-o/-a',
      '/',
      '//archives-mcp.fiorfelix.com/mcp',
      '//archives.fiorfelix.com',
      '//archives.fiorfelix.com/contact',
      '//archives.fiorfelix.com/privacy',
      '//github.com/fiorfelix/italian-archive-navigator',
      '/Surname/',
      'Ant.o',
      'Franc.o',
      'Gius.e',
      'a.m',
      'acts.csv',
      'and/or',
      'e.g',
      'esposto/a',
      'family-history/<project>',
      'marito/moglie',
      'outputs/',
      'outputs/<family>-tree.html',
      'outputs/bios/',
      'overview.markdown',
      'p.m',
      'people-schema.md',
      'people.yaml',
      'q.m',
      'references/archive-layout.md',
      'references/biography-guide.md',
      'references/deck-outline.md',
      'references/gedcom.md',
      'references/output-format.md',
      'references/people-schema.md',
      'references/reading-guide.md',
      'references/sources.md',
      'references/tree-design.md',
      'registers/<comune>/<series>/<comune>_<year>_<series>_img<M>.jpg',
      'rule.verified',
      'sources.csv',
      'tree-design.md',
      'vedova/o',
    ]);
    const found = new Set<string>();
    for (const p of files(ROOT))
      for (const m of readFileSync(p, 'utf8').matchAll(
        /[\w@/<>.-]*[@/][\w@/<>.-]*|[\w@/<>-]+(?:\.[A-Za-z][\w-]*)+/g,
      ))
        found.add(m[0]);
    expect([...found].filter((t) => !KNOWN.has(t)).sort()).toEqual([]);
  });

  it('contains only Markdown, JSON and the licence (no images, fonts or SVG)', () => {
    // The directory refuses images and fonts the plugin doesn't use (it can't check them),
    // and SVG counts as text that can carry addresses. The listing icon is set in the portal.
    const bad = files(ROOT)
      .map((p) => relative(ROOT, p))
      .filter((p) => !/(^LICENSE$|\.(md|json)$)/.test(p));
    expect(bad).toEqual([]);
  });

  it('keeps every file under the size limit and has a long enough README', () => {
    for (const p of files(ROOT))
      expect(statSync(p).size, relative(ROOT, p)).toBeLessThan(256 * 1024);
    const words = readFileSync(join(ROOT, 'README.md'), 'utf8')
      .replace(/```[\s\S]*?```/g, '')
      .split(/\s+/)
      .filter(Boolean);
    expect(words.length).toBeGreaterThanOrEqual(40);
  });
});
