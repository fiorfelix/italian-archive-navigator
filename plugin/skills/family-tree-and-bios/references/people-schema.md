# people.yaml schema

One file per project. The tree page (`tree-design.md`) embeds the same fields as JSON data.

The top level has these fields.

| Field  | Meaning                                 | Example      |
| ------ | --------------------------------------- | ------------ |
| title  | name of the project                     | Rossi family |
| root   | id of the person the tree starts from   | p1           |
| people | a list of people, with the fields below |              |

Each person:

| Field   | Meaning                                                                                       | Example                                                            |
| ------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| id      | short, stable id                                                                              | p1                                                                 |
| given   | given names as written                                                                        | Giuseppe                                                           |
| surname | surname as written                                                                            | Rossi                                                              |
| sex     | M, F or left out                                                                              | M                                                                  |
| living  | true hides all details (born after 1940; or born less than 100 years ago with no known death) | false                                                              |
| parents | list of ids; father first when known                                                          | [p2, p3]                                                           |
| spouses | list of ids                                                                                   | [p4]                                                               |
| facts   | a list of facts, with the fields below                                                        |                                                                    |
| bio     | the biography file in the bios folder, without extension                                      | rossi-giuseppe-1880                                                |
| notes   | free text                                                                                     | Two Giuseppe Rossi born in 1880 in the same comune: check parents. |

Each fact:

| Field    | Meaning                                                                                      | Example                                     |
| -------- | -------------------------------------------------------------------------------------------- | ------------------------------------------- |
| type     | birth, baptism, marriage, death, burial, occupation, residence, military, emigration or note | birth                                       |
| date     | yyyy-mm-dd, yyyy-mm, yyyy, "about 1855", "before 1876" or "after 1890"                       | 1880-03-05                                  |
| place    | place as recorded                                                                            | Montefiore                                  |
| value    | text for occupation, residence and note facts; empty otherwise                               |                                             |
| with     | marriage facts only: the id of the other spouse                                              | p4                                          |
| evidence | VERIFIED, INDEX, SECONDARY, INFERENCE or FAMILY_ACCOUNT                                      | VERIFIED                                    |
| source   | the citation (from `cite_source`)                                                            | Comune di Montefiore, Nati 1880, atto n. 45 |
| act_id   | the row in acts.csv, if any                                                                  | montefiore-1880-nati-45                     |

Write the file as standard YAML with these field names, one list entry per person and per fact.

Rules:

- Names exactly as in the records; alternative spellings go in `notes`.
- A fact without a source is `FAMILY_ACCOUNT` or `INFERENCE`, never `VERIFIED`.
- Conflicting facts: two entries of the same `type`, each with its own source.
- A marriage fact is written on both spouses, each naming the other in `with`, so a second
  marriage is attached to the right partner.
