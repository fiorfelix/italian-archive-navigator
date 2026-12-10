# Biography guide

A biography tells a person's life from the records, readably, without claiming more than the
records show.

## Structure

In this order.

1. A level-1 heading with the person's name and years, for example "Giuseppe Rossi (1880–1952)".
2. The life in a few paragraphs of prose, in date order. Each statement ends with a footnote
   marker. For example, Giuseppe Antonio Rossi was born on 5 March 1880 in Montefiore, son of
   Luigi, a farmer, and Maria Bianchi [footnote 1]. In 1905 he married Rosa Verdi there
   [footnote 2].
3. A level-2 heading "Open questions", with one bullet per question and the next record to
   check. For example, Where did the family live before 1880? Next: the 1871–1881 population
   register (Comune).
4. The footnotes, using Markdown footnote syntax, each with the citation and the evidence label.
   For example, footnote 1 reads Comune di Montefiore, Nati 1880, atto n. 45 (VERIFIED); footnote 2 reads
   Comune di Montefiore, Matrimoni 1905, index (INDEX: act not yet seen).

## Writing rules

- Every statement has a footnote with its citation and evidence label.
- Say how certain things are: "the records show", "probably" (INFERENCE), "according to the
  family" (FAMILY_ACCOUNT). Never present an inference as a fact.
- Place events in context only when it's factual and relevant (for example the comune's name
  or province at the time, from the connector's `resolve_comune_history`).
- Keep it short: a few paragraphs, then open questions with suggested next records.
- Living people: not described; mention only that there are living descendants if relevant.
