# Task card: brand and look

Two kinds of job: the studio's own brand (Glazed Web's mark, colors, footer
credit), and the look of a client's site (palette and type).

## The studio's own brand

- The mark is the drippy donut. It lives in `components/Logo.jsx` in the
  `glazedweb` repo. Never redraw it, describe a new version of it, or
  approximate it. Use the file.
- Colors (from `app/globals.css`):

| Token | Hex | Use |
|---|---|---|
| raspberry | #E84D8A | Accents, borders, hovers. Never as text on cream, never under white text. |
| raspberry-deep | #CE3672 | Backgrounds behind white text: buttons, badges. |
| raspberry-ink | #C9356F | Link text on a light ground. |
| slime | #BFE07A | The glaze green, on dark grounds. |
| slime-bright | #A9D65C | Hover edges, step discs. Never a focus colour: too pale on cream and white. |
| fern | #467C3D | Small bold text on a light ground. Also keyboard focus on form controls (`--focus`). |
| field-line | #968574 | The edge of a text field, a pickable card or a time slot. |
| chocolate | #2B1E16 | Body text. |
| chocolate-2 | #201712 | Dark sections and footers. |
| cream | #FDF6EC | The page. |
| cream-2 | #FFFDF8 | Cards and raised panels. |
| taupe | #7F6D5B | Secondary small text. |

- The studio site has two typefaces (since 2026-12-23): Bricolage Grotesque
  for headings, the wordmark, buttons and prices, and Hanken Grotesk for
  everything else. The files are in the repo at `app/fonts/` and load through
  `lib/fonts.js`. Before that it used the system font stack.
- Font sizes and spacing on the studio site come from two scales, as tokens
  at the top of `app/globals.css` (`--text-xs` to `--text-d1`, `--space-1`
  to `--space-24`). Use a token. Never write a px size or a px gap in a rule.
- The footer credit on client sites says "Double Dipped by Glazed Web". Use
  "Baked by Glazed Web" where a donut joke would land wrong, such as a firm
  where people decide on serious money. Never "Designed and built by", "Made
  in Marshall by", "Built by" or "Concept build by".

## A client's look

- Start from the client's real logo and colors. If they have a logo, the
  accent color comes from it. Never invent a logo.
- The house default is moody and dark: deep, low-key backgrounds and antique,
  muted accents (brass instead of yellow, oxblood instead of fire-engine red).
- The exception: when the client's product, photos or logo are bright (white
  goods, cardboard, daylight photos, a logo on white), suggest a light option
  and say why. Kevin decides.
- Display type is roman (upright). No italic or hand-lettered display faces,
  no hairline high-contrast faces. Pick type for the business, and do not
  reach for Inter by default.
- Every text color must pass contrast against every background it can sit
  on: 4.5 to 1 for normal text, 3 to 1 for large text. Name the pairs you are
  unsure of so Kevin can measure them. You cannot measure contrast by eye.

## Output format

For a palette: a table of token name, hex, and what it is for, then the
pairs that need measuring. For type: display face, body face, and one line on
why each fits the business. Mark every guess as a guess.
