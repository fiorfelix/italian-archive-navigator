# GEDCOM export

GEDCOM is the common exchange format for genealogy software. Export version 5.5.1 (the most
widely supported) as UTF-8 text, from `people.yaml`. In the header's GEDC block, add the FORM
line with the standard's lineage form value right after VERS (omitted from the example below):

Each line is a level number, a tag and a value. Record ids (I1 for a person, F1 for a family)
are written with an at sign on each side; the submitter's id is U1. A minimal file, in order, one line per row:

| Level | Line content                                                         | Meaning                                         |
| ----- | -------------------------------------------------------------------- | ----------------------------------------------- |
| 0     | HEAD                                                                 | header starts                                   |
| 1     | SOUR ITALIAN_ARCHIVE_NAVIGATOR                                       | the program that wrote the file                 |
| 1     | GEDC                                                                 | format block                                    |
| 2     | VERS 5.5.1                                                           | format version (then the FORM line, see above)  |
| 1     | CHAR UTF-8                                                           | character set                                   |
| 1     | SUBM, then id U1                                                     | points to the submitter record (required)       |
| 0     | id U1, then SUBM                                                     | the submitter record                            |
| 1     | NAME, then the user's name, or Private if they prefer                | who made the file                               |
| 0     | id I1, then INDI                                                     | a person                                        |
| 1     | NAME, then the given names and the surname with a slash on each side | the name                                        |
| 1     | SEX M                                                                | sex                                             |
| 1     | BIRT                                                                 | birth event                                     |
| 2     | DATE 5 MAR 1880                                                      | its date                                        |
| 2     | PLAC Montefiore                                                      | its place                                       |
| 2     | SOUR Comune di Montefiore, Nati 1880, atto n. 45                     | its source                                      |
| 3     | QUAY 3                                                               | evidence quality of that source                 |
| 1     | FAMC, then id F1                                                     | child in family F1                              |
| 1     | FAMS, then the family id                                             | on each spouse: the family they are a spouse in |
| 0     | id F1, then FAM                                                      | a family                                        |
| 1     | HUSB, then id I2                                                     | husband                                         |
| 1     | WIFE, then id I3                                                     | wife                                            |
| 1     | MARR                                                                 | the marriage event of this family               |
| 2     | DATE, PLAC and SOUR with QUAY                                        | as for a birth                                  |
| 1     | CHIL, then id I1                                                     | child                                           |
| 0     | TRLR                                                                 | end of file                                     |

Write the file as plain lines, each with the level, the id where there is one, the tag and the
value, separated by single spaces.

- Dates in GEDCOM form (`5 MAR 1880`, `ABT 1855`, `1880`).
- Evidence labels as `QUAY`: VERIFIED 3, INDEX 2, SECONDARY 2, INFERENCE 1,
  FAMILY_ACCOUNT 0; keep the label itself in a `NOTE`.
- Leave out people marked `living: true`. If the user wants the structure kept, include them
  only with the name Living, no surname and no events.
