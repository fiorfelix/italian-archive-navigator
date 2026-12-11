import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DB_PATH, RULES_DIR } from '../../src/config.js';
import { loadRules } from '../../src/rules/loader.js';
import { SqliteStore } from '../../src/data/sqlite-store.js';
import { findArchiveContact } from '../../src/resolve/archive-contact.js';
import { resolveComuneHistory } from '../../src/resolve/comune-history.js';
import { resolveComuneInput } from '../../src/resolve/comune-input.js';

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
});
