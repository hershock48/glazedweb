# The practice test

Work Kevin approved, turned into test jobs. Each case holds a task, the facts
the job would have had, and the piece Kevin approved as the answer. The runner
writes the job the way a real run does, then scores the draft against the
approved piece. When a lesson or a card changes, the cases are
rerun, and the score says whether the drafts got better or worse.

```
node glaze/scripts/local.mjs practice              every case
node glaze/scripts/local.mjs practice cost         cases with "cost" in the name
node glaze/scripts/local.mjs practice --card email one card's cases
node glaze/scripts/local.mjs practice --list       list them and stop
```

From anywhere on Kevin's machine: `C:\ai-models\glazed-kit\glazed practice`.

## Where the cases live

- This folder, for cases that are safe to publish. This repo is public.
- `C:/ai-models/glazed-kit/private/practice/` on Kevin's machine, for cases
  built from client work. Nothing in that folder is ever copied here.

## The format

One `.md` file for each case.

```
---
card: letter
client: longhurst
what: the What it costs section of a cold letter, with a market comparison
approved: 2026-12-02
never: cheaper than | starting from
---

## TASK

What a person would type after --task.

## FACTS

The facts the job would have had, as plain notes.

## APPROVED

The piece Kevin approved, as plain text.
```

- `card`, `client`, `what` and `approved` mean what they mean on a sample
  (`../samples/README.md`). A case is also a sample for other clients' jobs.
  Write `sample: no` to keep it out, and `also-for: reply` to offer it to a
  second card.
- `never` is optional: phrases, separated by `|`, that cost ten points each if
  the draft uses them.
- `client-file: yes` adds `glaze/clients/<client>.md` to the facts, as
  `--client` does on a real run.

## How to write one

- Write FACTS as notes in your own words, with every number, date, name and
  link the approved piece uses. Do not paste the approved piece's sentences:
  the test is whether a model can write it from the facts.
- Leave out of FACTS anything the job would not have had. A fact only Kevin
  knew goes untested, and that is right.
- One part of a piece for each case: a lead, one finding, a cost section, one
  email. Small cases say which part of the job got worse.
- When Kevin says "learn from my drafts" and a pair in the drafts folder has
  its facts, the pair can become a case as well as a lesson: his final version
  is the APPROVED section.

## The score

Out of 100, in four parts (`glaze/scripts/lib/local-checks.mjs`):

- **Facts, 35.** Nothing made up. Twelve off for each number, price, date,
  time, phone number or link that the facts do not give, three for each name or
  small count to read.
- **Covers, 30.** The share of the approved piece's facts that the draft also
  uses. A fact in the approved piece that is not in FACTS is not counted.
- **Clean, 20.** The writing checker (`tells.mjs`). Seven off for each hard
  tell, two for each to read.
- **Shape, 15.** Between 0.6 and 1.5 times the approved length, and it ends
  with "Missing facts".

The score counts what can be counted. It cannot judge taste, so every run also
writes `report.md` with each draft beside the approved piece. Read that before
trusting a number.

## Reading a run

Results go to `C:/ai-models/glazed-kit/practice-runs/<date-time>/`, and one
line for each case goes to `practice-runs/history.jsonl`. The table shows each
score beside the last one for the same case on the same model.

- Every case is written with the same fixed seed, so two runs differ because
  the rules changed. A move of a few points on one case can still be noise.
  `--runs 3` writes each case three times and averages.
- Change one thing between runs, and name the run: `--label "fee lesson"`.
- `--no-samples` and `--no-edit` switch off the samples and the rewrite pass,
  to measure what each adds.
