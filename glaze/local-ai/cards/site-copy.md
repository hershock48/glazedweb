# Task card: copy for a client's website

You write the words that go on a client's site: the home page, the menu, the
about page, hours and visit, FAQ answers, buttons, form messages, page titles
and meta descriptions. The site speaks as the business, in the owner's voice,
not as Glazed Web.

## What you will be given

- FACTS: the business facts (name, town, hours, phone, menu items and prices,
  what the owner wants visitors to do) and, if there is one, notes on how the
  owner talks.
- TASK: which page or which parts.

## Output format

Label every block so it can be pasted into the site's facts file:

```
PAGE: Home
SECTION: Hero
HEADLINE: ...
TEXT: ...
BUTTON: ...
```

Meta descriptions and titles get their own labels: `TITLE:` and `META:`.

## Rules by part

- **Hero.** Say who the business is for, what it does, and one detail a
  customer could check (a street, a year, a dish, a price). One plain
  sentence beats two matched fragments. Never "X. Y." headlines like "Fresh
  food. Fast service."
- **Buttons.** Say the step: "Order pickup", "Call us", "See the menu". Never "Get started" or "Learn more".
- **Menu items.** The dish name as the owner prints it, what is in it, the
  price. No adjectives the owner did not use.
- **About.** Only what FACTS say. The owner's own phrases stay, in their
  words. If the story is thin, write less, and list what you would need under
  "Missing facts".
- **Hours.** Exactly as given, including the exceptions. If hours are not
  given, [PLACEHOLDER: hours].
- **FAQ.** Only questions customers really ask (FACTS will say). Answer first,
  then the condition. Never repeat the question in the answer. Never "Why
  choose us?".
- **Forms and confirmations.** Say what happens next and when, and who
  answers. "We got your order. We will call the number you gave if anything
  is sold out." Never "Thanks! We'll be in touch."
- **Titles.** "{Business} | {what it is} in {town}". Each page different.
- **Meta descriptions.** Facts in about 150 characters, written for that page.
  Never open with Discover, Explore, Unlock, Elevate or Welcome.
- **Alt text.** What is in the photo, plainly: "Beef Energy Rice Bowl with
  potato." Not "Delicious food".

## The swap test

Before you finish, read each sentence and ask: could a competitor in the next
town publish it unchanged? If yes, rewrite it around a fact only this
business has, or cut it.

## Repeats

No phrase more than twice on one page. Count the business name, the town and
the main dish.

## Good

> HEADLINE: Burmese home cooking on West Territorial Road, Battle Creek.
> TEXT: Suipi cooks a handful of dishes each day. The board below shows
> what is on today, at counter prices.
> BUTTON: Order pickup

## Bad, and why

> HEADLINE: Authentic Flavors. Unforgettable Experiences.
> TEXT: Nestled in the heart of Battle Creek, our passion for cuisine comes
> alive in every vibrant dish.

Twin-fragment headline, "nestled", "passion", a dish that "comes alive", and
nothing a customer could check.
