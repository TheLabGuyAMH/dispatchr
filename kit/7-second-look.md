# Dispatchr: the owner's second look (2026-12-02, pieces 18 to 20)

The owner looked at the app again after piece 17 and asked for the
changes in this file. Where this file differs from kit files 1 to 6, from
the pictures or from `NOTES.md`, this file wins. "What does not change"
in `kit/6-owner-changes.md` still holds.

Time is very short. Each piece must leave the app working. Build exactly
what is written here. Where a number is given, use that number. No code
is given in this file; every line of code is yours to write.

---

## Section K. The Home map becomes a board the owner can move and zoom

The owner's words: "I should be able to use it like a normal mind map and
scroll on it, move it around with click and pointing the cursor, and
zooming in and out of it." And: "when I use the Greenhand panel it makes
the map smaller. I can't even tell what it says because it's too small
and I can't change it myself."

1. The board. Under Home's top line, the map sits in a board: one frame
   that takes the full width of the work area and all the height left in
   the window under the top line, and is never less than 460 high. The
   frame has corners rounded by 16 and a 1 pixel border, and it clips
   what is inside it. Nothing inside the board can make the page scroll
   sideways.
2. Real size. The map is drawn at its real size: 760 by 440, piles 210 by
   100, with the text sizes `kit/4-screens.md` gives. Remove the code
   that scales the map to fit the work width. The width of the window,
   and showing or hiding Greenhand's panel, never change the size of the
   map. They only change how much of the board is in view.
3. Where it starts. The first time Home is shown, the map is at 100% and
   the dark block in the middle of the map is in the middle of the board.
4. Moving it. Pressing anywhere on the board and dragging moves the map
   with the pointer, in any direction. At least 80 pixels of the map
   always stay in view. The pointer is an open hand over the board and a
   closed hand while dragging.
5. Scrolling. Turning the mouse wheel, or a two-finger scroll on a
   trackpad, over the board moves the map up, down, left and right. The
   page behind does not scroll while the pointer is over the board.
6. Zooming. Holding Ctrl or Command while turning the wheel zooms in and
   out around the pointer. A pinch on a trackpad does the same (the
   browser reports a pinch as a wheel turn with Ctrl held). Zoom runs
   from 40% to 250%.
7. Buttons. In the bottom right corner of the board, four small buttons
   in one white pill with a soft shadow: "−" zooms out one step; the
   current zoom as text, such as "100%", returns to 100% and puts the
   dark block back in the middle; "+" zooms in one step; "Fit" shows the
   whole map inside the board, centred. One step is 20 percentage
   points. Their spoken labels are "Zoom out", "Reset zoom", "Zoom in"
   and "Fit the map".
8. Piles are still buttons. A press and release on a pile, without the
   pointer moving more than 5 pixels, opens the pile exactly as now. If
   the pointer moved more than 5 pixels it was a drag: the map moves and
   the pile does not open. The Tab key still reaches each pile and Enter
   still opens it.
9. It stays put. The place and the zoom are kept while the page is open:
   when the screen is redrawn because the state changed, when the owner
   goes to another screen and comes back, and when Greenhand's panel is
   shown or hidden. Only the owner's own moves and the buttons change
   them. They do not need saving across a reload.
10. The lines between the dark block and the piles move and zoom with the
    map. The arrival and count movements already built stay.
11. Reduced motion: moving and zooming still work, because they are the
    owner's own moves. Button zooms happen at once, with no easing.

A plain way to build it, to use unless you are sure of a better one: one
inner layer holds the whole map at real size; three remembered numbers
(shift across, shift down, zoom) set one transform on that layer; pointer
events on the board do the dragging; one wheel listener does the
scrolling and the zooming. Keep the three numbers outside the function
that redraws Home, so a redraw cannot reset them.

---

## Section L. Greenhand is one picture

The owner's words: "The hand doesn't look good. Make a static image of
the Greenhand character so that it doesn't have to rely on Ember's
ability to code it."

1. One picture file. Greenhand is one still picture, saved as one file,
   `public/greenhand.svg`, and shown with an ordinary image element
   everywhere the glove appears now: the top bar, Home's top line,
   Greenhand's panel header, the strip when the panel is hidden, the
   small mark beside each of Greenhand's lines, the Questions screen, and
   the browser tab icon. Remove the old drawing, its copies, and all of
   its moving parts: the blink, the wave, the tipping forward, the
   keyboard and the tapping fingers.
2. The picture, exactly. Draw it on a square 100 by 100, with no
   background and nothing outside the square. Use only these shapes, in
   this order, back to front. Measurements are in that square: x from
   the left, y from the top. Do not improve on them.
   - Thumb: a bar 12 wide and 30 long with fully round ends, in leaf
     (#2fa568). Its centre is at x 22, y 52. It leans 35 degrees to the
     left of upright, so its top end points up and to the left.
   - Four fingers: four upright bars with fully round tops, in leaf, each
     11 wide, all ending at y 50. From left to right their left edges
     are at x 26, 38.5, 51 and 63.5, and their tops are at y 16, 9, 12
     and 22.
   - Palm: a rounded rectangle from x 26 to x 74.5 and from y 38 to y 82,
     corners rounded by 12, in leaf.
   - Cuff: a rounded rectangle from x 23 to x 77.5 and from y 78 to y 95,
     corners rounded by 6, in deep leaf (#1b6b45). Across it, two lines
     2 thick in leaf, from x 29 to x 71.5, one at y 84 and one at y 89.
   - Eyes: two white circles of radius 8, centred at (40, 58) and
     (60.5, 58). In each eye a pupil: a circle of radius 4 in forest
     (#0f2a1f), centred 1.5 to the right of and 1 below the eye's
     centre. In each pupil a white dot of radius 1.2, placed 1.5 up and
     1.5 left of the pupil's centre.
   - No mouth, no outline, no other marks.
3. Sizes on screen. Top bar: 30 high. Home's top line: 44. Panel header:
   56, standing on a white circle 68 across. The strip: 36. Beside each
   of Greenhand's lines: 20. Questions screen: 28.
4. Working, without a drawing. While a call to the AI model is really in
   flight (the same true record and `GET /working` as now, and nothing
   else), the panel header shows the line of words it shows now, and
   beside those words three small round dots that fade in turn. While
   that lasts, the picture in the header rises and falls 3 pixels,
   slowly. When no call is in flight the dots are gone and the picture
   is still. Under reduced motion the dots are shown still and the
   picture does not move.
5. When Greenhand adds a line, nothing happens to the picture. The line
   itself still eases in.
6. The picture in the panel header has the alt text "Greenhand". Every
   other copy is decoration and has empty alt text.

---

## Section M. The count beside "Questions"

The owner's words: "the 4 notifications next to questions is too close
together and looks tacky".

1. In the left rail, the count sits at the far right end of the Questions
   item, not against the word. There are always at least 12 pixels
   between the word and the count, at every window width.
2. The count is a pill 24 high and at least 24 wide, with 7 pixels of
   space left and right of the number, text 13, weight 700, centred.
3. The left rail is never narrower than 176. If the narrower-window rules
   made it narrower, change them.
4. Nothing else in the rail changes its place.

---

## Section N. The look: a dispatcher's board

The owner's words: "it still looks bland".

The last look was too careful. This one is given as exact values so that
nothing is left to taste. Build these values. Do not soften them. The
layout, the words on screen and what yellow, pink, red, amber and grey
mean do not change. Section D's limits in `kit/6-owner-changes.md` no
longer apply where they disagree with this section.

Colours to add or change. Define each once, by name, as before.

| Name | Value | Used for |
|---|---|---|
| forest | #0f2a1f | Top bar, left rail, dark buttons, the dark block on the map, the owner's boxes in Greenhand's record, the strip, the inquiry page background |
| on-forest-2 | #b9c9c0 | Secondary text on forest |
| leaf | #2fa568 | Greenhand's picture, the count pill, the green line on the map, chip borders, the ring on Greenhand's text box |
| deep leaf | #1b6b45 | The cuff, the dark end of the panel header band |
| hand | #1f7a4d | Unchanged. Green buttons with white text, the light end of the header band |
| board | #f3efe6 | The work area background (in place of surface) |
| board-edge | #e0d9cb | Borders on cards and on the board frame, and the dots |
| paper | #ffffff | Cards |

1. Top bar: forest, 54 high, no rule under it. "Dispatchr" white, 20,
   weight 700. The shop name in on-forest-2, 15. "Settings" white, 14,
   underlined on hover.
2. Left rail: forest, full height, no rule. Items white, weight 600. The
   active item is white with forest text, corners rounded by 10. On
   hover an item gets a white tint of 10%. The Questions count pill is
   leaf with forest text; when Questions is the active item it is forest
   with white text.
3. Work area: board colour. Page titles 28, weight 700. Cards, tickets,
   the box of message rows and the truck rows: paper, a 1 pixel
   board-edge border, corners 12, and a soft shadow in two layers (a
   close one and a wide one, each black at 6%).
4. The Home board (the frame from section K): a lighter panel, #faf7f0,
   with dots: one dot 1.5 across in board-edge every 22 pixels, across
   and down. The dots belong to the frame and stay still when the map
   moves.
5. The map: the dark block is forest with corners 14 and its total at
   34. Piles have corners 14, their numbers at 34, and a 2 pixel border
   in their edge colour (On trucks and Set aside use board-edge). Stack
   edges as now. Lines 3 thick; the line to "Need your answer" in leaf.
6. Home's top line: 22, with Greenhand's picture at 44.
7. Greenhand's panel. Header: a band 96 high that runs from hand at its
   top left to deep leaf at its bottom right. The picture as section L
   says. "Greenhand" white, 20, weight 700. The line under it white, 13.
   The hide arrow white. The record area is paper. Greenhand's lines sit
   in pale green boxes (#e8f4ec, corners 14, 10 by 12 of padding) with
   the 20-high picture at their left. The owner's boxes are forest with
   white text, corners 14, at the right. Chips are paper pills with a
   1.5 leaf border and forest text. The text box is 44 high, corners 12,
   a board-edge border, and a 2 pixel leaf ring when it has focus. "Ask"
   is a green button: hand with white text. The strip, when the panel is
   hidden, is forest with the picture at 36 and the count pill in leaf
   with forest text.
8. Buttons: corners 10. Dark buttons are forest. Green buttons stay hand
   with white text. Outline and light buttons keep a paper fill, with a
   forest or board-edge border.
9. The job panel and Settings: paper, corners 16 on the side that faces
   the page, the same two-layer shadow. The dim behind them is forest at
   40%.
10. The customer's inquiry page: the whole page forest. The card is
    paper, 520 wide, corners 16, centred from left to right, 12% down the
    window. It sits against the left edge now, which is a fault: centre
    it, and keep it centred after "Send". The shop name in hand green,
    15, weight 600. "Send" is a green button as wide as the card's
    inside.
11. The usage page: a forest band across the top holding its title in
    white. The table sits on a paper card on the board colour.
12. Text stays readable. Normal text on paper or on board is ink. Never
    put white text on leaf under size 18. Never put leaf text on paper
    under size 18; use hand.
13. Do not change any words, the order of anything on a screen, or what
    any colour means. Do not add pictures other than Greenhand's, icons,
    emoji or new fonts.

---

## Section O. The words in the middle block (added after piece 20)

The owner's words: "Fix the middle messages this morning it's the only
one with no capital letters which is tacky".

1. On Home's map, the dark block in the middle shows the total and, under
   it, a short label. That label reads "Messages this morning", with a
   capital M. It read "messages this morning" before.
2. Nothing else about the block changes: its size, its colours, the total
   and its place stay as they are.
3. If the same words are repeated anywhere for screen readers or in a
   check, they match the new label.

This section wins over the picture `design/1-home.png` and over any
earlier file that shows the label without a capital letter.
