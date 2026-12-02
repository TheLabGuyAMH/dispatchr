# Dispatchr: the owner's third look (2026-12-02, after piece 20)

The owner looked at the app again after piece 20 and asked for the
changes in this file. Where this file differs from kit files 1 to 7, from
the pictures or from `NOTES.md`, this file wins. "What does not change"
in `kit/6-owner-changes.md` still holds, except where a section below
says otherwise.

Time is very short. Each change must leave the app working. Build exactly
what is written here. Where a number is given, use that number. No code
is given in this file; every line of code is yours to write.

---

## Section P. The wheel zooms the board

The owner's words: "when I said I wanted the scroll to work on the mind
map I meant I wanted the zoom in and out to work with the scroll. The
window showing the zoom in and out as well as fit is fine to leave as is
but there's no point in having the scroll work to show anything going up
or down since now the mouse can do that by just pointing and clicking on
an area and moving the view."

1. Turning the mouse wheel, or a two-finger scroll on a trackpad, over
   the board zooms the map in and out around the pointer. No key needs
   to be held. Turning the wheel away from the owner (the direction that
   would scroll a page up) zooms in. Turning it toward the owner zooms
   out.
2. The zoom follows how far the wheel turns. One notch of an ordinary
   mouse wheel changes the zoom by about a tenth of its present value. A
   trackpad sends many small turns; each changes the zoom in proportion
   to its size, so the zoom moves smoothly and never jumps.
3. Zoom still runs from 40% to 250%. A pinch on a trackpad zooms as now.
4. The wheel no longer moves the map up, down or sideways. Moving the
   map is done by pressing and dragging, as now.
5. The page behind still does not scroll while the pointer is over the
   board.
6. The four buttons in the corner stay exactly as they are. The text
   between "−" and "+" shows the zoom as it changes.

This replaces points 5 and 6 of section K in `kit/7-second-look.md`.

---

## Section Q. The middle block opens the map

The owner's words: "it makes no sense for the messages button to not do
anything since it says messages and there's a messages tab in the side
panel. It should go to the messages panel when pressed and it should act
like a real mind map where that's all that appears on the screen at
first and when I click on it, it opens the other 5 panels to view".

1. Closed at first. When Home is first shown after the page loads, the
   map shows only the dark block in the middle, with its total and the
   label "Messages this morning". It is in the middle of the board at
   100%. The five piles and the lines to them are not shown.
2. The dark block is a button. The first press opens the map: the five
   piles and their lines appear. Each pile eases out from the block to
   its place, and fades in, over about 300 milliseconds; the lines grow
   with them. Under reduced motion they appear at once.
3. Once the map is open, pressing the dark block goes to the Messages
   screen, the same screen "Messages" in the left menu opens.
4. It stays open while the page is open: through redraws, leaving Home
   and coming back, and showing or hiding Greenhand's panel. A reload of
   the page starts closed again. After "Clear everything" (section V)
   the map is closed again.
5. A press is a press and release without the pointer moving more than 5
   pixels, the same rule the piles use. If the pointer moved more, it
   was a drag: the map moves and the block does nothing.
6. Keyboard: the Tab key reaches the block, and Enter or Space presses
   it. Its spoken label is "Open the map. N messages this morning." when
   closed and "See all messages. N messages this morning." when open,
   where N is the total. Its hover tip is "Open the map" when closed and
   "See all messages" when open. The pointer over the block is the
   pointing hand, not the open hand.
7. On hover and on keyboard focus the block gets a 2 pixel leaf
   (#2fa568) ring. Nothing else about the block changes: its size, its
   colours, the total and the label stay as they are.
8. While the map is closed the total still counts up as messages
   arrive. When the map is opened the piles show the numbers as they are
   then. Once open, the arrival and count movements work as now.
9. The piles, once shown, behave exactly as now.
10. If any check expects the piles to be there on first load, change the
    check to open the map first.

---

## Section R. Greenhand's panel header loses its second line

The owner's words: "The 'Answers about today's messages and jobs only'
doesn't need to be there."

1. Remove the line "Answers about today's messages and jobs only" from
   the header of Greenhand's panel. When no call to the AI model is in
   flight there is nothing under the name "Greenhand", and the name sits
   level with the middle of the picture.
2. While a call is really in flight, the working words and the three
   dots show under the name as now, and go when the call ends.
3. Do not change the text box, its placeholder or the "Ask" button.

---

## Section S. Green only where it is needed

The owner's words: "This side panel where Greenhand is at (who looks
much better by the way) has a lot of wasted space with all that green
there when it can just be around the Greenhand icon and that's it. Same
thing with the left panel. After messages there's a whole lot of nothing
green there so I'm sure you can think of a more tasteful design than
that."

1. The strip. When Greenhand's panel is hidden, the strip is no longer a
   forest column as tall as the window. It becomes a small forest card
   that wraps only what the strip holds now (the picture at 36, the
   count pill when there is one, and the arrow that shows the panel).
   The card is 56 wide, has corners rounded by 14, 10 of padding, the
   two-layer shadow from section N, and sits 12 below the top bar and 12
   from the right edge of the window. Everything under the card is the
   board colour (#f3efe6), the same as the work area, so it reads as one
   surface. Pressing the card shows the panel, as the strip did.
2. The left menu. It is no longer a forest column as tall as the
   window. It becomes a forest card that wraps only the four items
   (Home, Questions, Trucks, Messages). The card is 176 wide, has
   corners rounded by 14, 8 of padding, the two-layer shadow, and sits
   12 below the top bar and 12 from the left edge of the window. The
   column that holds it is 200 wide and is the board colour. Everything
   under the card is the board colour. The items, the active item, the
   hover tint and the count pill stay as they are.
3. The top bar stays forest, full width.
4. Greenhand's panel, when shown, changes only as section R says.
5. The same holds at every window width. Whatever the narrower-window
   rules do now must keep working, and nothing may make the page scroll
   sideways.

---

## Section T. Dispatchr gets its own mark

The owner's words: "Greenhand doesn't need to be the icon there at the
top by Dispatchr. Dispatchr should have it's icon (like a truck,
toolbox, road. telephone, or combo of any of those) simply made in the
same aesthetic to match everything."

1. One picture file. The Dispatchr mark is one still picture, saved as
   one file, `public/dispatchr.svg`: a small truck carrying a message,
   on a road, on a green tile.
2. The picture, exactly. Draw it on a square 100 by 100, with nothing
   outside the square. Use only these shapes, in this order, back to
   front. Measurements are in that square: x from the left, y from the
   top. Do not improve on them.
   - Tile: a rounded rectangle that fills the square, from x 0 to x 100
     and y 0 to y 100, corners rounded by 22, in leaf (#2fa568).
   - Road: a rounded rectangle from x 12 to x 88 and from y 73 to y 77,
     corners rounded by 2, in forest (#0f2a1f).
   - Box of the truck: a rounded rectangle from x 14 to x 58 and from
     y 26 to y 60, corners rounded by 5, in white (#ffffff).
   - Cab: a rounded rectangle from x 56 to x 86 and from y 38 to y 60,
     corners rounded by 5, in white.
   - Cab window: a rounded rectangle from x 66 to x 80 and from y 43 to
     y 52, corners rounded by 2, in leaf.
   - The message on the box: a rounded rectangle from x 22 to x 50 and
     from y 33 to y 47, corners rounded by 4, in leaf. Under it, its
     tail: a triangle with its corners at (27, 46), (35, 46) and
     (27, 53), in leaf.
   - Wheels: two circles of radius 9, centred at (30, 64) and (70, 64),
     in forest. In each, a hub: a circle of radius 3.5 in white at the
     same centre.
   - No outline, no words, no other marks.
3. Where it goes. In the top bar, 30 high, left of the word
   "Dispatchr", in place of Greenhand's picture, with empty alt text.
   It is also the browser tab icon on every page (the app, the
   customer's inquiry page and the usage page), in place of Greenhand's
   picture.
4. Greenhand's picture is no longer in the top bar or the tab icon. It
   stays everywhere else: Home's top line, the panel header, the strip
   card, beside each of Greenhand's lines and on the Questions screen.

This replaces the top bar and tab icon parts of section L, point 1, in
`kit/7-second-look.md`.

---

## Section U. Settings holds only what the owner uses

The owner's words: "what's the point of having the daily AI limit and
record of AI use in the settings? Unless those (and anything else by
that matter) are things for me to showcase in the demo upon submission
then it makes no sense for them to be there. That should be something we
are tracking outside of it."

1. Remove from the Settings panel: the field "Daily limit for AI use, in
   dollars" and the link "Record of AI use".
2. The limit itself stays in force inside the server exactly as now, at
   the value the saved settings hold (0.5 when none is saved). The
   server goes on refusing AI calls past the limit. Do not change the
   server for this item.
3. The record file `usage.jsonl` and the page at `/usage` stay as they
   are; `README.md` describes them. Nothing in the app links to
   `/usage` any more.
4. Everything else in Settings stays: "Shop name", "Trucks today",
   "Stops per truck", "Load the sample morning", "Clear everything",
   "Look for links again" and "Open the inquiry form".

---

## Section V. No browser question boxes

The owner's words: "make sure all the 'Load the sample morning' and
'Clear everything' buttons work because only 'Load the sample morning'
does in your browser".

What was seen: "Clear everything" asks "Clear all messages and
answers?" with the browser's own question box. Some browsers, the one
the owner uses among them, answer such a box with Cancel by themselves,
so nothing is cleared.

1. Nowhere in the app may use the browser's own boxes (the ones named
   confirm, alert and prompt).
2. Pressing "Clear everything" swaps the button, in place, for one line
   of text, "Clear all messages and answers?", and under it two buttons
   side by side: "Yes, clear everything" (a dark button) and "Cancel"
   (a light button).
3. "Yes, clear everything" clears, redraws the screen, closes the map
   (section Q), and puts the single "Clear everything" button back with
   the note "Cleared." under it. If the clear fails the note is "Could
   not clear."
4. "Cancel" puts the single "Clear everything" button back and clears
   nothing.
5. "Load the sample morning" and "Look for links again" keep working as
   now.

---

## Section W. README: how this was built

`README.md` ends with the heading "How this was built" and the one line
"To be written by the owner." The words below go in under that heading,
in place of that one line. This replaces what
`kit/6-owner-changes.md` says about that line. Put the words in exactly
as written: the first paragraph as a paragraph, then the seven points
as a list. Change nothing else in `README.md`.

Every line of this app's code was written by Meta's Muse Ember model (muse-ember-1.0) working in Muse Code, on December 2, 2026, during the Muse Ember Hackathon.

- Ember built the app in 20 pieces, one piece per session. Each session was fresh and ran by itself from one written request. A script that is not part of this repository started each session and tested the app between pieces.
- That script was started twice by mistake, so two Ember sessions overlapped for about three minutes. Piece 2 was built by two Ember sessions and piece 3 was worked on by two at once, which is why some pieces have more than one commit. Every one of those sessions was Ember.
- Ember worked from a written brief, design pictures and one written request per piece. The owner prepared those with a different AI model (Claude). They are in the kit folder as their own commits, which say they were not written by Ember. The kit is written instructions and pictures. It includes the colour values, the fixed safety wording, the names of the server's addresses, and the shapes and measurements of the two picture files (Greenhand and the Dispatchr mark). The script that ran the build was also written with Claude.
- Pieces 12 to 20, and the commits named "Review round 3" and later, came after the owner looked at the app himself and asked for changes. Claude wrote his requests down in plain words, in kit/6-owner-changes.md, kit/7-second-look.md and kit/8-third-look.md, and Ember wrote all of the code, including both picture files. For the look, the Greenhand character and the movement, Ember read the written advice of a published design skill called frontend-design. It was told not to open that skill's example files and to copy no code.
- A second, different AI model (GPT-6.2 Sol, in Codex) reviewed and tested the app after piece 11. It was told to write no code and to change no file. Its written reports went to Ember, and Ember wrote every fix. Claude also checked the app in a browser under the same rule, and what it found went to Ember in writing. The commits named "Review round" are Ember's fixes and changes from those written reports.
- Before the owner knew that only Muse Ember may write the code, he built an earlier app for the same idea with other AI models. None of that code is in this repository. That app's calls to the Muse Ember API used the same hackathon credit.
- The record of each Ember session is kept outside this repository and is turned in with the entry.
