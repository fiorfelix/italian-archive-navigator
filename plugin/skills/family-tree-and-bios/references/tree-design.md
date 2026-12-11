# Family tree page: design

What the tree page looks like and does. Build it as one self-contained page that opens offline
from the archive folder: everything inline, no outside files, fonts or libraries, and the
people embedded in the page itself as a JSON data block with the fields below.

## Data

The people come from `people.yaml` (fields in `people-schema.md`): id, given name, surname,
sex, parents (up to two ids), spouses, facts (type, date, place, value, evidence, source), an
optional biography file and notes, and `living`. The page also has a title (for example
"Rossi family") and a starting person, who must not be marked living.

For anyone marked living, put only the id, `living: true`, parents and spouses in the page: no
names, dates, facts or notes. Spouses are mutual: if A lists B, show B with A too. A marriage
fact goes on both spouses. Keep facts in the order they appear in `people.yaml`; order children
by birth year.

## Layout

- **Header:** the title; a "Person" menu listing everyone not marked living, sorted by name
  with their years; two toggle buttons, **Ancestors** and **Descendants** (one view at a time);
  and a small legend of the five evidence labels in their colours. A thin stripe under the
  header in three equal parts: green `#009246`, white, red `#ce2b37`.
- **Main area, left:** the chart for the chosen person. **Right:** a details panel (about 360
  pixels wide, a card with a border and rounded corners) that shows the selected person. On a
  narrow screen the panel moves below the chart.
- **Person card:** a small rounded box with the name (surname first, bold) and below it the
  years in a muted colour, for example `1880–1952`, `c.1855–`, `bef.1820–1871`. Approximate
  dates show `c.`, `bef.` or `aft.` before the year. When a person has two birth or two death
  facts that disagree, the card uses the first and the details panel shows both. When only one
  parent is known, the other is a dashed empty card saying "unknown"; when neither is known,
  the branch ends. Clicking a card shows that person in the details panel; the selected card
  has an accent border.

## Ancestors view

Columns from left to right: Person, Parents, Grandparents, Great-grandparents,
2× great-grandparents (stop early when no one has parents). Each column lists the cards of that
generation, father before mother (by `sex`; a lone mother sits in the mother's place), spaced
evenly so each pair sits beside its child.

## Descendants view

A nested list starting from the chosen person: each card, then its spouses in muted text
(`∞ Name`), then the children indented beneath with a thin line on the left. Up to six
generations; a person reached twice is shown once. A living person is shown as a "Living
person" card only: their spouses are not named and their children are not expanded.

## Details panel

The person's name, then one row per fact: type, date (written out, for example 5 March 1880,
or as recorded when approximate), place and value joined by `·`, the evidence label as a
small coloured badge, and the source below it in smaller muted text. When two facts disagree,
add a short note under them saying the sources disagree. Then, if the person has a biography,
a "Biography" entry that shows its text inside the panel: embed each biography's text in the
page's data, so it opens offline and in chat (a page cannot open another file there). Then
notes. A living
person's card can be clicked, but the panel says only "Details of people who may be alive are
not shown."

## Living people

Anyone marked living appears only as "Living person", with no dates or facts, and is left out
of the Person menu; clicking the card shows only the notice above.

## Colours

Light by default, dark when the device prefers dark. Evidence colours (light / dark):
VERIFIED green `#0b6b3a` / `#3fbf7f`, INDEX blue `#2f5d9c` / `#7aa7e8`, SECONDARY amber
`#7a5a12` / `#d7b45a`, INFERENCE purple `#8a3b8f` / `#d28ad6`, FAMILY_ACCOUNT red `#a2342a` /
`#f08a7d`. Background warm off-white `#fbf8f2` (dark `#16151b`), cards white (dark `#1f1e26`),
lines `#cfc6b6` (dark `#44414e`), text `#22212a` (dark `#ecebf0`), muted text `#5d5a66` (dark
`#a7a4b2`), accent for the selected card and pressed button green `#0b6b3a` (dark `#3fbf7f`).
System font, 15 px.

## Printing

When printed, hide the menu, buttons and details panel and print on white, so the chart alone
makes a clean PDF.

## Example data

Use invented example people while testing, such as Giuseppe Rossi, born 5 March 1880 in
Montefiore (VERIFIED, Nati 1880 act 45), son of Luigi Rossi, contadino (VERIFIED, same act), and
Maria Bianchi, born about 1855 (INFERENCE, from her age), married Rosa Verdi in 1905 (INDEX);
one child of Giuseppe and Rosa marked living.
