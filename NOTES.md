# Dispatchr notes

Map of the project. One line per file, one line per server address, run commands.

## Files

- `server.js` — local server: the app, POST /incoming, GET /state, GET /working (calls in flight), reader queue, hazard recheck on start, linker run, answer/undo, plan cache and whatMoved.
- `plan.js` — the plan (section F): code only, no AI. Pure buildPlan, comparePlans, closing lines; used by server.js and checks.js.
- `linker.js` — the linker: prompt, linker code checks 1, 2, 3, 4 (section E), 5 second idle run.
- `reader.js` — the reader: prompt, reader code checks 1, 2, 3, 4, 5.
- `hazard.js` — gas and carbon monoxide: the hazard check and the fixed wording (section D).
- `checks.js` — self-checks for the hazard check, the linker checks, the plan checks and the in-flight record with NO_AI=1 (no AI); run with `node checks.js`.
- `meta.js` — calls to Meta, the usage log, the daily cost limit, the in-flight record (beginCall/endCall/inflight, empty with NO_AI=1).
- `usage.js` — the record of AI use (section H): the page at /usage with the totals at the top and a table of calls, in the app's palette and type.
- `README.md` — the stranger's readme: what Dispatchr is, how to run it, the checks, the record of AI use, the kit folder, what is real and what is not.
- `data.js` — saved messages, questions, answers and settings in the data folder as JSON (temp file plus rename with a .bak backup).
- `public/index.html` — the app shell: top bar, left rail, work area, Greenhand header with Hide Greenhand button, slim strip with Show Greenhand mark and count, the glove character (one inline SVG symbol reused, a full animated copy in the header, and the same drawing as the browser tab icon).
- `public/style.css` — all the styles in one file, kit colours as named variables, layered slate surfaces with soft shadows, hidden-panel strip, hover and pointer states, narrower-window media queries, Greenhand's three states, motion (section E: hover/press, panel and screen slides, arrival and count marks) and reduced motion (nothing moves).
- `public/app.js` — the frame: 3 second refresh (redraws only on version change), rail switching with screen ease-in on switch and first show only, Questions count that marks its change once, job panel open/close, Escape key (slides Settings out too), feeds each /state to Greenhand, and asks GET /working every second for the Working state.
- `public/greenhand.js` — Greenhand's panel: running record (each new line and owner's box eases in), owner's boxes, the two chips and their answers from the plan (no AI), Hide/Show sliding the panel width with browser memory and hidden count, and the character states Resting/Noticed/Working (the header line shows the work while a call is in flight).
- `public/screens/home.js` — Home screen: top line and the map of five piles, each a button opening its screen or tab; the map scales to fit the work width; piles arrive in turn on a fresh show and a changed pile/total count flips once.
- `public/screens/questions.js` — Questions screen: one open question at a time (tickets, dashed line/bracket and pill, ask line, what a yes does, answer buttons, after yes/no, undo, empty state).
- `public/screens/trucks.js` — Trucks screen: per-truck rows, tickets with stop numbers, urgency edged, tags, Open slots, a stop whose place just changed is marked once, click opens job panel.
- `public/screens/messages.js` — Messages screen: five tabs with counts (All and the four piles, a changed tab count flips once), fourth column is where the message ended up, a just-arrived row eases in with a fading green mark; `setTab` lets Home open a tab.
- `public/screens/job-panel.js` — the job panel: fields, hazard Tag, Ends up, what they said, reply with closing line, Text/Call/Copy; slides in from the right and slides out, dimming the work behind it.
- `public/inquiry.html` — the customer's inquiry form page (no app frame), posts to /incoming.
- `public/inquiry.js` — the inquiry form behaviour: send, thanks, error.
- `public/screens/settings.js` — the Settings panel: Shop name, numbers, sample loader, Clear everything, links, Look for links again; slides in and out over a light dim, click the dim to close.
- `sample/messages.json` — the 23 fictional messages (note + texts with phone box values), shuffled order.
- `sample/load.js` — the sample loader: sends messages to /incoming one at a time, 500ms apart, sample:true, port from PORT or 3000.
- `NOTES.md` — this map.

## Addresses

- `GET /` — the app page (top bar, left rail, work area, Greenhand header).
- `GET /style.css` — the one CSS file.
- `GET /app.js` — the frame script.
- `GET /greenhand.js` — Greenhand's panel code.
- `GET /screens/home.js` — Home screen code.
- `GET /screens/questions.js` — Questions screen code.
- `GET /screens/trucks.js` — Trucks screen code.
- `GET /screens/messages.js` — Messages screen code.
- `GET /screens/job-panel.js` — job panel code.
- `GET /screens/settings.js` — Settings panel code.
- `GET /usage` — the record of AI use: totals at the top (calls, tokens in, tokens out, total cost, today's cost against the daily limit) and a table of calls (time, purpose, message numbers, tokens in, tokens out, cost, whether it worked). Linked from Settings as "Record of AI use"; not in the left rail.
- `GET /inquiry` — the customer's inquiry form page.
- `GET /inquiry.js` — inquiry form behaviour code.
- `GET /sample/messages.json` — the 23 fictional messages as JSON (for the Settings button).
- `POST /incoming` — takes one new message (JSON: text, phone, sample), answers with its number.
- `GET /state` — whole state as JSON: messages, questions (with answers), plan (ordered jobs with truck/stop/pile), piles (five counts), setAside, endsUp (per message), whatMoved (latest answer), settings, usage totals, version.
- `GET /working` — the calls to Meta in flight right now as JSON ({ calls: [{ purpose }] }); the page asks once a second. Always empty with NO_AI=1.
- `POST /settings` — saves settings (JSON: shopName, trucks 1-8, stopsPerTruck 1-6, dailyLimit >= 0), answers with saved settings.
- `POST /link` — runs the linker now, answers { ok: true, questions }.
- `POST /answer` — saves an answer (JSON: id, answer "yes" / "no" / "not-sure"), answers { ok: true, question }.
- `POST /undo` — takes back the latest answer, answers { ok: true, undone }.
- `POST /clear` — clears all messages, questions and answers, keeps settings, never touches the record of AI use, answers { ok: true }.

## Commands

- Run: `node server.js` (port 3000, or `PORT`).
- Check: `node --check server.js`, `node --check data.js`, `node --check reader.js`, `node --check hazard.js`, `node --check linker.js`, `node --check meta.js`, `node --check plan.js`, `node --check usage.js`, `node --check checks.js`, `node --check public/app.js`, `node --check public/greenhand.js`, `node --check public/inquiry.js`, `node --check public/screens/home.js`, `node --check public/screens/questions.js`, `node --check public/screens/trucks.js`, `node --check public/screens/messages.js`, `node --check public/screens/job-panel.js`, `node --check public/screens/settings.js`, `node --check sample/load.js`.
- Self-checks (no AI, no cost): `node checks.js`.
- Check run (no AI, no cost): `NO_AI=1 PORT=3998 DATA_DIR=data-check node server.js`.
- Load sample: `node sample/load.js` (port 3000, or `PORT`).

## Choices made

- Piece 1: `/state` also carries a `usage` totals object computed from `usage.jsonl` (calls, tokensIn, tokensOut, cost), so the temporary page can show the totals from the log.
- Piece 1: the hazard field is stored as the model returns it; reader check 4 comes in a later piece.
- Piece 1: if Meta itself errors, the message becomes "Could not be read" with the same fallback reading as two bad readings.
- Piece 1: state key names are `messages`, `questions`, `plan`, `piles`, `settings` (`dailyLimit` default 0.50), `usage`, and `version` (goes up on every change).
- Piece 1: the live server check was skipped — the sandbox blocks listening sockets, so the server could not be started here (EPERM on listen). The data layer was verified directly instead; `.env` was never opened.
- Piece 2: the two design pictures could be viewed, so the layout, colours, sizes and words in kit/3-look.md were matched against them, not from the written files alone.
- Piece 2: the app opens on the Messages screen with the Messages rail item active.
- Piece 2: the hand mark is one inline SVG symbol reused at 22 high in the top bar and 28 high in the Greenhand header, coloured green through the page colour. It looks like a hand well enough at those sizes, so the green square fallback was not needed.
- Piece 2: Messages shows only the "All N" tab; the fourth column follows the piece brief: the urgency word ("Emergency", "Same day", "Routine") for a read job, "Set aside" for spam and wrong numbers, and the waiting status ("Waiting to be read" or "Could not be read") otherwise. A waiting row's job cell shows the first 60 characters of the message text.
- Piece 2: sample messages are spotted by the stored channel "Sample", which shows "Fictional sample messages" in the top bar. The "Settings" link is present but does nothing until the Settings piece.
- Piece 2: the job panel leaves out "Ends up" as asked. Unknown fields show "No address given", "No phone given" and "No name given" (from kit/3-look.md); a message that was not read shows "Not yet read" for "What" and "How urgent", and "No reply yet." for the reply box. Gas and carbon monoxide replies already use the fixed safety wording line from kit/4-screens.md. "What they said" is plain text (not a quote box); only the reply uses the quote box.
- Piece 2: the live server check was again skipped — the sandbox blocks listening sockets, so the app was verified by syntax checks, file and route checks, colour and banned-word checks, not by opening it.
- Piece 3: settings keys are `trucks` (default 2), `stopsPerTruck` (default 3) and `dailyLimit` (default 0.50 from piece 1); `POST /settings` is the chosen name for changing settings (section G leaves names to us).
- Piece 3: `POST /clear` empties messages and resets the next number, keeps settings, and never touches `usage.jsonl` (meta.js owns that file; the clear code never opens it).
- Piece 3: the app now redraws only when the `version` in `/state` changes (section G); `addMessage` already bumps the version, so a message from `/inquiry` appears on Messages by itself within the 3 second refresh, no reload.
- Piece 3: the Settings panel renders in its own root outside the work area, so the 3 second redraw never wipes it while it is open; "Load the sample morning" and "Look for links again" are disabled buttons with the note "Coming soon".
- Piece 3: the live server check was again skipped — the sandbox blocks listening sockets (EPERM on listen), so the data layer (settings save, clear keeps `usage.jsonl`) was verified directly with a throwaway probe, plus syntax, route and banned-word checks.
- Piece 4: the 23 fictional messages are in `sample/messages.json` in shuffled order (related ones never adjacent), each under 500 chars, all phones 361-555-01xx; 8 of 23 texts carry no number, 4 of those have a phone box value, the rest leave it empty; one tenant writes in Spanish, one grandmother in Spanish, one carbon monoxide alarm in Spanish; styles mixed lower case and rushed.
- Piece 4: messages are saved as channel "Sample" via `addMessage` when `sample` is true, which the top bar already spots to show "Fictional sample messages"; no change to the top bar was needed.
- Piece 4: the loader runs two ways — the Settings button fetches `GET /sample/messages.json` (new server route) and posts to `/incoming` sequentially with 500ms gaps, and `node sample/load.js` reads the same file from disk and posts the same way using the `PORT` variable or 3000.
- Piece 4: the live server check was again skipped — the sandbox blocks background listen (no `setsid` on macOS), so the loader was verified by syntax check and by inspecting the message file, not by running `node sample/load.js` (as the brief forbids it).
- Piece 5: the fixed wording is the four strings from section D copied word for word (including "go back in"), kept in `hazard.js`; Spanish means the reading's language is Spanish, checked in any letter case.
- Piece 5: a hazard reading also gets a `tag` field ("Gas" or "Carbon monoxide"); the model's hazard field is set to the kind found, so the job panel shows the Tag row and the line "Fixed safety wording. You send it. Nothing goes out on its own." under the reply.
- Piece 5: the startup recheck runs before listening and only touches "Read" messages, by code alone, even with `NO_AI=1`; it saved a change only when the hazard check actually changed the reading. Verified on the stored data without starting the server (2 hazard messages change to the fixed wording and tag; the rest untouched), plus `node checks.js` (both checks pass).
- Piece 5: the live server check was again skipped — the sandbox blocks listening sockets (EPERM on listen), so the server was not started.
- Piece 6: question identity is `kind + ":" + messages.join(",")` (for example `same job:3,8`); answers are stored on the question and in an ordered history so undo can restore the previous answer.
- Piece 6: answer values are `yes`, `no` and `not-sure` (section G leaves the names to us); `POST /answer` also accepts `not sure` and `not sure yet` and stores them as `not-sure`, which moves the question to the end. The left rail counts questions with no answer (`answer` is null), so `not-sure` counts as answered for the badge.
- Piece 6: the linker auto-runs 5 seconds after the reader queue drains and on `POST /link`; with fewer than two jobs it skips the model call and clears unanswered questions. `server.js` is 222 lines (over the 200 aim) because the answer and link routes were added without moving the working queue.
- Piece 6: the live server check was again skipped — the sandbox blocks listening sockets (EPERM on listen, tried with `NO_AI=1 PORT=3999`), so routing and the linker were verified with `node checks.js` and direct `data.js` probes, not by starting the server.
- Piece 7: `plan.js` is the plan (section F) with no AI and no requires. It exposes `buildPlan`, `comparePlans`, `closingFor`, `replyWithClosing`. A yes joins by union-find (either kind joins, overlapping yeses merge); a joined job takes the most urgent urgency, that job's problem, the first known place, names joined with "and", tag "N messages", arrival by smallest number. Jobs sort by urgency then arrival and are dealt round-robin onto trucks; overflow emergencies/same-days go to "Urgent replies waiting" and routine to "Not today".
- Piece 7: the five tabs are All plus the four piles (All counts all messages; the pile tabs filter by `endsUp[pile]`, with "Could not be read" filed under its fallback pile but still showing its status in the fourth column). Messages still waiting are not in any pile, so the four piles sum to the number of read messages (equal to the total once all are read). The fourth column for truck jobs reads "On trucks — Truck X, stop Y" with " (New)" when new, so both pile and stop are visible; other piles read as the pile name.
- Piece 7: the reply draft stored on the reading is unchanged; the plan adds the closing line by current pile and each message's own language (`endsUp.fullReply`/`closingLine`), with no closing for hazard replies (tag or gas/CO hazard). The job panel prefers `endsUp.fullReply` and otherwise adds the closing itself ("Ends up" is the pile with truck/stop and New). No closing for "Set aside".
- Piece 7: `whatMoved` and the New marks live in server memory for the latest answer/undo (compared immediately before and after the mutation); reads, settings, link and clear refresh the plan but keep the latest answer's whatMoved. Clear also resets whatMoved and New. "Moved to <pile>." is used when a waiting job changes between Urgent and Not today; truck gain/move/loss use the three spec sentences. "Need your answer" counts questions with `answer` null, so "not-sure" is not counted (as for the rail badge).
- Piece 7: the live server check was again skipped — the sandbox blocks listening sockets (EPERM on listen, tried with `NO_AI=1 PORT=3998 DATA_DIR=data-check`), so the plan was verified with `node checks.js` (11 pass) and direct `plan.js` probes, not by starting the server.
- Piece 8: trucks screen does not change the server. Tags come from state.plan plus messages (join count, hazard tag, isNew). Truck header shows stopsPerTruck (capacity) as "N stops". Empty slots show stop number plus "Open" in a dashed box, matching the occupied ticket layout. Click opens the first message of the job via the existing job panel.
- Piece 9: the dashed green line between two tickets and the bracket over three or four tickets both hold together with flexbox (a fixed 90px link box and a full-width bracket row), so the pill-above fallback was not needed and the empty state was not stepped down.
- Piece 9: pill words follow the question kind ("Same job?" / "Same cause?") while the connector follows ticket count (2: line between, 3+: bracket over), because the stored data has a 2-ticket same-cause question.
- Piece 9: "Question N of M" counts every saved question, so the after-answer screens keep the same number (mock 3-after-yes still shows Question 1 of 6); Back is shown only when not first and Next question only when not last, as in mocks 2 and 7.
- Piece 9: "not-sure" has no after screen (the section defines only after yes/no), so it goes straight to the next open question; "what a yes will do" is worked out in the browser by merging this question's plan jobs, dealing all jobs again in urgency then arrival order and comparing placements.
- Piece 9: questions.js is 372 lines (over the 200 aim), kept as a single served file so no new file or route was needed.
- Piece 9: verified with `node --check`, `node checks.js` (all pass) and throwaway DOM-stub probes over the real stored state (asking, after-yes, empty paths); the live server check was skipped — the sandbox blocks listening sockets, so the app was not opened in a browser.
- Piece 10: the map held together on the first try (absolute positions plus an SVG of five lines behind the piles), so the five-tiles fallback was not needed.
- Piece 10: Greenhand's after-answer line follows the spec example for a yes on a same-job question (joined sentence, then the plan's moved sentences, then questions left). The section defines no wording for the other answers, so "no" reads "Kept as separate jobs.", a same-cause yes reads "Marked as the same cause.", and not-sure reads "Left open."; undo adds no record line.
- Piece 10: the opening line for a same-cause question reads "whether X share the same cause" (the spec example covers only a same-job question); "2 trucks today" and the jobs-on-trucks count come from `settings.trucks` and the plan's truck jobs.
- Piece 10: chip answers list one job per line ("Truck T, stop S: name" and plain names most urgent first, eight max then "and N more"); plan names stored as "unknown" show as "No name given" in this panel only.
- Piece 10: verified with `node --check` on every changed file, `node checks.js` (all pass), a banned-word check, and throwaway DOM-stub probes over the real stored state (top line all three variants, five pile buttons with counts and stacks, the opening line all three variants, a newly read message, a just-answered question, both chips, and the >8 waiting cap); the live server check was skipped — the sandbox blocks listening sockets, so the app was not opened in a browser.

- Piece 11: the usage page is built on the server in `usage.js` (plain HTML, totals at the top, newest call first), served at `GET /usage`, and `meta.js` now also exports `readLog` for the table. Version 1 shows money at four places and ISO times as stored.
- Piece 11: banned-word search over every user-shown file (public/ and README.md, plus the README's five real/not points, no emoji found). The only hit is the street name "Lane" in a fictional customer sample message, left as customer data (not app wording), as in earlier pieces. Verified with `node --check` on every changed file, `node checks.js` (all pass), a direct render of the usage page over the stored log (24 calls, totals and table rows correct), and a case-insensitive banned-word scan of public/ and README.md; the live server check was skipped — the sandbox blocks listening sockets, so the app was not opened in a browser.
- Piece 12: shopName is a setting (default "Baywater Plumbing & AC" in `data.js` and in the saved `data/state.json`); the top bar and the inquiry form (heading line and browser title) show the saved name from `/state`, and the Settings panel has it as its first field. "Demo"/"Fictional" labels are off the screens; the sample channel stays "Sample" and is never shown as a call, text, voicemail or email. The app opens on Home; screens show "No name given" for an unnamed customer; joining messages from the same customer (ignoring case and extra spaces) shows the name once with the "The two messages from ..." lines for messages 5 and 14; Greenhand's new-message line has an "Open the message" button. Verified with `node --check` on every changed file and `node checks.js` (all pass); the live server check was skipped — the sandbox blocks listening sockets.
- Piece 13: Hide Greenhand is an arrow button at the right of the panel header and Show Greenhand is the 28-high hand mark on a 52-wide strip; hiding or showing simply closes/opens (no movement) and the record is kept in the DOM. While hidden each Greenhand line bumps the green count on the strip and opening clears it; the hidden choice is remembered in `localStorage["dispatchr.ghHidden"]` and a first load under 1100 starts hidden without writing a remembered choice. Narrower windows use smaller rail/panel widths, fluid message columns and shrunken tickets, and the Home map is drawn at 760x440 and scaled to the work width on render and resize so every pile stays readable with no sideways scrolling at 1100+. Clickable things have pointer and hover states and the new buttons use the existing focus outline; Escape already closed job panel and Settings. Verified with `node --check` on changed files, `node checks.js` (all pass) and DOM-stub probes for hide/show, persistence, count and home scaling; the live server check was skipped — the sandbox blocks listening sockets.
- Piece 14 (the look): kept the layout, words, Archivo and colour meanings, and deepened the cool slate neutrals into layered surfaces — a soft top-to-surface gradient in the work area, a pale mist tone for Greenhand, and white paper cards — with soft two-layer shadows for depth, larger corner radii by hierarchy, and a clear type scale with tighter headings. Body is kept in dark ink (secondary text 8.8:1 on paper, 7.2:1 on the work ground) so the all-day tool stays calm and readable; no movement, glass, neon, blobs or purple were added.
- Piece 15: Greenhand is a green work glove with two eyes and a ribbed darker cuff, drawn as inline SVG (one symbol reused at 22 top bar, 28 strip and 36 on Home, 16 in the record; the header uses its own full animated copy at 48; the tab icon is the same drawing as a data-URI SVG). The hand mark is gone; Questions, Home, the strip and the record lines all use the symbol. The header copy has the animation parts (eyes, fingers, glove group); the small copies are static, so at 22 and below the eyes read as two dots with their highlights. Resting blinks, Noticed waves once when a line is added, Working shows only while GET /working reports a call (the page asks once a second, and Working holds at least a second). Working is the glove tipped forward with eyes down, a keyboard slid up under it, and the fingers tapping in turn. Under reduced motion nothing moves, and the three states still differ standing still (upright, tilted one way, tipped the other with the keyboard up and eyes down). The keyboard and tapping held together on the first try, so the no-keyboard step down was not needed. Verified with node --check on changed files, node checks.js (all pass, including the new in-flight checks) and a DOM-stub probe of the three states (noticed timing, working hold, both purpose lines, release back to the normal line); the live-server check was again skipped — the sandbox blocks listening sockets (EPERM on listen, tried with NO_AI=1 PORT=3998 DATA_DIR=data-check).

- Piece 16 (motion, section E): hover/press on all clickable, job panel and Settings slide in/out with a dim, Greenhand hide/show slides the panel width, the new screen eases in on a rail change only, Greenhand's new lines ease in, a new message row arrives with a fading green mark, changed counts (rail pill, tab, Home pile/total) flip once, Home piles arrive in turn on a fresh show, the joined ticket and moved lines ease in only on the render right after a yes, and a changed truck stop is marked once. A state refresh redraws whole screens, so every refresh-triggered mark compares against the previous values stored in each screen and only the changed element moves; nothing animates on an unchanged refresh. All movements are position/opacity only, 120-300ms, easing out; reduced motion kills every animation and transition and panel closes are instant. Settings gained a light dim that closes it on click; no movement was left out. Verified with node --check on every changed file, node checks.js (all pass), a banned-word scan of public/, and a DOM-stub probe (first show primes with no arrival marks, a new message marks once, unchanged redraw marks nothing); the live server check was again skipped — the sandbox blocks listening sockets (EPERM on listen, tried with NO_AI=1 PORT=3998 DATA_DIR=data-check).

## Review round 1

- 1. fixed — an aborted read (no answer) now gets the same one retry as invalid JSON, so a single provider timeout no longer drops the message straight to Could not be read; verified offline (abort then success reads as Read). Dana's original abort was one provider-side timeout past the 20-second limit; no local cause was reproduced and no paid test was run, so a repeated slow provider answer would still end as Could not be read.
- 2. fixed — the daily limit is now checked before every reader call, so the retry waits instead of spending past the limit.
- 3. fixed — the Could not be read fallback now passes the hazard check, so gas or carbon monoxide words still get emergency, the hazard tag and the fixed safety wording.
- 4. not a fault — the four piles are defined only for read messages (spam, job, urgency and reply all need a reading); the kit gives Waiting to be read its own status and box, so counting an unread message in a pile would invent an urgency or claim its reply is ready, and the Piece 7 choice already records it this way (§F.6 read as read messages).
- 5. fixed — Not sure yet now counts as open and stays in Questions Back/Next navigation (plan count, Questions screen, Home count, rail badge and Greenhand).
- 6. fixed — truck stop tickets narrowed to 190 wide, so 3 stops fit side by side at 1366 pixels (594 of 609).
- 7. fixed — provider errors are still printed and logged verbatim except the key itself, which is masked before printing or writing.
- 8. fixed — the job panel now shows every joined original, each with its sender name above it.
- 9. fixed — the linker now schedules only after a read in this run, so a start with fully read saved data makes no idle paid call; Look for links again still runs on demand.
- 10. fixed — saved data is written to a temporary file and renamed with a .bak backup; a damaged main file recovers the backup, and a damaged file with no backup fails loudly instead of starting as an empty morning.
- 11. fixed — changing stop position no longer adds the New tag; only gaining a truck does.
- 12. fixed — Greenhand's 16-pixel hand is inserted as an element instead of text, so no markup prints over the lines.
- 13. fixed — Messages Not today is pink and Urgent replies waiting is canary, instead of both paper.
- 14. fixed — the two-ticket dashed line now reaches from ticket to ticket by cancelling the flex gaps.

## Review round 2

- 1. fixed — Waiting to be read now counts in Urgent replies waiting so the four piles sum to the total; still not scheduled and Messages still shows Waiting to be read with no ready reply.
- 2. fixed — failed-reading fallback now uses Spanish hazard phrases to set language Spanish for the fixed wording, and the job panel shows Emergency for tagged hazard readings even when status is Could not be read.
- 3. fixed — incoming messages now cancel a pending linker timer, so the automatic link starts five seconds after readings finish and no new arrival.
- 4. fixed — Greenhand 16px hand now built with SVG namespace and class set by attribute, so the green hand renders.

## Not done

- Nothing outstanding. Every fixed address, screen, code check and rule in kit/1-rules.md and kit/2-how-it-works.md is present in the app. The only known caveat is process, not app behaviour: the live-server check could not be run in this sandbox (listen blocked), so the final page was verified by rendering it against the stored log instead of opening it in a browser.
