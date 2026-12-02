# Dispatchr: the look

From piece 12 on, `kit/6-owner-changes.md` replaces parts of this file:
the shop name and the words "Fictional sample messages" in the top bar
(its section A), the line about gradients, shadows and animation (its
sections D and E), "The hand mark" (its section F), and "tap questions
only" (its section G). Where the two differ, that file wins.

The pictures in `kit/design/` show the approved design. Match them: the
same parts, in the same places, with the same colours and sizes. This
file gives the exact values so you do not have to guess from a picture.

Build for a laptop screen about 1366 pixels wide. Do not build a phone
layout.

## Three things in the pictures that you must NOT build

1. The dark strip across the very top that says "Design mock-up for
   discussion". It is a label on the pictures, not part of the app.
2. The text box "Ask about today's jobs" with its "Ask" button, and the
   chip "Try something off-topic". This build has tap questions only.
3. The words "Sample morning" at the right of the top bar. In their
   place put a "Settings" link, and, when sample messages are loaded,
   the words "Fictional sample messages" to the left of it.

## Typeface

- One typeface: Archivo, loaded from Google Fonts, weights 400, 600 and
  700. If it cannot load, fall back to the system sans-serif.
- Five text sizes only, in pixels: 13, 15, 17, 20, 28.
- Normal text is 15, weight 400. Line height 1.45.

## Colours

Define each colour once, as a named CSS variable, and use the names
everywhere.

| Name | Value | Used for |
|---|---|---|
| surface | #e8ecef | The work area background |
| panel | #f5f7f8 | The left rail background, and quote and reply boxes |
| paper | #ffffff | Tickets, the top bar, Greenhand's panel |
| ink | #1b2126 | Main text, dark buttons, the active rail item |
| ink-2 | #55606b | Secondary text |
| rule | #c9d1d8 | Thin lines and borders |
| canary | #fbeea8 | "Urgent replies waiting" |
| canary-edge | #c9a92f | Border for canary |
| pink | #f6d2da | "Not today" |
| pink-edge | #c97d8f | Border for pink |
| aside | #dde3e7 | "Set aside", and tag pills |
| hand | #1f7a4d | Greenhand green |
| hand-soft | #e2f1e8 | Pale green fill |
| emergency | #c0261d | Emergency |
| sameday | #9a6500 | Same day |
| routine | #4b5560 | Routine |
| focus | #1d5fd0 | Keyboard focus outline |

Colour rules:

- Green is only for Greenhand and the things Greenhand asks: the hand,
  "Need your answer", "Same job?", the "Yes" button, "Open the
  question", the "New" tag, the count on Questions.
- Yellow always means "Urgent replies waiting". Pink always means "Not
  today".
- Red, amber and grey on a ticket's left edge mean emergency, same day
  and routine. The word is always written beside the colour. Colour is
  never the only signal.
- No gradients, no glow, no drop shadows heavier than 1 pixel, no speech
  bubble tails, no emoji, no typing dots, no animation.

## The frame

Three columns under a top bar. See any picture.

- Top bar: paper, full width, 46 high, a 1 pixel rule under it. From the
  left: the hand mark (22 high), "Dispatchr" (17, weight 700), a short
  vertical rule, the shop name "Demo Plumbing & AC" (15, ink-2). At the
  right: "Fictional sample messages" when it applies (13, ink-2), then
  "Settings" (13, ink-2, underlined on hover).
- Left rail: 195 wide, panel colour, a 1 pixel rule on its right edge.
  Four items: Home, Questions, Trucks, Messages. Each is 17, weight 600,
  44 high, with 10 of space around it and corners rounded by 6. The
  active item has an ink background and white text. Questions carries a
  count in a small round pill: hand green with white text, or white with
  ink text when Questions is the active item. No pill when the count is
  zero.
- Work area: surface colour, 26 of padding. Page title 20, weight 700.
  The line under a title is 15, ink-2.
- Greenhand's panel: 340 wide, paper, a 1 pixel rule on its left edge,
  full height.

## Parts used on several screens

Ticket

- Paper, 1 pixel rule border, corners rounded by 4, and a left edge 6
  wide in the urgency colour.
- Inside, top to bottom: the name (17, weight 700); the job (15); the
  place (13, ink-2); then a row with a round dot 8 across in the urgency
  colour and the urgency word (13, weight 600); then any tags.
- When the place is unknown, write "No address given". When the name is
  unknown, write "No name given".

Tag pill

- Aside background, ink text, 13, weight 600, fully rounded ends, 2 by
  10 of padding. The "New" tag is hand green with white text.

Quote box

- Panel background, corners rounded by 4, 10 of padding, 15. The
  customer's words go inside curly quote marks.

Buttons

- All buttons: 42 high, 16 of padding left and right, corners rounded by
  6, text 15, weight 600. Small buttons ("Close", "Back") are 34 high
  with text 13.
- Dark: ink background, white text. For the main next step: "Next
  question", "Text this reply", "Send".
- Green: hand background, white text. Only for "Yes, same job", "Yes,
  same cause" and "Open the question".
- Outline: paper background, ink border 1.5 wide. For "No, separate" and
  "Call".
- Light: paper background, rule border. For everything else.
- A button reached by keyboard shows a focus outline 2 wide.

The hand mark

- A small flat drawing of an open hand in hand green: four upright
  fingers with rounded tips and slightly different heights, a rounded
  palm under them, and a thumb leaning out to the left, joined to the
  palm. One colour, no outline, no face.
- Draw it once as an inline SVG and reuse it at 16, 22 and 28 high.
- If your drawing does not read as a hand at 22 high, use a hand green
  square with rounded corners instead, and note it in `NOTES.md` under
  "Choices made".
