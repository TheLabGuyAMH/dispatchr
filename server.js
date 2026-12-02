// Dispatchr server. Run with: node server.js
// The app at /, POST /incoming, GET /state. The reader queue lives here.
const http = require("http");
const fs = require("fs");
const path = require("path");
const store = require("./data");
const meta = require("./meta");
const reader = require("./reader");
const hazard = require("./hazard");
const linker = require("./linker");
const plan = require("./plan");
const usage = require("./usage");
const ask = require("./ask");

meta.loadEnv();

// Plan cache (section F). whatMoved and the New marks in newKeys describe the
// latest answer; they are set in the answer and undo handlers below.
let whatMoved = [];
let newKeys = new Set();
let cachedPlan = null;
let cachedVersion = null;

function currentPlan() {
  const s = store.getState();
  if (cachedPlan && cachedVersion === s.version) return cachedPlan;
  const built = plan.buildPlan(s.messages, s.questions, s.settings);
  for (const job of built.jobs) {
    job.isNew = job.pile === "On trucks" && newKeys.has(job.messages.join(","));
  }
  for (const n of Object.keys(built.byNumber)) {
    const entry = built.byNumber[n];
    if (entry.jobIndex !== null && entry.jobIndex !== undefined && built.jobs[entry.jobIndex]) {
      entry.isNew = built.jobs[entry.jobIndex].isNew;
    }
  }
  cachedPlan = built;
  cachedVersion = s.version;
  return built;
}

function refreshPlan() {
  cachedVersion = null;
  return currentPlan();
}

// The plan is worked out again whenever a message is read (pump, below),
// a question is answered or undone, or a setting changes.
function recomputeMoved(before, after) {
  const cmp = plan.comparePlans(before, after);
  whatMoved = cmp.moved;
  newKeys = cmp.newKeys;
  cachedVersion = null;
  currentPlan();
}

// One reader at a time, in order. Stops when NO_AI=1 or the daily cost limit is reached.
// The linker is scheduled only when this run actually read something, so a
// start with fully read saved data makes no paid linker call.
let pumping = false;
async function pump() {
  if (pumping) return;
  pumping = true;
  let readAny = false;
  try {
    for (;;) {
      const msg = store.getMessages().find((m) => m.status === "Waiting to be read");
      if (!msg) break;
      if (process.env.NO_AI === "1") break;
      if (meta.todayCost() >= store.getState().settings.dailyLimit) break;
      await reader.readOne(msg);
      if (msg.status !== "Waiting to be read") readAny = true;
      refreshPlan();
    }
  } catch (e) {
    console.log("queue error: " + e.message);
  } finally {
    pumping = false;
    if (readAny && process.env.NO_AI !== "1") linker.schedule();
  }
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(body);
}

function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain" });
  res.end(text);
}

function handleIncoming(req, res) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 100000) req.destroy();
  });
  req.on("end", () => {
    let data;
    try {
      data = JSON.parse(body || "{}");
    } catch (e) {
      sendText(res, 400, "Message must be sent as JSON.");
      return;
    }
    const text = typeof data.text === "string" ? data.text : "";
    if (!text.trim()) {
      sendText(res, 400, "The message text is empty.");
      return;
    }
    if (text.length > 2000) {
      sendText(res, 400, "The message is longer than 2,000 characters.");
      return;
    }
    if (store.countToday() > 300) {
      sendText(res, 400, "More than 300 messages have already arrived today.");
      return;
    }
    const msg = store.addMessage({
      text,
      phone: typeof data.phone === "string" ? data.phone : "",
      sample: data.sample === true,
    });
    sendJson(res, 200, { number: msg.number });
    if (linker.cancel) linker.cancel();
    pump();
  });
}

function stateJson() {
  const s = store.getState();
  const built = currentPlan();
  return {
    messages: s.messages,
    questions: s.questions,
    plan: built.jobs,
    piles: built.piles,
    setAside: built.setAside,
    endsUp: built.byNumber,
    whatMoved,
    settings: s.settings,
    usage: meta.totals(),
    aiEnabled: ask.aiAvailable(),
    version: s.version,
  };
}

function handleSettings(req, res) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 100000) req.destroy();
  });
  req.on("end", () => {
    let data;
    try {
      data = JSON.parse(body || "{}");
    } catch (e) {
      sendText(res, 400, "Settings must be sent as JSON.");
      return;
    }
    const saved = store.setSettings(data);
    if (!saved) {
      sendText(res, 400, "Settings are not valid.");
      return;
    }
    refreshPlan();
    sendJson(res, 200, saved);
  });
}

// POST /answer: { id, answer } with answer "yes", "no" or "not-sure".
function handleAnswer(req, res) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 100000) req.destroy();
  });
  req.on("end", () => {
    let data;
    try {
      data = JSON.parse(body || "{}");
    } catch (e) {
      sendText(res, 400, "Answer must be sent as JSON.");
      return;
    }
    let a = String(data.answer || "").trim().toLowerCase();
    if (a === "yes") a = "yes";
    else if (a === "no") a = "no";
    else if (a === "not-sure" || a === "not sure" || a === "not sure yet" || a === "notsure") a = "not-sure";
    else {
      sendText(res, 400, "Answer must be yes, no or not-sure.");
      return;
    }
    const before = plan.buildPlan(store.getMessages(), store.getQuestions(), store.getState().settings);
    const saved = store.recordAnswer(String(data.id || ""), a);
    if (!saved) {
      sendText(res, 404, "Question not found.");
      return;
    }
    const after = plan.buildPlan(store.getMessages(), store.getQuestions(), store.getState().settings);
    recomputeMoved(before, after);
    sendJson(res, 200, { ok: true, question: saved });
  });
}

// POST /ask: one typed question to Greenhand. Browser never calls Meta.
function handleAsk(req, res) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 100000) req.destroy();
  });
  req.on("end", async () => {
    let data;
    try {
      data = JSON.parse(body || "{}");
    } catch (e) {
      sendText(res, 400, "Question must be sent as JSON.");
      return;
    }
    const question = (typeof data.question === "string" ? data.question : "").trim();
    if (!question) {
      sendText(res, 400, "The question is empty.");
      return;
    }
    if (question.length > 300) {
      sendText(res, 400, "The question is longer than 300 characters.");
      return;
    }
    if (!ask.aiAvailable()) {
      sendText(res, 503, "Typed questions are off.");
      return;
    }
    const r = await ask.askOne(question);
    if (r.refused) {
      sendText(res, 429, r.answer);
      return;
    }
    sendJson(res, 200, { answer: r.answer, sources: r.sources });
  });
}

function handleUsage(res) {
  const page = usage.pageHtml(meta.totals(), meta.todayCost(), store.getState().settings.dailyLimit, meta.readLog());
  res.writeHead(200, { "Content-Type": "text/html" });
  res.end(page);
}

function sendFile(res, file, type) {
  fs.readFile(file, (e, data) => {
    if (e) {
      sendText(res, 404, "Not found.");
      return;
    }
    res.writeHead(200, { "Content-Type": type });
    res.end(data);
  });
}

const PUBLIC = path.join(__dirname, "public");

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const screen = url.pathname.match(/^\/screens\/(home|questions|trucks|messages|job-panel|settings)\.js$/);
  if (req.method === "GET" && url.pathname === "/") {
    sendFile(res, path.join(PUBLIC, "index.html"), "text/html");
  } else if (req.method === "GET" && url.pathname === "/inquiry") {
    sendFile(res, path.join(PUBLIC, "inquiry.html"), "text/html");
  } else if (req.method === "GET" && url.pathname === "/usage") {
    handleUsage(res);
  } else if (req.method === "GET" && url.pathname === "/greenhand.svg") {
    sendFile(res, path.join(PUBLIC, "greenhand.svg"), "image/svg+xml");
  } else if (req.method === "GET" && url.pathname === "/dispatchr.svg") {
    sendFile(res, path.join(PUBLIC, "dispatchr.svg"), "image/svg+xml");
  } else if (req.method === "GET" && url.pathname === "/inquiry.js") {
    sendFile(res, path.join(PUBLIC, "inquiry.js"), "text/javascript");
  } else if (req.method === "GET" && url.pathname === "/style.css") {
    sendFile(res, path.join(PUBLIC, "style.css"), "text/css");
  } else if (req.method === "GET" && url.pathname === "/app.js") {
    sendFile(res, path.join(PUBLIC, "app.js"), "text/javascript");
  } else if (req.method === "GET" && url.pathname === "/greenhand.js") {
    sendFile(res, path.join(PUBLIC, "greenhand.js"), "text/javascript");
  } else if (req.method === "GET" && screen) {
    sendFile(res, path.join(PUBLIC, "screens", screen[1] + ".js"), "text/javascript");
  } else if (req.method === "GET" && url.pathname === "/sample/messages.json") {
    sendFile(res, path.join(__dirname, "sample", "messages.json"), "application/json");
  } else if (req.method === "POST" && url.pathname === "/ask") {
    handleAsk(req, res);
  } else if (req.method === "POST" && url.pathname === "/incoming") {
    handleIncoming(req, res);
  } else if (req.method === "GET" && url.pathname === "/working") {
    sendJson(res, 200, { calls: meta.inflight() });
  } else if (req.method === "GET" && url.pathname === "/state") {
    sendJson(res, 200, stateJson());
  } else if (req.method === "POST" && url.pathname === "/settings") {
    handleSettings(req, res);
  } else if (req.method === "POST" && url.pathname === "/answer") {
    handleAnswer(req, res);
  } else if (req.method === "POST" && url.pathname === "/undo") {
    const before = plan.buildPlan(store.getMessages(), store.getQuestions(), store.getState().settings);
    const last = store.undoAnswer();
    if (last) {
      const after = plan.buildPlan(store.getMessages(), store.getQuestions(), store.getState().settings);
      recomputeMoved(before, after);
    } else {
      refreshPlan();
    }
    sendJson(res, 200, { ok: true, undone: last });
  } else if (req.method === "POST" && url.pathname === "/link") {
    linker.runLinker().then((r) => {
      refreshPlan();
      sendJson(res, 200, { ok: true, questions: store.getQuestions().length, result: r });
    }).catch(() => {
      sendText(res, 500, "Linker failed.");
    });
  } else if (req.method === "POST" && url.pathname === "/clear") {
    store.clearAll();
    whatMoved = [];
    newKeys = new Set();
    refreshPlan();
    sendJson(res, 200, { ok: true });
  } else {
    sendText(res, 404, "Not found.");
  }
});

// Messages read before the hazard check existed get it once here, by code only. No call to Meta.
function recheckStored() {
  for (const msg of store.getMessages()) {
    if (msg.status !== "Read" || !msg.reading) continue;
    const before = JSON.stringify(msg.reading);
    hazard.applyHazard(msg.reading, msg.text);
    if (JSON.stringify(msg.reading) !== before) store.setReading(msg.number, msg.reading, "Read");
  }
}

const PORT = process.env.PORT || 3000;
recheckStored();
server.listen(PORT, "127.0.0.1", () => {
  console.log("Dispatchr listening on 127.0.0.1:" + PORT);
  pump();
});
