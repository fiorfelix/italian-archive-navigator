---
name: collect-register-pages
description: Guide the user to get images of Italian register pages to read (images to study, not certified copies from an office). Use when the user wants pages from Portale Antenati, FamilySearch, a State Archive, a diocese or another source, asks how to get or save register images, or wants a checklist of pages to collect.
---

# Collect register pages

Help the user get the pages they need, the proper way for each source. The user collects the
pages themselves; you find the right register, explain each source's own route, and keep track
of what is still missing.

## 1. Find the register first

Use the connector's `which_records_exist` and `find_archive_contact` to know which archive and
series hold the year and event, and `register_guide` to know what the register looks like.
Ask the user for the comune, years, register types and surnames.

## 2. Explain the route for that source

Look the source up in `references/sources.md` and tell the user how it works there. For a
source not listed, the user checks the site's own terms and help pages; the connector's
`find_archive_contact` gives the official contact of the office that holds the register.

- Never try to get around a sign-in, CAPTCHA, block or limit, and never suggest a third-party
  tool for it.
- Don't operate the user's browser or computer to page through a viewer, open pages or take
  screenshots for them. The user gets the pages; you guide them.
- Nothing beyond the Claude app they already use is needed. Don't ask them to add software.
- When a page needs a sign-in, or you cannot reach it: the user opens it themselves, saves or
  photographs the page, attaches it here, and pastes the page's web address. The address and
  today's date go into the citation (`cite_source`) and the sources table.

## 3. Make a checklist

For the pages the user needs, write a checklist: register, year, series, act or image number,
and where each page is in the source (archive, fonds, series, year, image number, viewer page).
Give the file name for each page so the `read-register-pages` and `organise-archive` skills pick
it up: `<comune>_<year>_<series>_img<M>.<ext>`, where `M` is the image number shown by the
source. File names use only lowercase letters, digits, dots, underscores and hyphens.

Tick pages off as the user adds them, and say what is still missing.

## 4. When the source has no copy online

Offer a written request: the connector's `draft_request_letter` drafts the letter for a Comune
or State Archive (ask about fees and formats). Or the user photographs the pages in the reading
room, where the archive allows it, under its rules.

## 5. Then

Hand over to `read-register-pages` to read the pages, and `organise-archive` to keep them tidy,
with one row in `sources.csv` for the register (where it is in its source, its terms of use,
and the page files).
