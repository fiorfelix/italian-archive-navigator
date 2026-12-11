# Output format for each act found

Use this layout.

One block per act, with these lines in order. Put a confidence label (high, medium or low)
after each field.

| Line                                                           | Example (invented)                                                                                                                                                     |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heading, with act number, series, comune, year, page file name | Act 45 · Births · Montefiore · 1880 · page: montefiore_1880_nati_img046                                                                                                |
| Source and evidence label                                      | Source: <where the page is in its source> · evidence: VERIFIED                                                                                                         |
| Surname as written                                             | ROSSI (high)                                                                                                                                                           |
| Given names                                                    | Giuseppe Antonio (high)                                                                                                                                                |
| Event date                                                     | 5 March 1880 (high)                                                                                                                                                    |
| Place or house                                                 | Via del Borgo [?] (medium)                                                                                                                                             |
| Father                                                         | Luigi, contadino (high)                                                                                                                                                |
| Mother                                                         | Maria Bianchi (high)                                                                                                                                                   |
| Informant                                                      | the father (high)                                                                                                                                                      |
| Witnesses                                                      | [illeggibile]; Pietro Verdi (low)                                                                                                                                      |
| Margin                                                         | annotation of marriage, 1905, act 12 [?] (medium)                                                                                                                      |
| Key passage: the decisive words, quoted as written             | "… è comparso Rossi Luigi … contadino … il quale mi ha dichiarato che alle ore dieci … è nato un bambino di sesso maschile … al quale dà i nomi di Giuseppe Antonio …" |
| Citation                                                       | Archivio di Stato di …, Stato civile italiano, Nati, Montefiore, 1880, atto di nascita n. 45, <page in its source> (consultato il …).                                  |

The table above is a birth act. Other acts have these fields in place of the birth ones:

- **Marriage or banns:** groom (surname, given names, age, birthplace, residence, occupation),
  his father and mother; bride, the same fields, her father and mother; date and place of the
  marriage; dates of the banns; witnesses; whether supporting papers are mentioned.
- **Death or burial:** the deceased (surname, given names, age, birthplace, residence,
  occupation), father and mother, spouse (and whether widowed), date, hour and place of death,
  informants.
- **Baptism:** as a birth, with the dates of birth and of baptism, the godparents and the
  priest.
- **Military:** class, register number, parents, date and place of birth, description,
  occupation, outcome of the call-up, service events with their dates.

Rules:

- Keep names exactly as written; add the normalised form in brackets only if it differs.
- Dates: as written, then as yyyy-mm-dd when certain.
- Mark doubtful words `[?]`, unreadable parts `[illeggibile]`; confidence per field.
- One block per act. After the blocks, list near-matches (similar surnames) separately, as
  uncertain.
