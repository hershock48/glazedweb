# Finished samples

Pieces Kevin approved, sent along with a job so a local model can see what
finished work looks like. A small model copies a good piece far better than it
follows a list of rules. The runner (`glaze/scripts/local.mjs`) adds one or two
to a job when there is room for them.

## Where they live

- This folder, for pieces that are safe to publish. This repo is public.
- `C:/ai-models/glazed-kit/private/samples/` on Kevin's machine, for client
  work: letters, replies, emails, anything with a client's name, price or
  findings in it. Nothing in that folder is ever copied here, and `glazed
  update` never touches it.

A practice case (`../practice/`) is a sample too. Its APPROVED section is a
piece Kevin approved, so a piece that has its facts on file goes there once and
feeds both the test and the samples. This folder is for a piece with no facts
to test against.

## The format

One `.md` file for each piece. A few lines at the top, then the piece as plain
text.

```
---
card: letter
client: suipis
what: headline, lead paragraph and the short version of a cold letter
approved: 2026-12-11
---

The piece, exactly as approved.
```

- `card` is the task card it is a sample for. Name two with a comma when the
  piece fits both.
- `client` is the client's slug. A job for that client never gets its own
  pieces as samples.
- `what` is one line saying what kind of piece it is. The runner uses it to
  pick: the sample whose line shares the most words with the task goes first,
  so say it the way a task would ("the What it costs section").
- `approved` is the date Kevin approved it. Newer pieces go first.

## What makes a good one

- One part of a piece, about 250 words or fewer: a lead, one finding, a cost
  section, one email. A whole letter does not fit beside the job on an 8K
  model, and all the samples in one job share 1,800 tokens.
- Approved as it stands. A draft Kevin reworked is a lesson
  (`../lessons.md`), and his finished version is the sample.
- Plain text. Links written out, no HTML.

## What a sample cannot do

It teaches shape and voice. Its facts belong to another business, the prompt
says so, and the made-up-facts check counts nothing in a sample as given: a
price or a name lifted from one is flagged like any other invention.

To see what samples add, run the practice test with and without them:

```
node glaze/scripts/local.mjs practice --no-samples --label without
node glaze/scripts/local.mjs practice --label with
```
