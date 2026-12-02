// Self-checks for the hazard check (section D) and the linker checks
// (section E). Calls no AI. Proposals below are made up.
const hazard = require("./hazard");
const linker = require("./linker");
const plan = require("./plan");

let failed = 0;
function check(name, ok) {
  console.log((ok ? "pass" : "fail") + ": " + name);
  if (!ok) failed += 1;
}

// A message containing "huele a gas" gets the Spanish gas wording and emergency,
// even when the model's hazard field says "none".
{
  const reading = {
    kind: "job", name: "unknown", phone: "unknown", problem: "gas smell inside",
    place: "unknown", urgency: "routine", language: "Spanish", hazard: "none",
    reply: "A draft the model wrote.",
  };
  hazard.applyHazard(reading, "Hola, huele a gas en mi cocina.");
  check(
    "gas phrase in Spanish gets Spanish gas wording and emergency even when the hazard field says none",
    reading.urgency === "emergency" &&
      reading.reply ===
        "Si huele a gas, salga del edificio ahora. No use el teléfono adentro. Cuando esté bien lejos, llame al 911 y a su compañía de gas. Le llamaremos lo antes posible." &&
      reading.tag === "Gas" &&
      reading.hazard === "gas"
  );
  console.log("  urgency=" + reading.urgency + " tag=" + reading.tag);
  console.log("  reply=" + reading.reply);
}

// A message with no hazard keeps the model's reply.
{
  const draft = "Hi Maria, thanks for letting us know about the drip.";
  const reading = {
    kind: "job", name: "Maria", phone: "361-555-0100", problem: "drip under sink",
    place: "home", urgency: "routine", language: "English", hazard: "none", reply: draft,
  };
  hazard.applyHazard(reading, "Hi, my kitchen faucet drips all night.");
  check(
    "message with no hazard keeps the model's reply",
    reading.reply === draft && reading.urgency === "routine" && !reading.tag
  );
  console.log("  reply=" + reading.reply);
}

// Made-up messages for the linker checks. Numbers 1, 2, 3, 5 are jobs;
// number 4 is spam.
const fakeMessages = [
  { number: 1, text: "My pipe burst under the sink at Palm Court.", reading: { kind: "job", name: "Rosa Alvarez" } },
  { number: 2, text: "Hi, calling for Rosa Alvarez. Her pipe burst under the kitchen sink.", reading: { kind: "job", name: "Grandson" } },
  { number: 3, text: "Water heater is leaking into the garage.", reading: { kind: "job", name: "Marc" } },
  { number: 4, text: "Buy my SEO services, call me today.", reading: { kind: "spam", name: "Alex" } },
  { number: 5, text: "It is leaking water all over the garage floor.", reading: { kind: "job", name: "Lisa Torres" } },
  { number: 6, text: '"No hot water" since this morning in unit 2C.', reading: { kind: "job", name: "Danny Ruiz" } },
];

// Check 1: every message number exists and is a job. A proposal naming a
// missing number or the spam message (4) is dropped; one naming only jobs stays.
{
  const good = { kind: "same job", messages: [1, 2], quotes: ["pipe burst under the sink", "Her pipe burst"], ask: 1, question: "Are these the same burst pipe?" };
  const missing = { kind: "same job", messages: [1, 99], quotes: ["pipe burst", "nope"], ask: 1, question: "Missing?" };
  const spam = { kind: "same job", messages: [1, 4], quotes: ["pipe burst", "SEO services"], ask: 1, question: "Spam?" };
  const kept = linker.checkProposals([good, missing, spam], fakeMessages);
  check("linker check 1 drops proposals with a missing number or a spam message", kept.length === 1 && kept[0] === good);
  console.log("  kept=" + kept.length);
}

// Check 2: every quote really appears in its message, ignoring case,
// extra spaces and curly quotes. A changed word drops the proposal.
{
  const loose = { kind: "same job", messages: [1, 2], quotes: ["  PIPE   BURST   under the sinking "], ask: 1, question: "Loose?" };
  const curly = { kind: "same cause", messages: [6, 3], quotes: ["no hot water", "leaking into the garage"], ask: 6, question: "Curly?" };
  const wrong = { kind: "same job", messages: [1, 2], quotes: ["pipe burst under the sink", "words not in the message"], ask: 1, question: "Wrong?" };
  // curly-quote case: 6 contains straight quotes; a curly-quote version must still pass.
  const curlyMsg = { number: 7, text: "It said \u201Cno hot water\u201D all morning.", reading: { kind: "job", name: "Elena" } };
  const curlyQuote = { kind: "same cause", messages: [7, 6], quotes: ["\u201Cno hot water\u201D", "unit 2C"], ask: 7, question: "Curly marks?" };
  const kept = linker.checkProposals([curly, wrong], fakeMessages);
  check("linker check 2 drops a proposal whose quote is not in its message", kept.length === 1 && kept[0] === curly);
  const kept2 = linker.checkProposals([curlyQuote], [...fakeMessages, curlyMsg]);
  check("linker check 2 ignores case, extra spaces and curly quotes", kept2.length === 1 && kept2[0] === curlyQuote);
  console.log("  kept=" + kept.length + " kept2=" + kept2.length + " quotes ok");
}

// Check 3: ask must be one of the proposal's message numbers.
{
  const badAsk = { kind: "same job", messages: [1, 2], quotes: ["pipe burst", "Her pipe burst"], ask: 5, question: "Wrong ask?" };
  const goodAsk = { kind: "same job", messages: [1, 2], quotes: ["pipe burst", "Her pipe burst"], ask: 2, question: "Good ask?" };
  const kept = linker.checkProposals([badAsk, goodAsk], fakeMessages);
  check("linker check 3 drops a proposal whose ask is not in its messages", kept.length === 1 && kept[0] === goodAsk);
  console.log("  kept=" + kept.length);
}

// Check 4: a message can be in only one same job proposal. The first stays.
{
  const first = { kind: "same job", messages: [1, 2], quotes: ["pipe burst", "Her pipe burst"], ask: 1, question: "First?" };
  const second = { kind: "same job", messages: [2, 3], quotes: ["Her pipe burst", "leaking"], ask: 2, question: "Second?" };
  const cause = { kind: "same cause", messages: [2, 3, 6], quotes: ["Her pipe burst", "leaking", "unit 2C"], ask: 3, question: "Cause overlap is allowed?" };
  const kept = linker.checkProposals([first, second, cause], fakeMessages);
  check("linker check 4 keeps the first same job proposal holding a message", kept.length === 2 && kept[0] === first && kept[1] === cause);
  console.log("  kept=" + kept.length);
}

// Plan checks (section F). Made-up lists below. Calls no AI.
function mkJob(n, urgency, name, kind, language) {
  return {
    number: n,
    text: "text number " + n,
    status: "Read",
    reading: {
      kind: kind || "job",
      name,
      phone: "unknown",
      problem: "problem " + n,
      place: "unknown",
      urgency,
      language: language || "English",
      hazard: "none",
      reply: "Draft " + n + ".",
    },
  };
}

// Plan check 1: the four piles add up to the number of messages.
{
  const msgs = [
    mkJob(1, "emergency", "A"), mkJob(2, "emergency", "B"),
    mkJob(3, "same day", "C"), mkJob(4, "same day", "D"),
    mkJob(5, "routine", "E"), mkJob(6, "routine", "F", "spam"),
    mkJob(7, "routine", "G", "wrong number"),
  ];
  const p = plan.buildPlan(msgs, [], { trucks: 2, stopsPerTruck: 2 });
  const pileSum = p.piles["On trucks"] + p.piles["Urgent replies waiting"] + p.piles["Not today"] + p.piles["Set aside"];
  check("plan: the four piles add up to the number of messages", pileSum === msgs.length && p.piles["Set aside"] === 2);
  console.log("  piles=" + JSON.stringify(p.piles) + " sum=" + pileSum);
}

// Plan check 2: no routine job is on a truck while an emergency job is waiting.
{
  const msgs = [mkJob(1, "routine", "Routine"), mkJob(2, "emergency", "Emerg")];
  const p = plan.buildPlan(msgs, [], { trucks: 1, stopsPerTruck: 1 });
  const routineOnTruck = p.jobs.some((j) => j.urgency === "routine" && j.pile === "On trucks");
  const emergencyWaiting = p.jobs.some((j) => j.urgency === "emergency" && j.pile !== "On trucks");
  check("plan: no routine job is on a truck while an emergency job is waiting", !routineOnTruck && !emergencyWaiting);
  console.log("  jobs=" + p.jobs.map((j) => j.urgency + ":" + j.pile).join(", "));
}

// Plan check 3: a yes joining two truck jobs frees a stop and the next waiting job takes it.
{
  const msgs = [mkJob(1, "emergency", "A"), mkJob(2, "emergency", "B"), mkJob(3, "same day", "C")];
  const s = { trucks: 1, stopsPerTruck: 2 };
  const open = [{ id: "same job:1,2", kind: "same job", messages: [1, 2], quotes: ["t1", "t2"], ask: 1, question: "Same?", answer: null }];
  const said = [{ id: "same job:1,2", kind: "same job", messages: [1, 2], quotes: ["t1", "t2"], ask: 1, question: "Same?", answer: "yes" }];
  const pBefore = plan.buildPlan(msgs, open, s);
  const pAfter = plan.buildPlan(msgs, said, s);
  const cBefore = pBefore.jobs.find((j) => j.messages.includes(3));
  const cAfter = pAfter.jobs.find((j) => j.messages.includes(3));
  const joined = pAfter.jobs.find((j) => j.messages.length === 2);
  check(
    "plan: a yes joining two truck jobs frees a stop and the next waiting job takes it",
    cBefore.pile !== "On trucks" && cAfter.pile === "On trucks" && cAfter.truck === 1 &&
      Boolean(joined) && joined.pile === "On trucks" && pAfter.jobs.length === 2
  );
  console.log("  before C=" + cBefore.pile + " after C=Truck " + cAfter.truck + " stop " + cAfter.stop + " joined=" + (joined ? joined.name : "none"));
}

// Plan check for B.3: joining messages from the same customer (case and
// extra spaces ignored) shows the name once, not "X and X".
{
  const msgs = [mkJob(5, "emergency", "Rosa Alvarez"), mkJob(14, "emergency", "rosa  ALVAREZ")];
  const said = [{ id: "same job:5,14", kind: "same job", messages: [5, 14], quotes: ["t1", "t2"], ask: 5, question: "Same?", answer: "yes" }];
  const p = plan.buildPlan(msgs, said, { trucks: 2, stopsPerTruck: 3 });
  const joined = p.jobs.find((j) => j.messages.length === 2);
  check("plan: joined same customer name shows once", Boolean(joined) && joined.name === "Rosa Alvarez" && joined.tag === "2 messages");
  console.log("  joined name=" + (joined ? joined.name : "none") + " tag=" + (joined ? joined.tag : "none"));
}

// Plan check 4: undo puts everything back.
{
  const msgs = [mkJob(1, "emergency", "A"), mkJob(2, "emergency", "B"), mkJob(3, "same day", "C")];
  const s = { trucks: 1, stopsPerTruck: 2 };
  const open = [{ id: "same job:1,2", kind: "same job", messages: [1, 2], quotes: ["t1", "t2"], ask: 1, question: "Same?", answer: null }];
  const said = [{ id: "same job:1,2", kind: "same job", messages: [1, 2], quotes: ["t1", "t2"], ask: 1, question: "Same?", answer: "yes" }];
  const pBefore = plan.buildPlan(msgs, open, s);
  const pAfter = plan.buildPlan(msgs, said, s);
  const pUndo = plan.buildPlan(msgs, open, s);
  const sameJobs = JSON.stringify(pUndo.jobs) === JSON.stringify(pBefore.jobs) && JSON.stringify(pUndo.piles) === JSON.stringify(pBefore.piles);
  const back = plan.comparePlans(pAfter, pUndo);
  check("plan: undo puts everything back", sameJobs && back.moved.some((s) => s.includes("no longer has a truck")));
  console.log("  back moved=" + JSON.stringify(back.moved));
}

// In-flight record (section F): with NO_AI=1 a call never registers, and
// the record stays empty. A made-up begin/end here is a test input, not a
// call to a model.
{
  const meta = require("./meta");
  process.env.NO_AI = "1";
  const entry = meta.beginCall("read");
  const calls = meta.inflight();
  check("in-flight record is empty with NO_AI=1", entry === null && Array.isArray(calls) && calls.length === 0);
  console.log("  with NO_AI=1 calls=" + JSON.stringify(calls));
  delete process.env.NO_AI;
  const live = meta.beginCall("read");
  const during = meta.inflight();
  meta.endCall(live);
  check(
    "in-flight record shows a call while it runs and is empty after",
    live !== null && during.length === 1 && during[0].purpose === "read" && meta.inflight().length === 0
  );
  console.log("  during=" + JSON.stringify(during));
}

// Typed questions (section G point 12 + 15). Made-up model answers
// below are test inputs handed to the checking code, not faked results.
{
  const ask = require("./ask");
  const msgs = [
    { number: 1, text: "My pipe burst, call me 361-555-0100.", phone: "361-555-0100" },
    { number: 2, text: "The water heater leaks in the garage.", phone: "" },
  ];
  const off = ask.checkAnswer({ onTopic: false, answer: "Anything.", sources: [1] }, msgs);
  check("ask: off-topic answer is replaced with the fixed line only", off.answer === ask.OFF_TOPIC && off.sources.length === 0);
  console.log("  off-topic answer=" + off.answer);
  const drops = ask.checkAnswer({ onTopic: true, answer: "Two jobs today.", sources: [1, 99, 1] }, msgs);
  check("ask: message numbers that are not real are dropped", drops.answer === "Two jobs today." && drops.sources.length === 1 && drops.sources[0] === 1);
  console.log("  sources=" + JSON.stringify(drops.sources));
  const badPhone = ask.checkAnswer({ onTopic: true, answer: "Call 999-555-0199 for help.", sources: [1] }, msgs);
  check("ask: an answer holding a phone number in no message is hidden", badPhone.answer === ask.UNCHECKED_PHONE && badPhone.sources.length === 0);
  const goodPhone = ask.checkAnswer({ onTopic: true, answer: "Call 361-555-0100 for help.", sources: [1] }, msgs);
  check("ask: an answer holding a phone number in a message is shown", goodPhone.answer === "Call 361-555-0100 for help.");
  const long = ask.checkAnswer({ onTopic: true, answer: "x".repeat(700), sources: [] }, msgs);
  check("ask: the answer is cut at 600 characters", long.answer.length === 600);
  const notJson = ask.checkAnswer(null, msgs);
  check("ask: a missing answer falls back to the fixed line", notJson.answer === ask.OFF_TOPIC);
  process.env.NO_AI = "1";
  check("ask: with NO_AI=1 the server refuses without calling", ask.aiAvailable() === false);
  console.log("  with NO_AI=1 aiAvailable=" + ask.aiAvailable());
  delete process.env.NO_AI;
}

process.exitCode = failed ? 1 : 0;
