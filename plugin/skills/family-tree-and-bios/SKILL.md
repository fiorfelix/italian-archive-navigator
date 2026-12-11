---
name: family-tree-and-bios
description: Build a family tree and biographies from the research. Use when the user asks for a family tree, a pedigree or descendants chart, biographies or life stories of ancestors, a summary of what has been found about a person or family, or a GEDCOM file for other genealogy software.
---

# Family tree and biographies

Turn the facts found in records into a family tree and short biographies, where every fact
shows its source and how certain it is.

## 1. Gather the facts in `people.yaml`

Keep one `people.yaml` in the archive (see the `organise-archive` skill), following
`references/people-schema.md`. For each person: names as written, sex, the facts (birth or
baptism, marriages, death or burial, occupation, residences), parents, spouses, and for every
fact its source and evidence label:

- `VERIFIED`: read from the original record image;
- `INDEX`: from an index entry, not yet checked against the act;
- `SECONDARY`: from a transcription, book or someone else's tree;
- `INFERENCE`: deduced (for example a birth year from an age);
- `FAMILY_ACCOUNT`: from family memory or papers.

When two sources disagree, keep both facts with their sources and say so; don't pick one
silently. Connect people only when the records support it (names, dates, parents and places
agree), and record an uncertain connection as `INFERENCE`.

## 2. People who may be alive

Anyone born after 1940, or born less than 100 years ago with no known death, is marked
`living: true` and shown only as "Living person", with no details, in the tree, biographies,
presentations and exports. Make a fuller copy only if the user explicitly asks, for their own
private use. For a person born after 1940 whose death is recorded, the user may ask to show
them; do it only for that person and only on request.

Users often start from themselves. A hidden person cannot be the starting person of a tree:
start it at the nearest ancestor who is not hidden, and say so.

## 3. The tree

- Build the page described in `references/tree-design.md` and save it as
  `outputs/<family>-tree.html`, with the people from `people.yaml` inside it. The page works
  offline, shows ancestors and descendants of any person, and lists each fact with its label
  and source.
- One tree per family line, plus a combined one when lines meet.
- In chat, show the same page as a private artifact; don't publish or share it unless the user
  asks.
- PDF: where a browser is available, print the page to PDF.
- GEDCOM: if asked, export following `references/gedcom.md`, leaving out living people.

## 4. Biographies

Write one Markdown file per person in the `bios` folder inside `outputs` (with the `.markdown`
extension; the person's `bio` field holds the file's name without it), following
`references/biography-guide.md`: a short narrative in plain language where every statement has
a footnote with its source and evidence label, uncertainty said plainly, and a list of open
questions and next records to look for (use the connector's `which_records_exist` and
`find_archive_contact` to suggest where).

## 5. Check before sharing

Before the user shares any output, remind them it contains family information, confirm living
people are hidden, and keep the files in their private archive.
