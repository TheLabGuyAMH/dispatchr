// Saved data: messages, settings, change number. One JSON file in the data folder.
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "state.json");

function emptyState() {
  return { messages: [], questions: [], answers: [], nextNumber: 1, version: 1, settings: { shopName: "Baywater Plumbing & AC", dailyLimit: 0.5, trucks: 2, stopsPerTruck: 3 } };
}

let state = load();

function load() {
  let raw;
  try {
    raw = fs.readFileSync(STATE_FILE, "utf8");
  } catch (e) {
    // No saved file at all: a fresh start. Any other read failure is a fault.
    if (e.code === "ENOENT") return emptyState();
    throw e;
  }
  try {
    const parsed = JSON.parse(raw);
    const base = emptyState();
    return { ...base, ...parsed, settings: { ...base.settings, ...(parsed.settings || {}) } };
  } catch (e) {
    // A damaged file is not a fresh start: recover the last good backup when
    // there is one, and otherwise fail loudly instead of wiping saved data.
    try {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE + ".bak", "utf8"));
      const base = emptyState();
      console.log("State file is damaged; recovered from the last good backup.");
      return { ...base, ...parsed, settings: { ...base.settings, ...(parsed.settings || {}) } };
    } catch (bakErr) {
      throw new Error("State file is damaged and no good backup is available. Starting would wipe saved messages.");
    }
  }
}

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  state.version += 1;
  const json = JSON.stringify(state, null, 2);
  // Write to a temporary file first, then rename over the saved file, so an
  // interrupted write never replaces the last good state.
  fs.writeFileSync(STATE_FILE + ".tmp", json);
  fs.renameSync(STATE_FILE + ".tmp", STATE_FILE);
  try {
    fs.writeFileSync(STATE_FILE + ".bak", json);
  } catch (e) {
    // The backup is a safety copy; the saved file itself is already written.
  }
}

function getState() {
  return state;
}

function getMessages() {
  return state.messages;
}

function getQuestions() {
  return state.questions;
}

// A question's identity is its kind plus its message numbers in order.
// Answers are saved under that identity, so they are kept on a new run.
function questionId(p) {
  return p.kind + ":" + p.messages.join(",");
}

// Saves the linker result. Questions already answered stay even when the
// new run no longer proposes them. Unanswered ones not re-proposed are removed.
function replaceQuestions(proposals) {
  const old = state.questions;
  const oldById = new Map(old.map((q) => [q.id, q]));
  const newIds = new Set(proposals.map(questionId));
  const next = [];
  for (const p of proposals) {
    const id = questionId(p);
    const prev = oldById.get(id);
    next.push({
      id, kind: p.kind, messages: p.messages.slice(), quotes: p.quotes.slice(),
      ask: p.ask, question: p.question, answer: prev ? prev.answer : null,
    });
  }
  for (const q of old) {
    if (!newIds.has(q.id) && q.answer !== null) next.push(q);
  }
  state.questions = next;
  save();
  return next;
}

// Saves an answer. "not-sure" moves the question to the end, per section F.
function recordAnswer(id, answer) {
  const q = state.questions.find((x) => x.id === id);
  if (!q) return null;
  if (!["yes", "no", "not-sure"].includes(answer)) return null;
  q.answer = answer;
  state.answers.push({ id, answer });
  if (answer === "not-sure") {
    const i = state.questions.indexOf(q);
    if (i !== -1) {
      state.questions.splice(i, 1);
      state.questions.push(q);
    }
  }
  save();
  return q;
}

// Takes back the latest answer. Returns the removed entry, or null.
function undoAnswer() {
  if (!state.answers.length) return null;
  const last = state.answers.pop();
  let prev = null;
  for (let i = state.answers.length - 1; i >= 0; i--) {
    if (state.answers[i].id === last.id) {
      prev = state.answers[i].answer;
      break;
    }
  }
  const q = state.questions.find((x) => x.id === last.id);
  if (q) q.answer = prev;
  save();
  return last;
}

// Saves a new message with the next number and status Waiting to be read.
function addMessage({ text, phone, sample }) {
  const msg = {
    number: state.nextNumber,
    time: new Date().toISOString(),
    channel: sample ? "Sample" : "Web form",
    text,
    phone: phone || "",
    status: "Waiting to be read",
    reading: null,
  };
  state.nextNumber += 1;
  state.messages.push(msg);
  save();
  return msg;
}

// Stores the reading and sets the status.
function setReading(number, reading, status) {
  const msg = state.messages.find((m) => m.number === number);
  if (!msg) return;
  msg.reading = reading;
  msg.status = status;
  save();
}

// Saves settings picked by the owner. Only the keys given are changed.
// shopName a non-empty string, trucks 1-8, stopsPerTruck 1-6, dailyLimit >= 0.
function setSettings(patch) {
  for (const k of ["shopName", "trucks", "stopsPerTruck", "dailyLimit"]) {
    if (patch[k] === undefined) continue;
    if (k === "shopName") {
      if (typeof patch[k] !== "string" || !patch[k].trim()) return null;
      state.settings.shopName = patch[k].trim();
    } else if (k === "dailyLimit") {
      if (typeof patch[k] !== "number" || Number.isNaN(patch[k]) || patch[k] < 0) return null;
      state.settings.dailyLimit = patch[k];
    } else {
      if (typeof patch[k] !== "number" || !Number.isInteger(patch[k])) return null;
      const max = k === "trucks" ? 8 : 6;
      if (patch[k] < 1 || patch[k] > max) return null;
      state.settings[k] = patch[k];
    }
  }
  save();
  return state.settings;
}

// Clears all messages and next-number counter. Settings are kept, and the
// record of AI use (usage.jsonl) is never touched: that file is written by
// meta.js, not by this module.
function clearAll() {
  state.messages = [];
  state.questions = [];
  state.answers = [];
  state.nextNumber = 1;
  save();
}

function countToday() {
  const today = new Date().toISOString().slice(0, 10);
  return state.messages.filter((m) => m.time.slice(0, 10) === today).length;
}

module.exports = { DATA_DIR, getState, getMessages, addMessage, setReading, countToday, setSettings, clearAll, getQuestions, replaceQuestions, recordAnswer, undoAnswer };
