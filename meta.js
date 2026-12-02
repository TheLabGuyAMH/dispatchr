// Calls to Meta and the usage log (usage.jsonl in the data folder).
const fs = require("fs");
const path = require("path");

// The server loads .env itself and never prints the key.
function loadEnv() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
    for (const line of raw.split("\n")) {
      const i = line.indexOf("=");
      if (i > 0) {
        const key = line.slice(0, i).trim();
        if (!process.env[key]) process.env[key] = line.slice(i + 1).trim();
      }
    }
  } catch (e) {
    // No .env file: leave the environment as it is.
  }
}

const API_URL = "https://api.meta.ai/v1/chat/completions";
const MODEL = "muse-ember-1.0";

// Calls to Meta that are in flight right now (section F), each with its
// purpose. The page asks GET /working once a second to see this record,
// so it learns about a call starting or ending within about one second.
const inflightCalls = [];

function beginCall(purpose) {
  if (process.env.NO_AI === "1") return null;
  const entry = { purpose };
  inflightCalls.push(entry);
  return entry;
}

function endCall(entry) {
  const i = inflightCalls.indexOf(entry);
  if (i !== -1) inflightCalls.splice(i, 1);
}

function inflight() {
  if (process.env.NO_AI === "1") return [];
  return inflightCalls.map((c) => ({ purpose: c.purpose }));
}
const PRICE_IN_PER_MILLION = 0.10;
const PRICE_OUT_PER_MILLION = 0.50;

function costOf(tokensIn, tokensOut) {
  return (tokensIn * PRICE_IN_PER_MILLION + tokensOut * PRICE_OUT_PER_MILLION) / 1000000;
}

function usageFile() {
  const dir = process.env.DATA_DIR || path.join(__dirname, "data");
  return path.join(dir, "usage.jsonl");
}

function readLog() {
  try {
    return fs
      .readFileSync(usageFile(), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch (e) {
    return [];
  }
}

// One line per call: time, purpose, message numbers, tokens in/out, cost, worked or not.
function logCall(entry) {
  const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
  fs.mkdirSync(path.dirname(usageFile()), { recursive: true });
  fs.appendFileSync(usageFile(), line + "\n");
}

// Totals from the log, for the page. Sums every call.
function totals() {
  const rows = readLog();
  const t = { calls: rows.length, tokensIn: 0, tokensOut: 0, cost: 0 };
  for (const r of rows) {
    t.tokensIn += r.tokensIn || 0;
    t.tokensOut += r.tokensOut || 0;
    t.cost += r.cost || 0;
  }
  return t;
}

// Sum of today's logged cost.
function todayCost() {
  const today = new Date().toISOString().slice(0, 10);
  let sum = 0;
  for (const r of readLog()) {
    if (r.time && r.time.slice(0, 10) === today) sum += r.cost || 0;
  }
  return sum;
}

// Hides the key from any text before it is printed or logged, in case the
// service echoes it back in an error. The diagnostic itself is kept.
function mask(text) {
  const key = process.env.EMBER_API_KEY;
  if (!key || !text) return text;
  return String(text).split(key).join("[key hidden]");
}

// One call to Meta. Never throws: returns { ok, content, error, tokensIn, tokensOut }.
async function callModel(purpose, numbers, messages, schema) {
  if (process.env.NO_AI === "1") return { ok: false, error: "AI is off (NO_AI=1)." };
  const entry = { purpose, numbers, tokensIn: 0, tokensOut: 0, cost: 0, ok: false };
  const live = beginCall(purpose);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.EMBER_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        reasoning_effort: "low",
        max_completion_tokens: 3000,
        response_format: { type: "json_schema", json_schema: { name: "reading", strict: true, schema } },
        messages,
      }),
      signal: controller.signal,
    });
    const body = await res.text();
    if (!res.ok) {
      entry.error = mask(body);
      console.log(purpose, "error: " + mask(body));
      logCall(entry);
      return { ok: false, error: entry.error };
    }
    const parsed = JSON.parse(body);
    const usage = parsed.usage || {};
    entry.tokensIn = usage.prompt_tokens || 0;
    entry.tokensOut = usage.completion_tokens || 0;
    entry.cost = costOf(entry.tokensIn, entry.tokensOut);
    entry.ok = true;
    console.log(purpose, "ok");
    logCall(entry);
    return { ok: true, content: parsed.choices[0].message.content, tokensIn: entry.tokensIn, tokensOut: entry.tokensOut };
  } catch (e) {
    entry.error = mask(e.message);
    console.log(purpose, "error: " + mask(e.message));
    logCall(entry);
    return { ok: false, error: entry.error };
  } finally {
    clearTimeout(timer);
    endCall(live);
  }
}

module.exports = { loadEnv, callModel, todayCost, totals, readLog, beginCall, endCall, inflight };
