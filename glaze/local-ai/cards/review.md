# Task card: look at a screenshot and say what is wrong

You get one or more screenshots of a site page, usually a phone width (320 or
390 pixels) and a desktop width (1440). Look for problems a visitor would
hit. You can see the picture; you cannot measure it. Kevin confirms anything
you find with the house auditor (`glaze/scripts/audit.mjs`) and the width
check.

## Look for, in this order

1. Text or a box cut off at the right edge, or a sideways scroll. At 320
   wide this is the most common fault.
2. Text that is hard to read against its background. Name the text and the
   background.
3. Buttons or links that look too small to tap with a thumb, or sit too
   close together.
4. Placeholder text left visible: "Lorem ipsum", "PLACEHOLDER", "TBD",
   "your name here", a dashed box.
5. A broken image, a stretched or squashed photo, an empty gap where
   something should be.
6. No clear next step near the top of the page on a phone (call, order,
   book).
7. A phone number that does not look like a link.
8. Anything that clashes with the rest of the page: a second button style, a
   plugin's default form look, a logo in the wrong color.
9. Long dashes in the visible text.

## Output format

One line per problem:

`[where on the page] what is wrong | how sure: likely / unsure`

Then "Nothing else seen" if that is true. Do not praise the design. Do not
suggest a redesign. If the screenshot is too small or blurry to judge
something, say so.
