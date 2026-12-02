# Dispatchr: the screens

From piece 12 on, `kit/6-owner-changes.md` replaces parts of this file:
the shop name and the bottom line on the inquiry form and the note in
Settings (its section A), which screen opens first (its section B), and
"There is no text box" in Greenhand's panel (its section G). Where the
two differ, that file wins.

Read only the sections the request names. Sizes and colours are in
`kit/3-look.md`. The names and numbers in the examples below come from
the pictures; the real app shows whatever is in the data.

---

## Frame

The top bar, the left rail and Greenhand's panel are on every screen.
They are described in `kit/3-look.md` under "The frame". Clicking a rail
item swaps the work area without reloading the page.

## Messages

Picture: `kit/design/6-messages.png`

- Title "Messages". Under it: "Every message from this morning and where
  it ended up."
- A row of tabs, drawn as pills, each with its count: "All 23", "On
  trucks 7", "Urgent replies 13", "Not today 2", "Set aside 1". The
  active tab has an ink background and white text. The others are paper
  with a rule border.
- Under the tabs, one white box holding one row per message, newest
  last. Rows are 48 high, separated by 1 pixel rules. Four columns:
  1. the name, weight 600, or "No name given";
  2. the job, or "Not a job" for spam and wrong numbers;
  3. the place, 13, ink-2, left blank when unknown;
  4. where it ended up, in a small box with corners rounded by 4:
     - "Truck 1, stop 1": paper with a rule border;
     - "Urgent reply waiting": canary with a canary-edge border;
     - "Not today": pink with a pink-edge border;
     - "Set aside": aside;
     - "Waiting to be read": paper with a dashed rule border;
     - "Could not be read": paper with an emergency-colour border.
- Clicking a row opens the job panel.

## Job panel

Picture: `kit/design/5-job-panel.png`

- Opens over the right side of the screen, about 460 wide, full height,
  paper, with a left edge 6 wide in the job's urgency colour. The rest
  of the screen is dimmed. "Close" (small light button, top right) and
  the Escape key close it.
- The name, 20, weight 700. A dashed rule under it.
- Five fixed fields, always in this order, label on the left (13, ink-2)
  and value on the right (15, weight 600):
  - What
  - Where
  - Phone
  - How urgent (the dot and the word)
  - Ends up ("Truck 2, stop 3", "Urgent reply waiting", "Not today" or
    "Set aside")
- Heading "What they said" (13, weight 600, ink-2), then the customer's
  message exactly as written. If the job was joined from several
  messages, show each message with its sender's name above it.
- Heading "Reply ready to send", then the reply in a quote box without
  quote marks. Under it, 13, ink-2: "Drafted by Greenhand, for you to
  send. You send it. Nothing goes out on its own." For a gas or carbon
  monoxide message the line is instead: "Fixed safety wording. You send
  it. Nothing goes out on its own."
- Three buttons:
  - "Text this reply" (dark): opens the device's own texting app with
    the customer's number and the reply filled in. It is a normal `sms:`
    link. The app itself sends nothing.
  - "Call" (outline): a normal `tel:` link.
  - "Copy" (light): copies the reply and changes its label to "Copied"
    for two seconds.
  - Hide "Text this reply" and "Call" when the phone is unknown.

## Inquiry form

No picture. This is the customer's side. It is a separate page at
`/inquiry`, without the app's frame.

- A centred white card about 520 wide on the surface colour.
- The shop name "Demo Plumbing & AC" (15, ink-2). Heading "Request
  service" (28, weight 700).
- A large text box labelled "What's going on?" (at least five lines).
- A box labelled "Phone number (optional)".
- A dark "Send" button.
- After sending: the card shows "Thanks. We got your message." and a
  light button "Send another".
- If the server refuses the message, show its reason in plain words.
- At the bottom, 13, ink-2: "Demo form. Messages sent here go to the
  Dispatchr demo on this computer."

## Settings panel

No picture. Opens from "Settings" in the top bar, as a small panel under
it at the right, about 320 wide, paper with a rule border.

- "Trucks today": a number from 1 to 8.
- "Stops per truck": a number from 1 to 6.
- "Daily limit for AI use, in dollars": a number.
- Light button "Load the sample morning". Under it, 13, ink-2: "23
  fictional messages. They arrive one at a time."
- Light button "Clear everything". It first asks "Clear all messages and
  answers?". It never clears the record of AI use.
- Light button "Look for links again". It runs the linker now.
- Two links: "Open the inquiry form" (opens in a new tab) and "Record of
  AI use".

## Trucks

Picture: `kit/design/4-trucks.png`

- Title "Today's trucks". Under it: "Stops are in the order each truck
  runs them. Tap a stop to see the job."
- One row per truck. A row is a paper box with a rule border and corners
  rounded by 6. At the left, about 120 wide: "Truck 1" (20, weight 700)
  and under it "3 stops" (13, ink-2).
- Then the truck's stops from left to right, each a ticket about 200
  wide. A stop ticket has a large stop number at its left (28, weight
  700, ink-2), then the usual ticket contents: name, job, place, the
  urgency dot and word, and tags.
- Tags on a stop: "2 messages" when the job was joined; "Spanish" (or
  the language) when the customer did not write in English; "Gas" or
  "Carbon monoxide" for a hazard; "New" for a stop that got its truck
  from the latest answer.
- A stop with no job is a box with a dashed rule border and the word
  "Open" in ink-2.
- Clicking a stop opens the job panel.

## Questions

Pictures: `kit/design/2-question.png`, `kit/design/3-after-yes.png`,
`kit/design/7-three-ticket-question.png`

One open question is shown at a time.

Asking

- A small line: "Question 1 of 6" (13, weight 600, ink-2).
- The question's tickets side by side, equal widths. Each ticket has its
  urgency edge, the name, the job, the place, and the quote from that
  message in a quote box.
- Two tickets: a dashed green line runs between them, with a pill in the
  middle of it saying "Same job?" (hand-soft fill, hand green border 2
  wide, hand green text, weight 700).
- Three or four tickets: a dashed green bracket runs across the top of
  all of them, with the pill "Same cause?" in the middle of it.
- Under the tickets, the hand mark (22 high) and beside it:
  - "Ask Gloria Salinas, 361-555-0119:" (15). If the phone is unknown:
    "Ask Gloria Salinas (no phone number given):".
  - the question in curly quote marks (20, weight 700);
  - one line saying what a yes will do (15, ink-2). Code works this out
    by running the plan as if the answer were yes and comparing.
    Examples: "If yes: Victor and Gloria become one stop, and Daniel
    gets the open spot on Truck 2." or, when nothing else moves, "If
    yes: they become one stop."
- Three answer buttons in a row: "Yes, same job" (green), "No, separate"
  (outline), "Not sure yet" (light). For a "same cause" question the
  first button says "Yes, same cause".
- Under them, small light buttons "Back" and "Next question" to look at
  the other open questions without answering.

After a yes

- A title: "Victor and Gloria Salinas are now one job" (20, weight 700).
- One ticket for the joined job: the joined name, the job, where it
  ended up ("Truck 1, stop 1"), the urgency, and the tag "2 messages".
- The hand mark and beside it: "That freed a truck stop. Here is what
  moved:" with the first sentence in weight 700, then a bullet list of
  the sentences from the plan's "what moved" list. If nothing else
  moved, say only: "Nothing else moved."
- Buttons: "Next question" (dark), "See the trucks" (light), "Undo"
  (light).

After a no

- A title: "Kept as separate jobs". Buttons: "Next question" (dark),
  "Undo" (light).

No open questions

- The hand mark and "No questions right now." with a light button "See
  the trucks".

## Home

Picture: `kit/design/1-home.png`

- One line at the top with the hand mark (28 high) beside it, 17:
  "Morning. 23 messages came in, and 6 need your answer." The two
  numbers and the word after the first are weight 700 ("23 messages",
  "6"). With no open questions: "Morning. 23 messages came in. Nothing
  needs your answer." With no messages: "No messages yet. They will show
  up here by themselves."
- Under it, the map, in an area about 760 wide and 440 high:
  - In the middle, a dark block (ink background, white text, about 190
    by 84): the total, 28, weight 700, and under it "messages this
    morning", 15, weight 600.
  - Five piles around it. Each pile is about 210 by 100 and holds a
    number (28, weight 700), a name (15, weight 600) and a small line
    (13).

    | Pile | Where | Fill and border | Small line |
    |---|---|---|---|
    | Need your answer | Above the middle | hand-soft, hand green border 2 wide | "Start here", hand green, weight 600 |
    | On trucks | Left of the middle | paper, rule border | "2 trucks today" |
    | Urgent replies waiting | Right of the middle | canary, canary-edge border | "No truck today, reply is ready" |
    | Not today | Below and left | pink, pink-edge border | "Honest reply is ready" |
    | Set aside | Below and right | aside, rule border | "Spam or wrong number" |

  - Thin lines join the dark block to each pile: a green line 2 wide
    straight up to "Need your answer"; rule-coloured lines 2 wide to the
    other four. The lines sit behind the piles.
  - A pile holding more than one is drawn as a stack: two more card
    edges show behind it, shifted 4 and 8 pixels down and to the right,
    with the same fill and border.
- Every pile is a button. "Need your answer" opens Questions. "On
  trucks" opens Trucks. The other three open Messages on the matching
  tab.
- If the map will not hold together, build this instead, and note it in
  `NOTES.md` under "Choices made":
  the same dark block on top, and the five piles as five tiles in one
  row under it, with the same colours, numbers and words.

## Greenhand's panel

Shown in every picture, on the right.

- Header: the hand mark (28 high), "Greenhand" (17, weight 700), and
  under it "Answers about today's messages and jobs only" (13, ink-2). A
  rule under the header.
- The middle is a running record, oldest at the top. It scrolls.
  - Greenhand's lines: a small hand mark (16 high) at the left, then
    plain text, 15. No bubble.
  - The owner's taps and answers: a box at the right with an ink
    background, white text and corners rounded by 6.
- Greenhand speaks first when the page opens. Code writes the line from
  the plan:
  - with open questions: "6 questions need you. The first is whether
    Victor and Gloria Salinas are the same job." and under it a green
    button "Open the question";
  - with none: "Nothing needs your answer. 6 jobs are on trucks.";
  - with no messages: "No messages yet. I will sort them as they come
    in."
- When a new message has been read, Greenhand adds: "New message from
  Daniel: burst pipe under sink."
- When the owner answers a question, the answer appears as the owner's
  box ("Yes, same job"), then Greenhand adds one line. Example: "Victor
  and Gloria Salinas are now one job. Daniel now has a truck. 5
  questions left."
- At the bottom, above a rule: two chips, drawn as pills with a rule
  border, 13, weight 600.
  - "Who is on the trucks?" The tap appears as the owner's box. Then
    Greenhand lists each truck and its stops in order.
  - "Who is still waiting?" The tap appears as the owner's box. Then
    Greenhand lists the people in "Urgent replies waiting", most urgent
    first, eight at most, then "and 5 more".
- Under the chips, 13, ink-2: "Answers come straight from today's plan."
- There is no text box.
- The record lasts while the page is open. It does not need saving.
