# The local kit: Glazed Web on the models in this computer

Written 2026-12-12 for Kevin, after he asked how to use the local models more,
and in particular how to keep making Glazed Web work on a day with no internet.

## What it is

The models in LM Studio know nothing about Glazed Web. They also hold only a
few pages at a time. Qwen3.8, the best writer here, holds about 6,000 words;
gpt-oss holds about 24,000. The whole glaze kit (glaze.md, the standards, the
client files) is closer to 30,000 words, so pasting it in does not work.

So the kit gives them Glazed Web in small pieces:

- **The house brief** (`house.md`). One page: who we are, what we sell, the
  voice, the AI-writing tells to avoid, and the rule that comes first: never
  invent a fact, write a placeholder instead. It goes with every job.
- **One card per kind of job** (`cards/`). The shape of that job, its rules,
  one good example and one bad one.
- **Your facts.** A plain text file you write for the job: names, numbers,
  findings, prices. The models only know what is in it.

A runner script puts the three together and sends them to the right model.
It checks the draft for AI-writing tells, has the model fix what it finds,
and saves the draft for you to read:

```
your facts + the job
      |
house brief + the card for that job
      |
the model on this computer (picked for the job)
      |
draft --> the writing checker --> one rewrite pass
      |
C:\ai-models\glazed-kit\drafts\  (you read it here)
```

Nothing gets sent or deployed. Every draft waits for you.

## The chat window

Built 2026-12-16, because Kevin would rather type to it than run commands.
Double-click **Glazed Web** on the desktop and type what you need:

- "write a text to derek asking for the new menu, we need it by monday"
- "shorter", "its thursday not friday", "take out the last line"
- "what do we charge for a one page site?", "what is still open with devine"

It works out whether you want something new written, a change to the last
draft, or an answer. It finds the client by name and adds their file. When a
name is in more than one file, like Katy, it asks which one. When a client is
only mentioned (a new lead writes "we saw the site you did for DeVine"), it asks
whether the piece is for them, and keeps their file closed if it is not. The first
message of the day takes about 20 seconds while the model loads; after that a
short email takes 4 to 20 seconds and a whole letter takes under a minute.

On every draft:

- **Copy** puts it on the clipboard. Nothing is ever sent for you.
- **Edit it myself** saves your version beside the draft. Claude reads the two
  together when you say "learn from my drafts". What you put in your version
  counts as true for the rest of that chat.
- The two boxes at the top change the kind of piece or the client, and it
  writes it again.
- Under the draft it lists what it still needs from you and anything it said
  that nobody told it.

**Days and dates** are worked out by the program, never by the model. "Tomorrow"
and "friday" count from the day you typed them, and a weekday that does not match
its date is flagged. A deadline you did not set is flagged too.

**Long client files.** DeVine's file is too long for the better writer, so the
program picks the parts that match what you asked. If it misses something you
know is in there, say it in the chat.

**Teaching it.** Point at something you typed, choose "Make this a rule", and
every matching job follows it from then on, with or without the internet. The
rules are in `<kit>/private/lessons.md`, and "Rules you taught it" lists them
and takes them off.

**Attach** takes text files and pictures. A picture gets the screen review. For
a PDF or a Word file, paste the words.

It runs on this computer only. Chats are in `<kit>/chats/`; removing one moves
it to `removed` inside that folder. Ten minutes after you close the window it
takes the models off the graphics card and stops.

If the icon is ever missing: `glazed shortcut`.

## Ask anything

Built 2026-12-16, for the day the power or the internet is out and the question
is not about websites. **Ask anything** is the second button in the chat window.
Type the question, or attach a picture of the thing. House rules, clients and
drafts stay out of it.

1. **Emergencies come first, and no model writes them.** Twelve cards (bleeding,
   not breathing, choking, both of those for a baby, a swallowed battery, poison, generators and carbon
   monoxide, electric shock, burns, cold, water) hold fixed steps from official sources, in
   `chat/emergencies.md`. When a question matches one it is on screen at once,
   before the model wakes up. The model is the second net: it reads the question
   for danger in wording the patterns miss. Any line of its answer that speaks on
   what a card settles is taken out by the program. When you only want the background,
   start with "just curious". A card still comes up if the model sees a real danger.
2. **Then it looks in the books.** It searches the shelf, picks the pages that
   help, and answers from them. Each [number] is a page you can open and read.
3. **When no page covers it, it says the answer is from memory.** Treat that like
   advice from someone who read a lot and never did the job.
4. **An amount no page gives is called out under the answer.** Medicine, canning,
   bleach and lye. It has made up a honey dose for a swallowed battery and halved the
   vinegar in canned tomatoes, so the bar with the pink edge means stop and check.
5. **A phone number no page gives is called out the same way.** Asked for the power
   company's outage line it gave a number that looked right and was not theirs. A
   number counts as given when it is on a page it read, in the steps, in a file you
   attached or in something you typed. It is also told to write no number it was not
   given, and to say where you will find it: the bill, the meter, the back of the card.
   Seven national lines are the exception, written into its instructions: 911, 988,
   811, Poison Help, the SAMHSA helpline, the domestic violence hotline and the
   Disaster Distress Helpline. Every one but 911 was read off its own site on
   2026-12-23 (samhsa.gov, call811.com, poisonhelp.org, thehotline.org). A 555 number
   in a sample is left alone. It cannot tell whether a number printed in a book
   is still in service.

It is a reference desk and not a doctor or an electrician. Open the page before
doing anything that could hurt someone. It also needs power: with the grid down,
this computer and its graphics card run only as long as a generator or a big
battery runs them. Keep the Kiwix and Organic Maps apps on a phone as the spare.

How it measured on 2026-12-16: 22 emergencies in wording it had never been tuned
on, 19 got the right card, and the AI put up no card on 12 ordinary questions (the
word patterns put up two). On 2026-12-18, with 29 books and Wikipedia on the shelf,
it was 55 of 58 emergencies, and the three it missed have their own patterns now.

How the book search measured on 2026-12-23, after it was rebuilt: 61 everyday
questions, written and answered ahead of time, with all 29 books. For the 20 that
have one known right page, that page was among the ones the AI chooses from 15
times, against 7 before. A reader who could not tell the old answers from the new
graded both: 55 right, 5 partly right and 1 wrong, against 46, 11 and 4 before.
A first grading, before the guidance books got their head start and two rules
were added, had it at 48, 10 and 3 against 47, 8 and 6. So part of the gain is
those last fixes, and a few answers either way is how one run and one reader
differ from the next. An answer takes about 17 seconds, and the search is one to
three seconds of that.

What it still gets wrong. A table cut from the middle of a page loses its heading:
asked about green beans it gave the times for lima beans, which is longer than
needed and so on the safe side. And it passes on what a page says even when the
page is old advice, like car antifreeze in a toilet tank.

The phone number it made up for Consumers Energy, in that run and the one before,
was dealt with later the same day (point 5 above). The 61 questions were run again
with the phone rule and one more rule, breaker off before any outlet cover comes
off, and graded blind against the run above: 51 right, 8 partly, 2 wrong on both
sides, with 2 harmful answers before and none after. The power company answer now
says it does not know and sends him to the bill. A first try without the outlet
rule made the dead-outlets answer open the boxes with the power on, which is why
that rule is there: any change to its instructions rewords nearly every answer, so
the whole set is run again each time.

**The shelf.** `<kit>/books`. Each book is a `.zim` file from the free Kiwix
library, with its word index beside it (`<name>.v3.db`). `glazed books` lists
them, `glazed books add ifixit/ifixit_en_all_2026-12` downloads one, checks it
arrived whole and indexes it (names are at download.kiwix.org/zim). About 100,000
pages index in one to five minutes (scanned pages are the slow ones), and the
full Wikipedia took three and a half hours on 2026-12-23. To remove one, close
the window and delete both files.

**How it finds a page.** It searches your own words every time, beside the
searches the AI writes. It also tries your words against the other names the
encyclopedias keep for their pages, so "heart attack" opens the page the book
calls Myocardial infarction and "Zoloft" opens Sertraline. Each way of asking
sends its own best passages to be read and puts them in its own order, and what
you typed counts double against a search the AI wrote. The guidance books
(Ready.gov, the NHS medicines, the Army's medical manuals, the survival library)
always have their best pages read and get a head start, because a forum thread
repeats your question in its title and an agency's page is called "Food". Before
the AI chooses pages it is shown the part of each one that has your words in it.

**Scanned books.** Some of the manuals are photographs of printed pages. Those
are read by machine when the book is indexed, and the answer and the page link
both say "scanned page". A machine misreads a digit now and then, so check any
number from a scanned page against the page itself.

**British medicine pages.** The NHS medicines book was written for Britain,
where the same medicine is sold in other strengths. The AI is told to give the
dose in milligrams and send you to the strength printed on your own bottle.

**When the index changes shape.** The number in the index's name goes up, and
`glazed books` builds the new ones beside the old. The old ones are left alone
until `glazed books sweep` is run, which deletes them. `glazed books` says how
many there are and how much room they take.

## On a day with no internet

**The quick way** is the chat window. It needs no connection.

**From a terminal.** Open PowerShell anywhere and run:

```
C:\ai-models\glazed-kit\glazed run email --task "Ask Dana for her hours by Friday" --facts C:\notes\dana.txt
```

Swap `email` for any card below. The draft path prints at the end. To see
the cards, run `C:\ai-models\glazed-kit\glazed cards`. To check the machine,
`C:\ai-models\glazed-kit\glazed doctor`.

**The by-hand way, in LM Studio's chat window.** Open
`C:\ai-models\glazed-kit\system-prompts\`, open the card you need (say
`letter.txt`) and copy all of it. In LM Studio, load the model from the table
below, paste it into the System Prompt box, and save it as a preset named
"Glazed: Letter" so next time it is one click. Then paste your facts and ask.
Left alone, Qwen can think for a minute before it writes a word. The runner
switches that off for it. In the chat window, look for a thinking or
reasoning switch on the model and turn it off; if there is none, use the
runner for Qwen jobs.

## It learns from our work

Everything we settle together reaches the local models without you doing
anything:

```
you and Claude work on something, and you correct or decide something
      |
Claude writes it down where the kit reads it: a card, the house brief,
a client file, or a one-line lesson in lessons.md
      |
it merges on GitHub
      |
the next time the kit runs with the internet on, it copies the change down
(at most every six hours; "glazed update" does it now)
      |
the local models get it with every job it belongs to
```

And the other way:

```
a local model writes a draft --> you fix it --> you save your version
beside it as <name>.final.md
      |
the next time you work with Claude, say "learn from my drafts"
      |
Claude turns what you changed into lessons, and the loop above takes over
```

**Lessons** (`lessons.md`) are your corrections written as one-line rules:
never total the 99-cent fee on a shop's screens, demo boxes say "your", leave
Square off the page. Each lesson goes only to the jobs it is about, and a
lesson wins over anything in a card. The ones in there today are taken from
things you said in earlier sessions.

**Claude's notes on a client.** Add `--client gathering --notes` and the job
also gets what Claude has written down about that client while working with
you: who to name, what is settled, what not to say. The notes are long, so
the job moves to gpt-oss, and they are internal, so read the draft for
anything that should not go out.

**What runs on your computer.** The kit runs code from your own glazedweb
repo on GitHub, the same code every Claude session works from. The refresh
it does on its own takes only what has been merged into main, and only from
that one repo. A branch that is not merged comes down only when someone runs
`glazed update --branch` by hand.

**Why not train the models on our conversations?** Three reasons. Your
graphics card cannot train a model this size well. A rule trained in stays
in after you change your mind, where a lesson is one line to edit. And
Anthropic's terms restrict using Claude's writing to train other AI models.

Looked at again on 2026-12-19. Training cannot teach it facts: a fact it can
look up in a book beats a fact trained in, and training facts in makes a model
make up more. The one thing training could add is your own voice, and that needs
75 to 100 emails you wrote yourself. None are saved yet. So the order is: use
it, fix its drafts with **Edit it myself**, and say "learn from my drafts".

## Three things that keep the drafts good

**They see work you approved.** A small model copies a good piece far better
than it follows a list of rules. So when there is room, a job also carries one
or two finished pieces you approved: a lead paragraph, a cost section, one
finding. The model is told their facts belong to another business, and a job
for a client never gets that client's own pieces. Client work stays on this
computer, in `C:\ai-models\glazed-kit\private`, because the glazedweb repo is
public. `--no-samples` leaves them out.

**Every draft is checked for made-up facts.** After a draft is written, the
runner looks up every number, price, date, day, time, phone number, link and
name in it against the facts the job was given. This is plain matching with
no model in it, so it cannot be talked around. Anything the facts do not give
is listed under NOT IN YOUR FACTS, and the rewrite pass is told to replace it
with the right fact or a placeholder. Names and small counts the facts do not
use are listed apart, because they are often a fair reading. To check a draft
by hand against a facts file:

```
C:\ai-models\glazed-kit\glazed check draft.md --facts notes.txt
```

**And for made-up statements.** Matching cannot see a wrong claim made of
ordinary words. Asked to tell someone their site was live, a draft added that
"ordering is connected to your register". So the model also reads its own draft
back, one sentence at a time, and names what nobody told it
(`glaze/scripts/lib/claims.mjs`). The rewrite takes those out, and whatever is
left is listed under the draft. On 42 short test drafts it caught all 22
invented statements and wrongly questioned 5 of 61 good sentences.

It is still a model reading, so it can miss one, and neither check sees a real
number attached to the wrong thing. Your read still counts.

**The practice test.** Work you approved becomes test jobs: the same facts
in, your piece as the answer. Each draft gets a score out of 100 for made-up
facts, how many of your piece's facts it used, writing tells and length, and
the table shows it beside the last run's score. When a lesson or a card
changes, the test is run again and the number says whether the drafts got
better or worse.

```
C:\ai-models\glazed-kit\glazed practice
```

It takes a few minutes and writes a report with every draft beside the piece
you approved. The score counts what can be counted. It cannot judge taste, so
the report is there to be read. How to add a case is in
`practice/README.md`; how to add a sample is in `samples/README.md`.

## Which model does what

Measured on this computer on 2026-12-12, on the same jobs side by side.

| Job | Model | Why |
|---|---|---|
| Letters, site copy, emails, intake questions, brand | Qwen3.8 27B, thinking off | Wrote the most specific copy: the address, the price and the owner's own line in a bakery hero, where gpt-oss left out the phone and the sell-out. Writes faster than you read. |
| Screenshot review | Qwen3.8 27B | Found the broken images, four lines cut off at the edge and the missing phone link on a broken page. Gemma 4 found one small thing on the same picture. |
| Jobs too big for Qwen (long notes, a whole letter with a lot of facts) | gpt-oss 20B | Holds four times as much, and writes a little more generic copy. The runner switches to it on its own. |
| Code | Devstral Small 2 | Wrote a correct one-line change, marked the unknown as a placeholder. |
| Backup eyes | Gemma 4 26B | Weaker at review. Load it by hand if Qwen is busy. |
| Nothing | Phi-4-mini, Ornith 1.5, Qwen3.6 35B | Phi is too small for client work. Ornith is untested. Qwen3.6 does not fit on the card and crawls. |

One model is loaded at a time. Two on a 16 GB card push both off the graphics
card and everything slows to a crawl.

## The cards

| Card | What it makes |
|---|---|
| `letter` | The proposal letter to a cold prospect, in the Suipi's letter's shape, ending on Launch. Whole, or one section at a time. |
| `reply` | A reply to a business that came to us. Shorter, no audit, no hook. |
| `site-copy` | The words on a client's site, labeled so they paste into the facts file. |
| `email` | A short email or text. One ask and a date. |
| `intake` | The questions for a new client, trimmed to what we do not know yet. |
| `client-file` | Your notes or a call turned into a `glaze/clients/` file. |
| `process` | Where a job stands and what is left to do. |
| `brand` | The studio's colors and credit line, or a client's palette and type. |
| `code` | A change to a site, as a diff. |
| `review` | A screenshot checked for what a visitor would hit. |
| `edit` | The rewrite pass. The runner uses it; you do not call it. |

## Writing the facts file

The model only knows what you give it. A good facts file is short and has:

- the business name, the owner's first name, the town
- for a letter: each finding with the date you checked it and the link that
  proves it
- the price for this job, typed by you (the runner adds the menu prices from
  `lib/pricing.js` on its own)
- anything the owner said in their own words, in quotes
- what you do not know yet, so it stays a placeholder

`--client copperac` adds that client's file from `glaze/clients/`, the
lasting parts only. Add `--notes` for Claude's notes on them too.

## What the first tests showed

On a full Suipi's letter, Qwen got the order, the numbers and the ownership
paragraph right. It also stretched one dish's price gap into "dishes cost
$7.80 more", gave the 99-cent fee a reason nobody gave it, and made up the
list of things the demo waits on. The house brief now forbids all three, and
the second run used a placeholder instead. But that is the nature of these
models: **they fill gaps with plausible things.** Read every draft against
your facts before it goes anywhere, and give client copy a Claude pass once
you are back online.

The practice test's first runs, 2026-12-12, on Qwen3.8, each case written
three times:

- Handed complete facts, the drafts average 94 out of 100 across eight cases
  cut from your letters, with nothing made up in any of them.
- With facts left out on purpose, two of three first drafts of an email added
  "by Friday", a deadline nobody set. It came from the email card's own
  example. The made-up-facts check caught both and the rewrite took them out:
  77 before the rewrite, 90 after. The card now says a deadline needs a fact,
  and first drafts went from 77 to 84.
- Samples did not move the score: 94 without them and 94 with. They did change
  the layout. Cost sections took the price line and the short paragraph under
  it, the way your letters set them. Twice a draft borrowed a phrase from a
  sample ("section three"), and the check listed it. They are on because the
  layout is closer to yours and the check catches what they leak. If a later
  run shows them costing points, turn them off.

## What works offline, and what waits

| Works with no internet | Waits for the connection |
|---|---|
| Drafting letters, copy, emails, questions, client files | Sending anything |
| Building and changing sites in the 35 projects that have their parts installed | Deploying to Vercel, pushing to GitHub |
| The writing checker, the auditor and the width check | Looking at a live site, research on a prospect |
| Reviewing screenshots of a local build | Payments, Stripe, domains, DNS |
| Questions on anything, from the books on the shelf | Adding a book |
| The menu prices and client files on disk | Installing anything new |

## Things you were not thinking of

1. **Run the readiness check while you are online.** `glazed doctor` lists
   every gap, and every gap is a download. On 2026-12-12 it found two:
   - Ten site projects cannot build offline because their parts were never
     installed: bangrants, beanumber-rls, campbarber, chism-chicken-ranch,
     glazedweb-burmacenter, louies, ruintheparty, superduper, superduperr,
     YDO. Running `npm install` in each one while online fixes it.
   - The shelf is not filled. The shelf is the offline copy of Wikipedia,
     maps and coding docs we built in September on its own branch. It was
     never merged and has nothing on it, because it waits on the 2 TB drive.
     Without it there is no research and no looking anything up.
     Since 2026-12-18 that is half fixed: 29 reference books, Wikipedia and
     the maps among them, are in `<kit>/books` and Ask anything reads them.
     The coding docs are still missing.
2. **Fonts.** A site that loads a Google font downloads it when it builds.
   With no internet, a build that adds a new font fails. The code card tells
   the model to use fonts already in the project.
3. **Pictures.** Nothing here can make an image. The models can look at a
   photo or screenshot, and that is all. Photos have to be on disk already.
4. **One computer.** The models, the projects and the kit all live on this
   PC. If it dies on the bad day, so does all of it. The shelf's sealed
   backup onto the drive is the answer, once there is a drive.
5. **Installers.** LM Studio and Node cannot be reinstalled with no internet.
   Keep their installers on the drive with the shelf.
6. **It keeps itself fresh, as long as it sees the internet now and then.**
   The kit keeps its own small copy of the rules in
   `C:\ai-models\glazed-kit\source` and refreshes it from GitHub on its own.
   Do not edit files in that folder, because each refresh replaces them.
   If the kit has gone a long time without a connection, `glazed doctor`
   shows the date of the rules it has.
7. **Practice once.** Unplug the internet for an hour and write one real
   email and one page of copy with the kit. The gaps show up fast, and it is
   better to find them on a quiet afternoon.

## Keeping the cards right

The cards are short versions of rules that live in `glaze.md`,
`glaze/standards.md`, `glaze/writing-tells.md`, `glaze/proposal.md`,
`glaze/intake.md`, `glaze/launch.md` and `glaze/brand.md`. When one of those
changes, change the matching card in the same commit. Prices are never
copied into a card; the runner reads `lib/pricing.js` each time.

After a card, the house brief or a lesson changes, run the practice test
(`node glaze/scripts/local.mjs practice --label "what changed"`) and put the
score before and after in the pull request. A change that lowers it gets
another look before it merges. When Kevin approves a new kind of piece, cut a
practice case from it (`practice/README.md`), so the next change is measured
against it too.

When Kevin corrects something in a session and the correction is a rule, add
it to `lessons.md` in the same pull request as the fix (the format is at the
top of that file). When a lesson has been folded into a card or the house
brief, delete it from the list. A fact about one client goes in its client
file, never in a lesson.
