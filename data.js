// Saved data: messages, settings, change number. One JSON file in the data folder.
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "state.json");

function emptyState() {
  return { messages: [], nextNumber: 1, version: 1, settings: { dailyLimit: 0.5, trucks: 2, stopsPerTruck: 3 } };
}

let state = load();

function load() {
  try {
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    const base = emptyState();
    return { ...base, ...parsed, settings: { ...base.settings, ...(parsed.settings || {}) } };
  } catch (e) {
    return emptyState();
  }
}

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  state.version += 1;
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function getState() {
  return state;
}

function getMessages() {
  return state.messages;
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
// trucks 1-8, stopsPerTruck 1-6, dailyLimit a number >= 0.
function setSettings(patch) {
  for (const k of ["trucks", "stopsPerTruck", "dailyLimit"]) {
    if (patch[k] === undefined) continue;
    if (k === "dailyLimit") {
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
  state.nextNumber = 1;
  save();
}

function countToday() {
  const today = new Date().toISOString().slice(0, 10);
  return state.messages.filter((m) => m.time.slice(0, 10) === today).length;
}

module.exports = { DATA_DIR, getState, getMessages, addMessage, setReading, countToday, setSettings, clearAll };
