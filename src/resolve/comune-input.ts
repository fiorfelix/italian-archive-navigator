import type { Comune, Store } from '../data/store.js';
import { normalizeName } from '../data/normalize.js';
import { resolveComuneHistory } from './comune-history.js';

const words = (s: string) =>
  normalizeName(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
/** True if every word of `name` appears, in order and adjacent, in `full`. */
function containsName(full: string, name: string): boolean {
  const f = words(full).join(' ');
  const n = words(name).join(' ');
  return n.length > 0 && ` ${f} `.includes(` ${n} `);
}

export class ComuneInputError extends Error {
  constructor(
    readonly code: 'comune_not_found' | 'comune_ambiguous' | 'comune_ceded_abroad',
    message: string,
  ) {
    super(message);
  }
}

export interface ResolvedComune {
  comune: Comune;
  /** How the input was understood, when it was not the current name or code. */
  resolved_from?: string;
  /** The name as recorded (proper spelling and capitals), when the input was a name. */
  matched_name?: string;
  /** Other comuni the same name could mean (e.g. a former name of another comune). */
  also_means?: string[];
}

/**
 * Turns a comune name (any era, a frazione, an alias) or a 6-digit ISTAT code into exactly
 * one comune existing today. Throws ComuneInputError with candidates when that is not possible.
 */
export function resolveComuneInput(
  store: Store,
  input: { comune: string; province?: string | undefined },
): ResolvedComune {
  const raw = input.comune.trim();
  if (/^\d{6}$/.test(raw)) {
    const c = store.getComune(raw);
    if (c) return { comune: c };
    throw new ComuneInputError(
      'comune_not_found',
      `No current comune has ISTAT code ${raw}. If it is an old code, give the comune name instead.`,
    );
  }
  const r = resolveComuneHistory(store, { name: raw, province: input.province });
  type Match = (typeof r.matches)[number];
  const today = (m: Match) =>
    (m.current_comuni as { name: string; province: string }[])
      .map((c) => `${c.name} (${c.province})`)
      .join(', ');
  const cededLabel = (m: Match) => {
    const when = (m.timeline as { date: string; change: string }[] | undefined)?.find((e) =>
      e.change.startsWith('AS'),
    )?.date;
    return `${String(m.matched_name)} (ceded to a foreign state${when ? ` on ${when}` : ''}; no Italian comune today)`;
  };
  const label = (m: Match) =>
    m.ceded_abroad
      ? cededLabel(m)
      : String(m.matched_name) === today(m).replace(/ \([^)]*\)$/, '')
        ? today(m)
        : `${String(m.matched_name)}, today ${today(m)}`;
  const listOf = (ms: Match[]) => [...new Set(ms.map(label))].slice(0, 8).join('; ');

  // A province that fits none of the matches is an error, not something to drop silently.
  if (input.province && r.notes.some((n) => n.startsWith('No match in province'))) {
    throw new ComuneInputError(
      'comune_not_found',
      `No place called "${raw}" in province "${input.province}". Without the province it matches: ${listOf(r.matches)}. Give the right province (name or two-letter code), or leave it out.`,
    );
  }
  // Similar-looking names are suggestions only: "Venice" must not become Denice.
  if (r.match_quality === 'fuzzy') {
    throw new ComuneInputError(
      'comune_not_found',
      `No comune or locality called "${raw}". Similar names: ${listOf(r.matches)}. If one of these is meant, give that name; otherwise use the Italian name of the comune.`,
    );
  }
  // A comune's current name outranks former names and localities: "Azzano d'Asti" means
  // today's comune, not the earlier comune of that name merged into Rocca d'Arazzo.
  const current = r.matches.filter(
    (m) => m.match === 'current_name' || m.match === 'current_name_other_language',
  );
  const considered = current.length ? current : r.matches;
  const targets = new Map<string, { how: string; m: Match }>();
  for (const m of considered) {
    for (const c of m.current_comuni as { istat_code: string; name: string }[]) {
      if (!targets.has(c.istat_code)) {
        targets.set(c.istat_code, { how: `${String(m.matched_name)} (${String(m.match)})`, m });
      }
    }
  }
  // Places ceded abroad (Fiume, Pola, Zara) have no comune today: say so instead of
  // reporting them as unknown or answering for a namesake.
  const ceded = considered.filter((m) => m.ceded_abroad);
  if (ceded.length && targets.size === 0) {
    throw new ComuneInputError(
      'comune_ceded_abroad',
      `${listOf(ceded)}. Its records are not held by an Italian comune or by the State Archive of a province today; resolve_comune_history gives its dates and former province.`,
    );
  }
  if (ceded.length) {
    throw new ComuneInputError(
      'comune_ambiguous',
      `"${raw}" could mean: ${listOf(considered)}. For a comune that exists today give its current name or ISTAT code; a place ceded abroad has no Italian comune today (resolve_comune_history gives its history).`,
    );
  }
  // A comune found only through a spelling variant does not outweigh places spelled
  // exactly as given: treat that as ambiguous rather than guessing.
  const also = (
    r as { also_localities?: { shown: { name: string; comune: string }[]; total: number } }
  ).also_localities;
  if (also && !current.length && r.match_quality !== 'exact' && targets.size >= 1) {
    const list = [
      ...[...targets.keys()].map((code) => {
        const c = store.getComune(code)!;
        return `${c.name} (${c.province_abbr}, ISTAT ${c.istat_code})`;
      }),
      ...also.shown.map((l) => `${l.name}, locality of ${l.comune}`),
    ];
    throw new ComuneInputError(
      'comune_ambiguous',
      `"${raw}" could mean: ${list.slice(0, 10).join('; ')}${list.length > 10 ? '; …' : ''}. Give the province or the ISTAT code.`,
    );
  }
  // A name given in part is accepted only when it leaves one comune; otherwise ask.
  if (r.match_quality === 'partial_name' && targets.size > 1) {
    throw new ComuneInputError(
      'comune_ambiguous',
      `No place is called exactly "${raw}"; it could be: ${listOf(considered)}. Give the full name, the province or the ISTAT code.`,
    );
  }
  if (targets.size === 0) {
    throw new ComuneInputError(
      'comune_not_found',
      `No comune or locality called "${raw}"${input.province ? ` in ${input.province}` : ''}. Check the spelling or use the 6-digit ISTAT code (resolve_comune_history can find it).`,
    );
  }
  if (targets.size > 1) {
    const list = [...targets.keys()]
      .slice(0, 10)
      .map((code) => store.getComune(code)!)
      .map((c) => `${c.name} (${c.province_abbr}, ISTAT ${c.istat_code})`)
      .join('; ');
    throw new ComuneInputError(
      'comune_ambiguous',
      `"${raw}" matches ${targets.size} comuni today: ${list}${targets.size > 10 ? '; …' : ''}. Give the province or the ISTAT code.`,
    );
  }
  const [code, info] = [...targets.entries()][0]!;
  const comune = store.getComune(code)!;
  // The current name won; say if the same name was also another comune's former name
  // ("Calliano" today in Trentino; also the former name of Calliano Monferrato, AT).
  const others = new Set<string>();
  if (current.length) {
    for (const m of r.matches) {
      if (current.includes(m)) continue;
      for (const c of m.current_comuni as { istat_code: string }[]) {
        // Only renames keep the asked name in today's name (Calliano → Calliano Monferrato);
        // a comune merged into a neighbour for a while (Bairo, 1929–1946) is not meant.
        const o = store.getComune(c.istat_code);
        if (c.istat_code !== code && o && containsName(o.name, raw)) others.add(c.istat_code);
      }
    }
  }
  const also_means = [...others].slice(0, 5).map((c) => {
    const o = store.getComune(c)!;
    return `"${raw}" was also the name of today's ${o.name} (${o.province_abbr}, ISTAT ${o.istat_code}); give that comune or its ISTAT code if you meant it.`;
  });
  for (const m of r.matches) {
    if (m.ceded_abroad && also_means.length < 5) {
      also_means.push(`"${raw}" was also the name of ${cededLabel(m)}.`);
    }
  }
  const matched = String(info.m.matched_name);
  const isCurrent =
    info.m.match === 'current_name' || info.m.match === 'current_name_other_language';
  // A rename keeps the comune (Corneto → Tarquinia); a merger makes it part of another.
  const renamed = ((info.m.names_used as string[] | undefined) ?? []).includes(comune.name);
  const official = r.notes.find((n) => n.includes('its official Italian name'));
  let resolved_from: string | undefined;
  if (official) resolved_from = official;
  else if (r.match_quality === 'partial_name') {
    resolved_from = `"${raw}" understood as ${matched}, today ${isCurrent || renamed ? '' : 'part of '}${comune.name}.`;
  } else if (isCurrent && r.match_quality === 'exact') resolved_from = undefined;
  else if (isCurrent) {
    resolved_from = `"${raw}" understood as ${comune.name} (spelling variant).`;
  } else {
    resolved_from = `"${raw}" understood as ${info.how}, today ${renamed ? '' : 'part of '}${comune.name}.`;
  }
  return {
    comune,
    matched_name: isCurrent ? comune.name : matched,
    ...(resolved_from ? { resolved_from } : {}),
    ...(also_means.length ? { also_means } : {}),
  };
}
