# Register sources and how the user gets pages from them

Checked November 2026. Terms change: if a source's own pages say something different now,
follow the source.

All the main sources of Italian civil, parish and military register images are used by hand:
the user views the pages and saves copies with the source's own tools, within its terms.

| Source                                   | Holds                                                 | How the user gets pages                                    |
| ---------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------- |
| Portale Antenati (Ministry of Culture)   | State Archives' civil registers, some military lists  | Sign in to the portal's user area and save from its viewer |
| FamilySearch                             | Italian civil and parish registers                    | Sign in and save from its viewer, for personal use         |
| State Archives' own sites                | Inventories, some digitised series                    | View online, or ask the archive for copies                 |
| Diocesan and parish archives             | Parish registers                                      | Ask the archive; often viewing only                        |
| Kirchenbücher Südtirol                   | Bozen-Brixen parish registers 1565–1923               | View online; ask the diocese for copies                    |
| Opera di Santa Maria del Fiore, Florence | Florence baptisms 1450–1900                           | View online; ask the Opera for copies                      |

## Portale Antenati

Find the register in the portal (archive, then fonds, comune, year and type). Sign in to the
user area and save the pages you need with the portal's own button, within its permitted uses.
Save each page into the archive as `registers/<comune>/<series>/<comune>_<year>_<series>_img<M>.jpg`,
where `M` is the image number shown in the viewer, and note in `sources.csv` where the page is
(archive, fonds, register, image number).

## FamilySearch

Sign in, open the image, and save or print it with the site's own tools where offered, for
personal use. Name and note the file as above.

## State Archives, dioceses, parishes, Comuni

Ask for reproductions in writing (the connector's `draft_request_letter` drafts the letter for a
Comune or State Archive; ask about fees and formats), or photograph in the reading room where
the archive allows it, under its rules.

## Sources with a viewer but no way to save

Read on screen, write down the reference (archive, series, year, act, image number, viewer
page) and request a copy from the holder if needed.
