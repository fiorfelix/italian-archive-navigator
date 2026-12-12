import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DB_PATH, RULES_DIR } from '../../src/config.js';
import { loadRules } from '../../src/rules/loader.js';
import { SqliteStore } from '../../src/data/sqlite-store.js';
import { findArchiveContact } from '../../src/resolve/archive-contact.js';
import { resolveComuneHistory } from '../../src/resolve/comune-history.js';
import { resolveComuneInput } from '../../src/resolve/comune-input.js';
import { whichRecordsExist } from '../../src/resolve/records.js';

// Runs only after `npm run refresh-data` has built the real database.
describe.skipIf(!existsSync(DB_PATH))('real database smoke test', () => {
  it('has the full comuni list and the curated aliases', () => {
    const store = new SqliteStore(DB_PATH);
    const names = (n: string, p?: string) =>
      (
        resolveComuneHistory(store, { name: n, province: p }).matches as {
          current_comuni: { name: string }[];
        }[]
      ).flatMap((m) => m.current_comuni.map((c) => c.name));
    expect(names('Corneto')).toContain('Tarquinia');
    expect(names('Bagnaja')).toContain('Viterbo');
    expect(names('Bassano in Teverina', 'VT')).toEqual(['Bassano in Teverina']);
    expect(names('Castro', 'LE')).toEqual(['Castro']);
    expect(names('Calcata Vecchia')).toEqual(['Calcata']);
    store.close();
  });

  it('has an IndicePA PEC for Comuni and a State Archive for every target-region province', () => {
    const store = new SqliteStore(DB_PATH);
    for (const comune of ['Roma', 'Viterbo', 'Perugia', 'Firenze', 'Ancona', 'Caines']) {
      const r = findArchiveContact(store, { comune, office_type: 'stato_civile' });
      expect((r.contacts[0] as { pec: string[] }).pec.length).toBeGreaterThan(0);
    }
    for (const p of [
      'RM',
      'VT',
      'RI',
      'LT',
      'FR',
      'PG',
      'TR',
      'FI',
      'AR',
      'GR',
      'LI',
      'LU',
      'MS',
      'PI',
      'PT',
      'PO',
      'SI',
      'AN',
      'AP',
      'FM',
      'MC',
      'PU',
    ]) {
      expect(store.archiveForProvince(p)).toMatchObject({ verified: true, basis: 'curated' });
    }
    store.close();
  });

  it('every ISTAT code named in a rule is a comune today', () => {
    const store = new SqliteStore(DB_PATH);
    const codes = loadRules(RULES_DIR).flatMap((r) => r.territory.comuni ?? []);
    expect(codes.length).toBeGreaterThan(0);
    expect(codes.filter((c) => !store.getComune(c))).toEqual([]);
    store.close();
  });

  it('names a renamed comune that once had the asked name, not temporary mergers', () => {
    const store = new SqliteStore(DB_PATH);
    const r = resolveComuneInput(store, { comune: 'Calliano' });
    expect(r.comune.province_abbr).toBe('TN');
    expect(r.also_means?.join(' ')).toMatch(/Calliano Monferrato \(AT/);
    expect(resolveComuneInput(store, { comune: 'Bairo' }).also_means).toBeUndefined();
    expect(resolveComuneInput(store, { comune: 'Tarquinia' }).also_means).toBeUndefined();
    store.close();
  });
  it('does not answer for a look-alike, a ceded place or the wrong province', () => {
    const store = new SqliteStore(DB_PATH);
    const get = (comune: string, province?: string) =>
      resolveComuneInput(store, { comune, province });
    const fails = (comune: string, province?: string) => {
      try {
        get(comune, province);
      } catch (e) {
        return `${(e as { code: string }).code}: ${(e as Error).message}`;
      }
      return 'resolved';
    };
    // English and everyday names map to the official name.
    expect(get('Venice').comune.name).toBe('Venezia');
    expect(get('Naples').comune.name).toBe('Napoli');
    expect(get('Reggio Emilia').comune.name).toBe("Reggio nell'Emilia");
    expect(get('Venice').resolved_from).toContain('official Italian name');
    // Abbreviated saints.
    expect(get('S. Angelo in Vado').comune.name).toBe("Sant'Angelo in Vado");
    expect(get('S.Maria Capua Vetere').comune.name).toBe('Santa Maria Capua Vetere');
    // Similar-looking names are offered, never chosen.
    expect(fails('Tuscany')).toMatch(/^comune_not_found: .*Similar names/);
    expect(fails('Sardegna')).toMatch(/^comune_not_found/);
    // Ceded in 1947.
    expect(fails('Pola')).toMatch(/^comune_ceded_abroad: Pola \(ceded to a foreign state on 1947/);
    expect(fails('Zara')).toMatch(/^comune_ceded_abroad/);
    expect(fails('Fiume')).toMatch(/^comune_ambiguous: .*ceded.*Fiume Veneto/);
    expect(get('Fiume Veneto').comune.name).toBe('Fiume Veneto');
    // A name given in part: accepted when it leaves one comune, otherwise asked.
    expect(get('Mussolinia').comune.name).toBe('Arborea');
    expect(get('Mussolinia').resolved_from).toContain('Mussolinia di Sardegna');
    expect(fails('Nizza')).toMatch(/^comune_ambiguous: .*Nizza Monferrato/);
    // Province: wrong is an error; a short form or an old code is accepted.
    expect(fails('Roma', 'Milano')).toMatch(
      /^comune_not_found: No place called "Roma" in province/,
    );
    expect(get('Peglio', 'Pesaro').comune.province_abbr).toBe('PU');
    expect(get('Peglio', 'PS').comune.province_abbr).toBe('PU');
    // Same comune under its Italian name alone: no "today part of".
    expect(get('Bolzano').resolved_from).toBeUndefined();
    expect(get('Corneto').resolved_from).toContain('today Tarquinia');
    expect(get('corneto').matched_name).toBe('Corneto');
    expect(get('Borgo Panigale').resolved_from).toContain('today part of Bologna');
    store.close();
  });
  it('gives a comune created by merger the history of the comuni it was made from', () => {
    const store = new SqliteStore(DB_PATH);
    const rules = loadRules(RULES_DIR);
    const at = (comune: string, year: number) => {
      const r = whichRecordsExist(store, rules, { comune, year, event: 'birth' });
      const rule = 'rule' in r ? r.rule?.id : undefined;
      return [rule, r.comune.in_that_year.joined_kingdom_of_italy];
    };
    // Created in 2010 and 1867 from comuni annexed in 1920 and 1866.
    expect(at('Ledro', 1880)).toEqual(['trentino-parrocchiale-fino-1920', '1920-10-16']);
    expect(at('Comano Terme', 1880)).toEqual(['trentino-parrocchiale-fino-1920', '1920-10-16']);
    expect(at('Vittorio Veneto', 1868)).toEqual(['it-veneto-mantova-transizione', '1866-11-20']);
    expect(at('Porto Viro', 1850)).toEqual(['lombardo-veneto-veneto-1816-1866', '1866-11-20']);
    // A comune that was Italian from the start gets no date from a neighbour.
    expect(at('Brugherio', 1870)[1] ?? null).toBeNull();
    store.close();
  });
  it('applies the regional rules for the years around unification and annexation', () => {
    const store = new SqliteStore(DB_PATH);
    const rules = loadRules(RULES_DIR);
    const rule = (comune: string, year: number) => {
      const r = whichRecordsExist(store, rules, { comune, year, event: 'birth' });
      return 'rule' in r ? r.rule?.id : undefined;
    };
    // Parish clergy kept the registers until Italian civil registration began in 1924.
    expect(rule('Trento', 1923)).toBe('trentino-parrocchiale-fino-1920');
    expect(rule('Trieste', 1923)).toBe('venezia-giulia-parrocchiale-fino-1921');
    expect(rule('Trento', 1924)).toBe('it-civile-1866');
    expect(rule('Parma', 1830)).toBe('rest-parma-piacenza-1816-1865');
    expect(rule('Milano', 1862)).toBe('lombardia-parrocchiale-1860-1865');
    expect(rule('Bologna', 1860)).toBe('papa-romagna-1815-1859');
    expect(rule('Bologna', 1862)).toBe('romagna-parrocchiali-1861-1865');
    // The 1837 rules covered the mainland only; Pavia was split between two states.
    expect(rule('Cagliari', 1850)).toBe('sardegna-isola-1838-1865');
    expect(rule('Torino', 1850)).toBe('sardegna-parrocchiale-1837-1865');
    expect(rule('Voghera', 1850)).toBe('pavia-parrocchiale-1816-1865');
    store.close();
  });
  it('says so when the province given to the history tool does not fit', () => {
    const store = new SqliteStore(DB_PATH);
    const wrong = resolveComuneHistory(store, { name: 'Roma', province: 'Milano' });
    expect(wrong.confidence_note).toMatch(/No place called "Roma" in province "Milano"/);
    expect(resolveComuneHistory(store, { name: 'Roma', province: 'RM' }).confidence_note).toBe(
      'Single match.',
    );
    store.close();
  });
});
