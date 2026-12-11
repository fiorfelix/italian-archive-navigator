---
name: organise-archive
description: Set up and keep a tidy family-history archive. Use when the user asks where to save register pages, transcriptions, letters or results, wants their research organised, backed up or moved to Google Drive, or when another step (reading pages, building a tree) needs to save files.
---

# Organise the family-history archive

Keep everything the research produces in one predictable place, so pages, transcriptions,
letters and results can be found again and checked against their sources.

## 1. Decide where the archive lives

- **On the computer** (Claude Code, or Cowork on the computer): always keep a local folder.
  Ask the user where; suggest a `family-history/<project>` folder in their home folder if they
  have no preference.
- **Google Drive:** if the user has the Google Drive connector, ask once whether they want a
  copy of the archive in their own Drive as well (a folder with the same layout). Keep the copy
  only if they say yes, and remember the answer in the overview file. Create it as a
  **private** folder. Never share it or move it into a shared drive without the user asking.
- **In chat** (no local folder): if Google Drive is connected, ask whether to save there;
  otherwise say that nothing is being saved, that results stay in this conversation, and that
  connecting Google Drive would let them be kept.

## 2. Layout

Create this layout (see `references/archive-layout.md` for details and examples):

- the project folder
  - `overview.markdown`: what is where, the surnames and places being researched, privacy note
  - `sources.csv`: one row per register or document used
  - `acts.csv`: one row per act found
  - `people.yaml`: the people and facts found (used for the tree and biographies)
  - `registers`, with a folder per comune and per series inside: page images as obtained, and
    one progress note per register (pages read so far, last act read, surnames searched)
  - `indexes`, with a folder per comune inside: index pages and their transcriptions
  - `acts`, with a folder per comune inside: crops and transcriptions of individual acts
  - `letters`, with `sent` and `replies` folders inside
  - `outputs/`: trees, biographies, presentations

## 3. Naming

Use lowercase names without spaces, with Italian series names (`nati`, `matrimoni`, `morti`,
`pubblicazioni`, `leva`, `ruoli`):

- whole pages, in the `registers` folder: `<comune>_<year>_<series>_img<M>.<ext>`;
- act images, in the `acts` folder: `<comune>_<year>_<series>_act<N>_img<M>_<part>.<ext>`,
  where `part` is `head`, `body`, `margin`, `witnesses` or `end`. Crops are optional: make them
  only where images can be edited;
- index pages, in the `indexes` folder: `<comune>_<years>_<series>_index_img<M>.<ext>`;
- transcriptions: one text file per act, in the `acts` folder, named
  `<comune>_<year>_<series>_act<N>`; for an index page, the same name as the image;
- progress notes: `<comune>_<year>_<series>_progress`, next to the page images.

`img<M>` is the image number in the source (for example the viewer's page number), written
with three digits (`img045`), so the user can find the original again.

## 4. Keep the tables current

- `sources.csv` has one row per register or document, not per page. When the first page of a
  register is added, add its row: where it came from (the register in the source's own viewer,
  archive, fonds, series, year), how it was obtained (saved by the user, photograph, received
  from an office), the date, the source's terms of use, and the file names. When more pages of
  the same register arrive, add their file names to that row.
- Every time an act is found, add a row to `acts.csv` (columns in the reference), with the
  citation from the connector's `cite_source` tool and the evidence label.
- Never overwrite a file silently. If a better copy of a page arrives, keep both and note which
  is which.

## 5. Privacy and safety

- Family data stays in the user's own folder and Drive. Don't upload it anywhere else, and don't
  put it in public places (public repositories, shared folders) unless the user asks.
- People who may be alive (born after 1940, or less than 100 years ago without a death record)
  are kept private: record them, but leave their details out of anything shared.
- Suggest a backup when the archive grows: the Drive copy, if the user agreed to one, or a
  dated archive file.
- Keep a short change log at the end of `overview.markdown` (date, what was added).
