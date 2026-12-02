// Saved data: messages, settings, change number. One JSON file in the data folder.
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "state.json");

function emptyState() {
  return { messages: [], nextNumber: 1, version: 1, settings: { dailyLimit: 0.5 } };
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

function countToday() {
  const today = new Date().toISOString().slice(0, 10);
  return state.messages.filter((m) => m.time.slice(0, 10) === today).length;
}

module.exports = { DATA_DIR, getState, getMessages, addMessage, setReading, countToday };
