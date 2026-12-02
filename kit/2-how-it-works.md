# Dispatchr: how it works

Read only the sections the request names.

---

## A. A message

Each saved message has:

- a number: 1, 2, 3 and so on, in the order they arrived;
- the time it arrived;
- the channel: "Web form", or "Sample" for a fictional sample message;
- the text the customer wrote;
- the phone number from the form's phone box, if one was typed;
- a status: "Waiting to be read", "Read", or "Could not be read";
- once read, its reading (section C).

## B. The incoming address

The server has one address that takes in a new message: `POST
/incoming`. Anything that sends a message to the shop uses this one
address: the inquiry form, and the sample loader.

It is sent JSON with three fields: `text`, `phone` (may be empty) and
`sample` (true for a fictional sample message, otherwise false).

What the server does:

1. Refuses the message if the text is empty, if it is longer than 2,000
   characters, or if more than 300 messages have already arrived today.
   It answers with a plain reason.
2. Saves the message with the next number and the status "Waiting to be
   read".
3. Answers straight away with JSON holding the message's `number`. It
   does not wait for the reading.
4. Puts the message in a line to be read. Messages are read one at a
   time, in order.

When the server starts, every message still "Waiting to be read" goes
back in the line, unless `NO_AI=1` is set.

## C. The reader

One call to the model per message. The model is given the message text
and returns JSON with these fields:

| Field | What it holds |
|---|---|
| kind | "job", "spam" or "wrong number" |
| name | The customer's name as written, or "unknown" |
| phone | The number to call back, or "unknown" |
| problem | What is wrong, in English, lower case, six words or fewer. Example: "burst pipe under sink" |
| place | Where, in the customer's own words, or "unknown". Example: "near the school on Gollihar" |
| urgency | "emergency", "same day" or "routine" |
| language | The language the customer wrote in, such as "English" or "Spanish" |
| hazard | "gas", "carbon monoxide" or "none" |
| reply | A reply draft, one or two sentences, in the customer's language |

Tell the model what the urgency words mean:

- emergency: water is doing damage right now (burst pipe, flooding,
  overflow, sewage coming up); a gas smell; a carbon monoxide alarm; no
  heating or cooling where the message says someone is at risk.
- same day: something needed today is out, with no damage spreading (no
  hot water, the only toilet is blocked, no cooling, a leak caught in a
  bucket).
- routine: it can wait (a drip, a quote, maintenance, a question).

Tell the model the rules for the reply draft: greet the customer by name
if the name is known; say back the problem in a few words; do not
promise a visit, a time or a price; do not give safety or repair advice.

Tell the model: use "unknown" for anything the message does not say.
Never invent a name, a phone number or a place.

After the model answers, code checks the reading. The code is strict:

1. If the answer is not valid JSON, or a field is missing, call once
   more. If it fails again, the status becomes "Could not be read". The
   message is then treated as a job with urgency "same day", name
   "unknown" and problem "could not be read", so the owner still sees
   it.
2. Phone. Keep the model's phone number only if the same digits appear
   in the message text or in the form's phone box. Otherwise the phone
   is "unknown". If the model said "unknown" and the phone box was
   filled in, use the phone box.
3. Urgency must be one of the three words. Anything else becomes "same
   day".
4. Hazard. See section D. (Built in a later piece.)
5. Trim over-long fields: name 60 characters, problem 60, place 80,
   reply 400.

Then the status becomes "Read".

## D. Gas and carbon monoxide

A message counts as a hazard message if the model's hazard field says
"gas" or "carbon monoxide", or if the message text contains one of these
phrases, in any letter case:

- gas: "smell gas", "smells like gas", "gas smell", "gas leak", "huele a
  gas", "olor a gas", "fuga de gas"
- carbon monoxide: "carbon monoxide", "co alarm", "co detector",
  "monóxido", "monoxido"

For a hazard message, code does three things:

1. Sets the urgency to "emergency".
2. Throws away the model's reply draft and uses the fixed wording below
   instead, in Spanish if the message's language is Spanish, otherwise
   in English. The model never writes or changes this wording.
3. Marks the ticket with a tag: "Gas" or "Carbon monoxide".

Keep the fixed wording in one small file of its own, so I can change it
without touching anything else. The wording:

- Gas, English: "If you smell gas, leave the building now. Do not use a
  phone inside. Once you are well away, call 911 and your gas company.
  We will call you as soon as we can."
- Gas, Spanish: "Si huele a gas, salga del edificio ahora. No use el
  teléfono adentro. Cuando esté bien lejos, llame al 911 y a su compañía
  de gas. Le llamaremos lo antes posible."
- Carbon monoxide, English: "If your carbon monoxide alarm is sounding,
  move everyone outside to fresh air now and call 911. Do not go back in
  until the responders say it is safe. We will call you as soon as we
  can."
- Carbon monoxide, Spanish: "Si suena su alarma de monóxido de carbono,
  saque a todos al aire libre ahora y llame al 911. No vuelva a entrar
  hasta que los servicios de emergencia digan que es seguro. Le
  llamaremos lo antes posible."

## E. The linker

One call to the model over all the messages that are jobs. Spam and
wrong numbers are left out.

The model is given, for each job message: its number, name, problem,
place and full text. It returns a list of proposals, eight at most. Each
proposal has:

| Field | What it holds |
|---|---|
| kind | "same job" or "same cause" |
| messages | The message numbers. Exactly two for "same job". Two to four for "same cause". |
| quotes | One quote per message: words copied exactly from that message, 120 characters or fewer, that show why |
| ask | The message number of the customer the owner should ask |
| question | The one question to ask that customer, one sentence, in English |

Tell the model what the two kinds mean:

- same job: two messages about one problem at one place. Examples: a
  husband and a wife both wrote in; someone wrote in for a relative who
  also wrote in; one person wrote twice.
- same cause: different customers whose problems probably have one
  shared cause. Example: three flats in one building with no hot water.

Tell the model: propose a link only when the messages themselves give a
reason, such as the same place, the same family name, or one message
naming the other person. Two messages having the same kind of problem is
not a reason. A few sound proposals are better than many weak ones.

After the model answers, code checks every proposal and drops any that
fails:

1. Every message number exists and is a job.
2. Every quote really appears in its message. Compare without regard to
   letter case, extra spaces, or curly versus straight quote marks.
3. "ask" is one of the proposal's message numbers.
4. A message can be in only one "same job" proposal. Keep the first.

Each proposal that passes becomes a question. A question's identity is
its kind plus its message numbers in order. The owner's answers are
saved under that identity, so an answer is kept when the linker runs
again.

When the linker runs: after messages have been read and no new message
has arrived for 5 seconds; and whenever `POST /link` is called. Never
while `NO_AI=1` is set.

After a new run: questions that were already answered stay as they are.
An unanswered question that the new run no longer proposes is removed.

## F. The plan

The plan is worked out by code only. No AI. It is worked out again
whenever a message is read, a question is answered, or a setting
changes.

1. Messages whose kind is "spam" or "wrong number" go to the pile "Set
   aside".
2. Every other message is a job. For each question answered "yes", its
   messages become one job:
   - name: the names joined with "and";
   - urgency: the most urgent of them;
   - problem: the problem of the most urgent one;
   - place: the first place that is not "unknown";
   - a tag: "2 messages", "3 messages" and so on.
3. Put the jobs in order: emergency first, then same day, then routine.
   Inside each group, the job that arrived first goes first.
4. Settings: number of trucks (default 2) and stops per truck (default
   3). The first trucks-times-stops jobs go on trucks, dealt out in
   turn: job 1 is Truck 1 stop 1, job 2 is Truck 2 stop 1, job 3 is
   Truck 1 stop 2, and so on.
5. Jobs that did not fit: emergency and same day jobs go to the pile
   "Urgent replies waiting". Routine jobs go to the pile "Not today".
6. Counting. The four piles "On trucks", "Urgent replies waiting", "Not
   today" and "Set aside" count messages, not jobs, so they always add
   up to the total number of messages. "Need your answer" is separate:
   it counts questions with no answer yet.
7. The reply's closing line. Code adds one fixed sentence after the
   model's reply draft, chosen by where the job ended up. Spanish
   wording if the message's language is Spanish, otherwise English.
   Hazard replies (section D) get no closing line.
   - On trucks: "You are on today's schedule." / "Usted está en la
     agenda de hoy."
   - Urgent replies waiting: "Every truck is booked right now. We will
     call you as soon as one opens up." / "Todos los camiones están
     ocupados en este momento. Le llamaremos en cuanto haya uno
     disponible."
   - Not today: "We cannot get to this today. We will call you to set a
     day." / "No podemos atenderlo hoy. Le llamaremos para fijar un
     día."
8. What moved. When an answer changes the plan, code compares the plan
   before and after and lists every job whose place changed, one
   sentence each:
   - "Daniel now has a truck: Truck 2, stop 3."
   - "Maria Lopez moved to Truck 2, stop 2."
   - "Kim no longer has a truck."
   A stop that was not on a truck before the latest answer carries the
   tag "New".
9. Answers. "Yes" joins the messages. "No" keeps them apart. Both close
   the question. "Not sure yet" leaves the question open and moves it to
   the end of the line.
10. Undo takes back the latest answer and works the plan out again.

`checks.js` is a small script, run with `node checks.js`, that runs the
plan code on a made-up list of jobs written inside the script and prints
"pass" or "fail" for each check. It calls no AI. Checks to include: the
four piles add up to the number of messages; no routine job is on a
truck while an emergency job is waiting; a "yes" that joins two jobs on
trucks frees a stop and the next waiting job takes it; undo puts
everything back.

## G. What the pages get from the server

- `GET /state` returns the whole current state in one JSON answer: a
  list named `messages` (each with its `status`, spelled exactly as in
  section A, and its reading), a list named `questions` (with their
  answers), the plan, the pile counts, the settings, and a change number
  that goes up every time anything changes.
- Every page asks for the state every 3 seconds and redraws only when
  the change number is different. This is how a new message shows up by
  itself.
- Other addresses, each doing one thing: answer a question; undo the
  latest answer; change the settings; `POST /clear` to clear everything;
  load the sample morning; `POST /link` to run the linker now.

Apart from the fixed names in `kit/1-rules.md`, you choose the names.
Write every address in `NOTES.md`.

## H. The record of AI use

- The log is the file `usage.jsonl` in the data folder, one line per
  call to Meta: the time, the
  purpose ("read" or "link"), the message numbers, tokens in, tokens
  out, the cost, and whether the call worked.
- The usage page is a plain page at `/usage`. It shows a table of the
  calls and, at the top, the totals: number of calls, tokens in, tokens
  out, total cost, and today's cost against the daily limit. It is not
  in the left rail. The Settings panel links to it with the words
  "Record of AI use".
