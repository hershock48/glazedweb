# Lessons from real work

What Kevin corrected or settled while working with Claude, written so a local
model can follow it. The runner (`glaze/scripts/local.mjs`) sends these with
every job: a lesson goes to the cards named in its brackets, and `writing`
means every card that writes prose (letter, reply, site-copy, email, intake,
brand). A lesson wins over anything in the house brief or a card. The packed
system prompts carry them too.

How a lesson gets here:

- Kevin corrects something in a session (copy, a demo, a pitch, a screen) and
  the correction is a rule that holds beyond one client. The session
  that heard it adds one line here in the same pull request as the fix.
- Kevin fixes a draft the local models wrote and saves his version beside it
  as `<name>.final.md` in the kit's drafts folder. The next Claude session that
  reads the pair turns each real difference into a line here, then moves the
  pair to `drafts/learned/`.
- A fact about one client goes in that client's file in `glaze/clients/`,
  never here.

How to write one: one line, the date the rule was set, the cards in brackets,
the rule in plain words a model can follow without the story behind it, then
where it came from in parentheses. Quote Kevin when his words are the rule.
When a card or the house brief takes a lesson in, delete the line here, so the
list stays short: everything below goes into every job and costs room.

## Lessons

- 2026-09-01 [site-copy, code] Never show a total of the 99-cent order fees on any screen the shop sees (dashboard, report, workroom). The fee shows only as a line on each customer's receipt. (Kevin: "why is this on there? remove.")
- 2026-09-01 [writing] Payment copy says what the customer does and what they get: tap pay, confirm once, done. No technical words for how payments work, and no folksy stand-ins for them either. (Kevin: "Remember what these people want: easy, simple, better, safer.")
- 2026-09-14 [letter, reply, email] Name a competitor only when it loses on sight: DoorDash, Uber Eats and Grubhub against a flat fee the customer pays. Leave Square off the page, and never call us cheaper than Square. (Mike's Place letter: Kevin had the Square row taken out because it sold Square instead of us)
- 2026-11-28 [process] When something technical has to be explained to Kevin, start with a short picture of the steps in everyday words, then the one decision he has to make. No product, protocol or server names unless he has to repeat them to someone. (Kevin: "I dont really understand much about what youre saying.")
- 2026-12-02 [site-copy, letter] On a demo, every "Before launch" box, note and question speaks to the owner as "you": "Your portrait goes here", never "Her portrait goes here". Copy for the business's customers still names the owner. (Kevin, Longhurst demo: "we are talking to her in these elements.")
- 2026-12-12 [writing] Write the studio's name as "Glazed Web", two words, both capitalized. Only the web address, glazedweb.com, stays lowercase. (Kevin: "Glazed Web is fine, keep it")
- 2026-12-23 [site-copy, code] On the studio's own menu the price stands alone. No struck-through market price above it, no number that counts down from a higher one, no "half the market". A crossed-out figure is a discount pitch and we never sell on being cheaper. (glazedweb.com review: Kevin was shown the struck-through "market $1,500" as a fault and said "fix these")
