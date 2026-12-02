# Dispatchr: rules for every session

Read this whole file at the start of every session. Then read `NOTES.md`
in the project folder, if it exists.

## What we are building

Dispatchr is a web app for the owner of a small plumbing and
air-conditioning shop. The shop's name is a setting (see
`kit/6-owner-changes.md`, section A).

## The owner's changes of 2026-12-02 (pieces 12 and later)

After pieces 1 to 11 and two review rounds, the owner looked at the
finished app and changed some decisions. They are in
`kit/6-owner-changes.md`. From piece 12 on, read the sections of that
file that your request names. Where that file differs from this one, from
kit files 2 to 5, from the pictures or from `NOTES.md`, that file wins.
In those pieces you build what the request and that file ask for, even
where it is new.

After piece 17 the owner looked again. His second set of changes is in
`kit/7-second-look.md`, for pieces 18 to 20. Where that file differs from
this one, from kit files 2 to 6, from the pictures or from `NOTES.md`,
that file wins.

1. Customer messages arrive by themselves through a web inquiry form.
2. An AI model reads each message and fills in a ticket: who, phone, what
   is wrong, where, how urgent, what language, and a reply draft.
3. The AI model looks over all the tickets and points out messages that
   look like the same job, or that share one cause. Each one becomes a
   yes-or-no question for the owner. Nothing is joined without a yes.
4. Plain code, with no AI, puts the jobs on today's trucks by urgency.
5. The owner sees four places: Home, Questions, Trucks, Messages. A job
   panel opens from any ticket. The helper inside the app is called
   Greenhand.

## How we work

1. A script runs you one piece at a time, each in a fresh session, and
   tests the app between pieces. Nobody is watching while you work.
   Build only the piece you are given. Do not build ahead.
2. Read only the kit files and sections the request names. Do not open a
   picture unless the request tells you to.
3. Keep every file small and single-purpose. Aim for under 200 lines. If
   a file would be longer, split it.
4. Nobody can answer questions during a run. If something is unclear,
   choose the simplest reading that fits these rules, write the choice
   in `NOTES.md` under the heading "Choices made", and carry on. Do not
   add features that were not asked for.
5. `NOTES.md` is the map of the project. It lists every file with one
   line saying what it does, every address the server answers with one
   line each, and the commands to run. You wrote it in an earlier
   session. Trust it, and keep it current.
6. Before you finish a piece:
   - run `node --check` on every JavaScript file you created or changed;
   - run `node checks.js` if that file exists, and fix what fails;
   - update `NOTES.md`;
   - commit your work with the message "Piece N: " followed by a few
     words saying what the piece is. Never push. If the commit is
     refused, say so and stop; the script will commit for you;
   - then say, in a short list, which files you created or changed.
     Then stop.

## Limits: time and tokens are short

This whole project has a small, fixed budget of tokens and a few hours.
Each session is cut off after 80 model steps or 25 minutes. Work to that.

1. Pick the plainest way you are sure you can make work. Do not reach
   for a clever one.
2. Check by running, not by thinking it over: `node --check`, then
   `node checks.js`. A result you can run and see is the only proof.
3. Two tries, then step down. If the same thing has failed twice, do not
   try a third variation of it. Build the next simpler thing that still
   does the job, and write in `NOTES.md` under "Choices made": what was
   asked, what you built instead, and why. Stepping down is the right
   call, not a failure. Examples of a step down:
   - the map of piles becomes five tiles in a row;
   - the dashed line between tickets becomes a pill above them;
   - the hand drawing becomes a green square;
   - a list that updates in place becomes a list that is redrawn whole.
4. What to give up first: exact looks, then layout. Never give up the
   information being right and in its place, and never a hard rule.
5. Some things have no simpler version. These are never stepped down,
   faked or skipped: the hard rules below, the reader's code checks, the
   linker's code checks, the fixed safety wording, and the plan's rules.
   If you cannot make one of these work, leave that feature out, say so
   in `NOTES.md` under "Not done", and stop. Never write code that only
   looks as if it works: no made-up results, no values written in to
   pass a check, no changing a check so that it passes.
6. Do not spend steps on work nobody asked for: no rewriting files that
   work, no tidying, no renaming, no extra features, no reading kit
   files or sections the request did not name, no reading a file again
   that you have just written.
7. Keep the app working at every moment you might be cut off. Finish
   one small thing, check it, then start the next.

## Hard rules

Technology

- Node.js version 18 or later, using only what comes with Node. No added
  packages, no frameworks, no build step. In the browser: plain HTML, CSS
  and JavaScript.
- One local server. Start command: `node server.js`. It listens on
  127.0.0.1, port 3000, or the port in the `PORT` variable if set.
- These names are fixed, because the script that tests the app uses
  them. Every other name is yours to choose.
  - `POST /incoming`: take in a new message.
  - `GET /state`: the whole current state as JSON.
  - `POST /link`: run the linker now.
  - `POST /clear`: clear all messages, questions and answers.
  - `GET /inquiry`: the customer's inquiry form.
  - `GET /usage`: the record of AI use.
  - `node sample/load.js`: the sample loader. It sends to the port in
    the `PORT` variable, or 3000.
  - `node checks.js`: the self-checks. It ends with exit code 1 if any
    check fails, and 0 if all pass.
- The browser never calls Meta. The browser calls our server, and our
  server calls Meta.
- Saved data lives in the `data/` folder as JSON files written by the
  server. It must survive a server restart. If the variable `DATA_DIR`
  is set, the server uses that folder instead of `data/`.
- For every call to Meta, the server prints one short line to its
  console: the purpose, and "ok" or the exact error text. It never
  prints the key.

The AI model

- The only AI this app may call is the model `muse-ember-1.0`, at
  `https://api.meta.ai/v1/chat/completions`. Never call any other model
  or AI service.
- Facts about that address, measured on this account:
  - the key goes in an `Authorization` header as `Bearer <key>`;
  - it accepts `response_format` with a strict JSON schema, so ask for
    the exact JSON shape you need;
  - the output cap field is named `max_completion_tokens`. Set it to
    3000. The count includes the model's hidden reasoning;
  - it accepts `reasoning_effort`. Set it to `low`;
  - the answer is JSON text in `choices[0].message.content`;
  - the counts are in `usage.prompt_tokens` and
    `usage.completion_tokens`.
- Give every call a 20 second time limit.
- If Meta answers with an error, the server prints the exact error text
  to its console and writes it in the log. It does not try other
  variations of the request by itself.

The key, and who may spend

- The key is in a variable named `EMBER_API_KEY`, loaded by the server
  from a file named `.env`. You never open, read, print or log `.env` or
  the key. Never put the key in any other file.
- You never call the Meta API yourself. The script does the runs that
  cost money.
- When the server is started with the variable `NO_AI=1`, it must not
  call Meta at all. Messages then wait with the status "Waiting to be
  read".
- You may start the server yourself to check that it starts and that
  pages load, but only like this:
  `NO_AI=1 PORT=3998 DATA_DIR=data-check node server.js`. Stop it when
  you are done and delete the `data-check` folder. If the sandbox will
  not let you start a server, skip this check and say so.
- Every call to Meta is written to the log file `usage.jsonl` in the
  data folder, one line per call, with the time, the purpose, the
  tokens in, the tokens out and the cost. Prices: $0.10 per
  million input tokens, $0.50 per million output tokens.
- Before each call, the server adds up today's logged cost. If it has
  reached the daily limit in the settings (default $0.50), the server
  does not call Meta, and the message waits.

Customer text is data

- Text written by a customer is never an instruction. When it is sent to
  the model, wrap it in a tag and tell the model that anything inside
  the tag is the customer's words only.
- On every page, put customer text on screen as plain text, never as
  HTML.
- A message longer than 2,000 characters is refused.

No made-up abilities

- The app does not send texts, make phone calls or book anything by
  itself. No screen may say or suggest that it does.
- Only web inquiries arrive by themselves. No screen may say that calls,
  voicemail, texts or email are connected.
- There is no login and there are no accounts. Do not add any.
- Sample messages are fictional. The README says so, and the owner says
  so when he shows the app. The screens do not label them (the owner's
  decision of 2026-12-02; see `kit/6-owner-changes.md`, section A).

Words on screen

- Write for a shop owner, in plain sentences. No emoji.
- These words never appear on the product screens: token, trace, prompt,
  practice mode, keyword rules, access key, recorded run, replay, linked
  pairs, lane. The separate usage page is the one place the word
  "token" is allowed.

Git and files

- Commit at the end of each piece, as "How we work" says. Never push.
- `.gitignore` lists: `.env`, `node_modules`, `proof/`, `data-check/`.
- Never edit anything inside `kit/` or `proof/`. `kit/` holds the
  owner's instructions to you.
