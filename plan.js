// The plan (section F): code only, no AI. Pure functions over saved
// messages, questions and settings; checks.js and server.js use them.
const CLOSING = {
  "On trucks": { English: "You are on today's schedule.", Spanish: "Usted está en la agenda de hoy." },
  "Urgent replies waiting": {
    English: "Every truck is booked right now. We will call you as soon as one opens up.",
    Spanish: "Todos los camiones están ocupados en este momento. Le llamaremos en cuanto haya uno disponible.",
  },
  "Not today": {
    English: "We cannot get to this today. We will call you to set a day.",
    Spanish: "No podemos atenderlo hoy. Le llamaremos para fijar un día.",
  },
};
const RANK = { emergency: 0, "same day": 1, routine: 2 };
function isSpanish(language) { return (language || "").trim().toLowerCase().includes("spanish"); }
function isHazardReading(r) { return Boolean(r && (r.tag || r.hazard === "gas" || r.hazard === "carbon monoxide")); }
// One fixed sentence for where the job ended up, or "" when there is none.
function closingFor(pile, language) {
  const pair = CLOSING[pile];
  if (!pair) return "";
  return pair[isSpanish(language) ? "Spanish" : "English"];
}
// Reply draft plus the closing line. Hazard replies get no closing line.
function replyWithClosing(reading, pile) {
  if (!reading) return "";
  const draft = reading.reply || "";
  if (isHazardReading(reading)) return draft;
  const line = closingFor(pile, reading.language);
  if (!line) return draft;
  if (!draft) return line;
  return draft + " " + line;
}
function urgencyOf(reading) { return RANK[reading && reading.urgency] === undefined ? "same day" : reading.urgency; }
function normName(s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, " "); }
// buildPlan(messages, questions, settings) -> { jobs, setAside, byNumber, piles }
// jobs: ordered, with truck/stop/pile. byNumber: number ->
// { jobIndex, pile, truck, stop, isNew, closingLine, fullReply }.
function buildPlan(messages, questions, settings) {
  const msgs = (messages || []).slice().sort((a, b) => a.number - b.number);
  const qs = questions || [];
  const s = settings || {};
  const trucks = Number.isInteger(s.trucks) && s.trucks >= 1 ? s.trucks : 2;
  const stops = Number.isInteger(s.stopsPerTruck) && s.stopsPerTruck >= 1 ? s.stopsPerTruck : 3;
  const byNum = new Map(msgs.map((m) => [m.number, m]));
  const aside = [];
  const jobMsgs = [];
  const waiting = msgs.filter((m) => m.status === "Waiting to be read").length;
  for (const m of msgs) {
    if (!m.reading || m.status === "Waiting to be read") continue;
    if (m.reading.kind === "spam" || m.reading.kind === "wrong number") aside.push(m.number);
    else if (m.reading.kind === "job") jobMsgs.push(m);
  }
  // Join messages in yes-answered questions (union-find over job numbers).
  const parent = new Map(jobMsgs.map((m) => [m.number, m.number]));
  function find(x) {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r);
    while (parent.get(x) !== x) { const next = parent.get(x); parent.set(x, r); x = next; }
    return r;
  }
  const jobNums = new Set(jobMsgs.map((m) => m.number));
  for (const q of qs) {
    if (!q || q.answer !== "yes" || !Array.isArray(q.messages)) continue;
    const nums = q.messages.filter((n) => jobNums.has(n));
    for (let i = 1; i < nums.length; i++) parent.set(find(nums[i]), find(nums[0]));
  }
  const groups = new Map();
  for (const m of jobMsgs) {
    const r = find(m.number);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r).push(m.number);
  }
  const raw = [];
  for (const numbers of groups.values()) {
    numbers.sort((a, b) => a - b);
    const parts = numbers.map((n) => byNum.get(n));
    const urgent = parts.slice().sort((a, b) => {
      const d = RANK[urgencyOf(a.reading)] - RANK[urgencyOf(b.reading)];
      return d !== 0 ? d : a.number - b.number;
    })[0];
    let place = "unknown";
    for (const p of parts) {
      const v = p.reading.place;
      if (v && v !== "unknown") { place = v; break; }
    }
    const names = parts.map((p) => p.reading.name || "unknown");
    const sameName = names.length > 1 && names.every((n) => normName(n) === normName(names[0]));
    raw.push({
      messages: numbers,
      name: sameName ? names[0] : (names.join(" and ") || "unknown"),
      urgency: urgencyOf(urgent.reading),
      problem: urgent.reading.problem || "",
      place,
      tag: numbers.length > 1 ? numbers.length + " messages" : null,
      language: urgent.reading.language || "",
      first: numbers[0],
    });
  }
  raw.sort((a, b) => {
    const d = RANK[a.urgency] - RANK[b.urgency];
    return d !== 0 ? d : a.first - b.first;
  });
  const capacity = trucks * stops;
  const jobs = raw.map((j, i) => {
    let truck = null;
    let stop = null;
    let pile;
    if (i < capacity) {
      truck = (i % trucks) + 1;
      stop = Math.floor(i / trucks) + 1;
      pile = "On trucks";
    } else {
      pile = j.urgency === "routine" ? "Not today" : "Urgent replies waiting";
    }
    return {
      messages: j.messages, name: j.name, urgency: j.urgency, problem: j.problem, place: j.place,
      tag: j.tag, pile, truck, stop, language: j.language, isNew: false,
    };
  });
  const byNumber = {};
  jobs.forEach((job, jobIndex) => {
    for (const n of job.messages) {
      const reading = byNum.get(n).reading;
      byNumber[n] = {
        jobIndex, pile: job.pile, truck: job.truck, stop: job.stop, isNew: false,
        closingLine: isHazardReading(reading) ? "" : closingFor(job.pile, reading.language),
        fullReply: replyWithClosing(reading, job.pile),
      };
    }
  });
  for (const n of aside) {
    byNumber[n] = {
      jobIndex: null, pile: "Set aside", truck: null, stop: null, isNew: false,
      closingLine: "", fullReply: (byNum.get(n).reading && byNum.get(n).reading.reply) || "",
    };
  }
  const sum = (pile) => jobs.filter((j) => j.pile === pile).reduce((acc, j) => acc + j.messages.length, 0);
  const piles = {
    "On trucks": sum("On trucks"),
    "Urgent replies waiting": sum("Urgent replies waiting") + waiting,
    "Not today": sum("Not today"),
    "Set aside": aside.length,
    "Need your answer": qs.filter((q) => q && (q.answer == null || q.answer === "not-sure")).length,
  };
  return { jobs, setAside: aside, byNumber, piles };
}
// What moved (section F rule 8): compare before/after plans, one sentence
// per job whose place changed. Returns { moved, newKeys }.
function comparePlans(before, after) {
  if (!before || !after || !Array.isArray(after.jobs)) return { moved: [], newKeys: new Set() };
  const moved = [];
  const newKeys = new Set();
  const beforeBy = before.byNumber || {};
  for (const job of after.jobs) {
    const key = job.messages.join(",");
    const locs = job.messages.map((n) => beforeBy[n] || null);
    const first = locs[0];
    const hadTruck = locs.some((l) => l && l.pile === "On trucks");
    const hasTruck = job.pile === "On trucks";
    if (hasTruck && !hadTruck) {
      moved.push(job.name + " now has a truck: Truck " + job.truck + ", stop " + job.stop + ".");
      newKeys.add(key);
    } else if (hasTruck && hadTruck) {
      const sameStop = locs.some((l) => l && l.pile === "On trucks" && l.truck === job.truck && l.stop === job.stop);
      if (!sameStop) {
        // Already on a truck and only changed position: moved, but not New.
        moved.push(job.name + " moved to Truck " + job.truck + ", stop " + job.stop + ".");
      }
    } else if (!hasTruck && hadTruck) {
      moved.push(job.name + " no longer has a truck.");
    } else if (!hasTruck && !hadTruck && first && first.pile && first.pile !== job.pile) {
      moved.push(job.name + " moved to " + job.pile + ".");
    }
  }
  return { moved, newKeys };
}
module.exports = { buildPlan, comparePlans, closingFor, replyWithClosing, isSpanish, isHazardReading, CLOSING };
