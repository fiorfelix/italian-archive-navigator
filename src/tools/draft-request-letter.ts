import { FUTURE_YEAR, notInFuture } from './year.js';
import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { TEMPLATES_DIR } from '../config.js';
import { whichRecordsExist } from '../resolve/records.js';
import type { Rule } from '../rules/schema.js';
import { draftRequestLetter, MILITARY_ADDRESSEES, REQUEST_TYPES } from '../letters/draft.js';
import { instrument } from '../log.js';
import { toolError, type StoreProvider } from './common.js';
import { nameText, pastDate } from './validation.js';

const name = nameText(120);
/** Identifiers such as act or matricola numbers: clients may send them as numbers or text. */
const identifier = z.union([z.string().trim().max(40), z.number().int().nonnegative()]);
const person = z.strictObject({
  given_names: name.optional(),
  surname: name.optional(),
  father: name.optional(),
  mother: name.optional(),
  birth_place: name.optional(),
  birth_date: pastDate().optional(),
  death_place: name.optional(),
  death_date: pastDate().optional(),
  occupation: nameText(80).optional(),
  sex: z.enum(['M', 'F']).optional().describe('For Italian agreement (nato/nata).'),
});
const isoOrYear = pastDate();

export const letterInput = z.strictObject({
  request_type: z
    .enum(REQUEST_TYPES)
    .describe(
      'comune_copia_integrale (Comune, full copy of an act), archivio_di_stato_riproduzione (State Archive, search and copy), parrocchia_ricerca (parish register search), militare_foglio_matricolare (military service record).',
    ),
  comune: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe('Comune of the record (any era) or ISTAT code.'),
  province: nameText(60).optional(),
  addressee: z
    .enum(MILITARY_ADDRESSEES)
    .optional()
    .describe(
      'Military requests only: the Army documentation office (default), the State Archive, or the Ministry of Defence (PERSOMIL: career officers, from the 10th year after death).',
    ),
  person: person.describe('The person the record is about.'),
  event: z
    .strictObject({
      type: z.enum(['birth', 'marriage', 'death']).optional(),
      date: isoOrYear.optional(),
      year: z.number().int().min(1500).refine(notInFuture, FUTURE_YEAR).optional(),
      place: name.optional(),
    })
    .optional(),
  parents: z.strictObject({ father: name.optional(), mother: name.optional() }).optional(),
  spouse: z.union([name, person]).optional().describe('Spouse: a name, or details like person.'),
  act: z
    .strictObject({
      number: identifier.optional(),
      year: z.number().int().min(1500).refine(notInFuture, FUTURE_YEAR).optional(),
      series: nameText(120).optional(),
      banns: z
        .strictObject({ number: identifier.optional(), date: isoOrYear.optional() })
        .optional()
        .describe('Marriage banns (pubblicazioni) linked to the act.'),
      supporting_papers: z
        .boolean()
        .optional()
        .describe(
          'Ask for the supporting papers (allegati). Default: yes for State Archive marriages.',
        ),
    })
    .optional(),
  military: z
    .strictObject({
      birth_date: isoOrYear.optional(),
      birth_class: z.number().int().min(1800).refine(notInFuture, FUTURE_YEAR).optional(),
      birth_place: name.optional(),
      matricola: identifier.optional(),
      district: nameText(120).optional(),
      register: nameText(60).optional(),
      document: z.enum(['foglio_matricolare', 'stato_di_servizio']).optional(),
      rank: nameText(60).optional(),
    })
    .optional(),
  parish: z.strictObject({ name: name.optional() }).optional(),
  details: z
    .array(nameText(300))
    .max(8)
    .optional()
    .describe('Further known facts, one line each (e.g. a note in a register).'),
  requester: z
    .strictObject({
      name: name.optional(),
      relationship: nameText(60).optional(),
      contact: z
        .string()
        .trim()
        .max(200)
        .refine(
          // eslint-disable-next-line no-control-regex -- rejecting control characters is the point
          (v) => !/[\u0000-\u001f\u007f]|[a-z][a-z0-9+.-]*:\/\//i.test(v),
          'enter an e-mail, PEC or phone number, not a link',
        )
        .optional(),
      place: nameText(100).optional(),
      residence: nameText(200).optional(),
      birth_place: name.optional(),
      birth_date: isoOrYear.optional(),
      sex: z.enum(['M', 'F']).optional(),
    })
    .optional()
    .describe('The person sending the letter. Used only to fill in the letter; never stored.'),
});

/** Regimes in which the acts were kept by the parish, so a State Archive may hold little. */
const PARISH_REGIMES = new Set(['parish_only', 'parish_civil', 'foreign_parish']);

export function registerDraftRequestLetter(
  server: McpServer,
  getStore: StoreProvider,
  getRules: () => Rule[] = () => [],
): void {
  server.registerTool(
    'draft_request_letter',
    {
      title: 'Draft request letter',
      description:
        'Drafts a formal Italian letter requesting a record (from a Comune, State Archive, parish or military records office), with the recipient filled from official contact data, an English summary, a checklist of attachments and the list of details still missing. Fees and response times are never stated; the letter asks the office. The letter is returned as text and is not sent.',
      inputSchema: letterInput,
      annotations: {
        title: 'Draft request letter',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (args) =>
      instrument('draft_request_letter', async () => {
        try {
          const str = (v: string | number | undefined) => (v === undefined ? undefined : String(v));
          const result = draftRequestLetter(
            getStore(),
            {
              ...args,
              act: args.act
                ? {
                    ...args.act,
                    number: str(args.act.number),
                    banns: args.act.banns
                      ? { ...args.act.banns, number: str(args.act.banns.number) }
                      : undefined,
                  }
                : undefined,
              military: args.military
                ? { ...args.military, matricola: str(args.military.matricola) }
                : undefined,
            },
            TEMPLATES_DIR,
          );
          const type = args.event?.type;
          const year =
            args.event?.year ?? (Number(String(args.event?.date ?? '').slice(0, 4)) || undefined);
          if (
            args.request_type === 'archivio_di_stato_riproduzione' &&
            year &&
            (type === 'birth' || type === 'marriage' || type === 'death')
          ) {
            try {
              const rec = whichRecordsExist(getStore(), getRules(), {
                comune: args.comune,
                province: args.province,
                year,
                event: type,
              });
              if (rec.regime && PARISH_REGIMES.has(rec.regime.code)) {
                result.notes.push(
                  `In ${year} the acts for this place were kept by the parish (${rec.regime.en.toLowerCase()}), so the State Archive may hold only a second copy, or nothing, for that year. which_records_exist lists who holds them; a letter to the parish (request_type parrocchia_ricerca) may be the better first step.`,
                );
              }
            } catch {
              // The letter stands on its own; the place was already resolved for it.
            }
          }
          return {
            content: [{ type: 'text' as const, text: JSON.stringify(result) }],
            structuredContent: result,
          };
        } catch (err) {
          return toolError(err);
        }
      }),
  );
}
