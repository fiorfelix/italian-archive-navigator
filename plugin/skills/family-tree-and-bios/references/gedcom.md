# GEDCOM export

GEDCOM is the common exchange format for genealogy software. Export version 5.5.1 (the most
widely supported) as UTF-8 text, from `people.yaml`. In the header's GEDC block, add the FORM
line with the standard's lineage form value right after VERS (omitted from the example below):

Each line is a level number, a tag and a value. A minimal file, line by line:

| Level | Tag and value                                    | Meaning                                        |
| ----- | ------------------------------------------------ | ---------------------------------------------- |
| 0     | HEAD                                             | header starts                                  |
| 1     | SOUR ITALIAN_ARCHIVE_NAVIGATOR                   | the program that wrote the file                |
| 1     | GEDC                                             | format block                                   |
| 2     | VERS 5.5.1                                       | format version (then the FORM line, see above) |
| 1     | CHAR UTF-8                                       | character set                                  |
| 0     | @I1@ INDI                                        | a person, with id I1                           |
| 1     | NAME Giuseppe /Rossi/                            | given names, surname between slashes           |
| 1     | SEX M                                            | sex                                            |
| 1     | BIRT                                             | birth event                                    |
| 2     | DATE 5 MAR 1880                                  | its date                                       |
| 2     | PLAC Montefiore                                  | its place                                      |
| 2     | SOUR Comune di Montefiore, Nati 1880, atto n. 45 | its source                                     |
| 3     | QUAY 3                                           | evidence quality of that source                |
| 1     | FAMC @F1@                                        | child in family F1                             |
| 0     | @F1@ FAM                                         | a family, with id F1                           |
| 1     | HUSB @I2@                                        | husband                                        |
| 1     | WIFE @I3@                                        | wife                                           |
| 1     | CHIL @I1@                                        | child                                          |
| 0     | TRLR                                             | end of file                                    |

Write the file as plain lines: level, space, tag, space, value (ids such as @I1@ come before the
tag on level-0 records, as shown).

- Dates in GEDCOM form (`5 MAR 1880`, `ABT 1855`, `1880`).
- Evidence labels as `QUAY`: VERIFIED 3, INDEX 2, SECONDARY 2, INFERENCE 1,
  FAMILY_ACCOUNT 0; keep the label itself in a `NOTE`.
- Leave out people marked `living: true` (or include them only as `NAME Living /Surname/`
  with no events, if the user wants the structure).
