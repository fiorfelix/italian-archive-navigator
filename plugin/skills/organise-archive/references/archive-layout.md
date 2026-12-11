# Archive layout reference

## Example (invented family and places)

File names below are shown without their extension; each file keeps the extension it has
(image, text or PDF). The four files at the top are the ones listed in the layout.

- `rossi-family`: overview, sources, acts and people files
  - `registers`
    - `montefiore` then `nati`: page image `montefiore_1880_nati_img045` and the progress note
      `montefiore_1880_nati_progress`
    - `montefiore` then `matrimoni`: page image `montefiore_1905_matrimoni_img012`
  - `indexes`
    - `montefiore`: index page image `montefiore_1880_nati_index_img098` and its transcription
      with the same name
  - `acts`
    - `montefiore`: crops `montefiore_1880_nati_act45_img046_body` and
      `montefiore_1880_nati_act45_img046_margin`, and the transcription
      `montefiore_1880_nati_act45`
  - `letters`
    - `sent`: `2026-11-20_comune-montefiore_copia-integrale`
    - `replies`: `2026-12-05_comune-montefiore_reply`
  - `outputs`
    - the tree page `rossi-tree`
    - `bios`: the biography `rossi-giuseppe-1880`

## sources.csv columns

| Column         | Content                                                    |
| -------------- | ---------------------------------------------------------- |
| `source_id`    | short id, e.g. `montefiore-1880-nati`                      |
| `archive`      | holder, e.g. `Archivio di Stato di …` or `Comune di …`     |
| `fonds_series` | e.g. `Stato civile italiano, Nati`                         |
| `comune`       | comune of the register                                     |
| `year`         | year or range                                              |
| `location`     | where the source is in its own viewer or catalogue, if any |
| `obtained`     | `user_saved`, `photograph`, `office_copy`, `other`         |
| `obtained_on`  | date (yyyy-mm-dd)                                          |
| `terms`        | the source's terms of use or licence, as stated there      |
| `files`        | file names or folder                                       |
| `notes`        | anything else (missing pages, poor quality)                |

## acts.csv columns

| Column                                 | Content                                                                |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `act_id`                               | e.g. `montefiore-1880-nati-45`                                         |
| `event`                                | `birth`, `marriage`, `death`, `banns`, `military`, `baptism`, `burial` |
| `comune`, `year`, `act_number`, `date` | as in the record (`date` as yyyy-mm-dd if known)                       |
| `person`                               | surname and given names as written                                     |
| `father`, `mother`                     | as written (`fu` = deceased)                                           |
| `spouse`                               | marriage, banns and death acts: the other spouse, as written           |
| `spouse_father`, `spouse_mother`       | marriage and banns acts: the other spouse's parents, as written        |
| `age`                                  | as written, where the act gives one                                    |
| `place`                                | locality or house, if given                                            |
| `source_id`                            | row in `sources.csv`                                                   |
| `files`                                | image and transcription file names                                     |
| `transcription_status`                 | `none`, `partial`, `complete`, `checked` (checked by the user)         |
| `confidence`                           | `high`, `medium`, `low`                                                |
| `evidence`                             | `VERIFIED`, `INDEX`, `SECONDARY`, `INFERENCE`, `FAMILY_ACCOUNT`        |
| `citation`                             | from the `cite_source` tool                                            |
| `notes`                                | marginal notes, doubts, cross-references                               |

For a marriage or banns act, `person` is the groom and `spouse` the bride, as the registers
order them.

## Progress note

One per register being read, next to its page images: the pages read so far out of the total,
the last act read, the surnames searched, and the date. Update it at the end of each reading
session so a long reading can be taken up again.

## overview.markdown (archive) template

Write it as a Markdown file with these parts, in this order.

1. A level-1 heading with the family or project name.
2. Three lines, "Surnames researched:", "Places:" and "Started:" followed by the date.
3. A line "Copy in Google Drive:" followed by yes or no, as the user answered.
4. A level-2 heading "What's where", with a short description of the layout above.
5. A level-2 heading "Privacy", with this text. This archive contains family information. Keep
   it private. People who may be alive are recorded but not included in anything shared.
6. A level-2 heading "Change log", with one bullet per addition, giving the date, then what was added.
