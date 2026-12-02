// Dispatchr server. Run with: node server.js
// Temp page at /, POST /incoming, GET /state. The reader queue lives here.
const http = require("http");
const store = require("./data");
const meta = require("./meta");
const reader = require("./reader");

meta.loadEnv();

// One reader at a time, in order. Stops when NO_AI=1 or the daily cost limit is reached.
let pumping = false;
async function pump() {
  if (pumping) return;
  pumping = true;
  try {
    for (;;) {
      const msg = store.getMessages().find((m) => m.status === "Waiting to be read");
      if (!msg) break;
      if (process.env.NO_AI === "1") break;
      if (meta.todayCost() >= store.getState().settings.dailyLimit) break;
      await reader.readOne(msg);
    }
  } catch (e) {
    console.log("queue error: " + e.message);
  } finally {
    pumping = false;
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
    pump();
  });
}

function stateJson() {
  const s = store.getState();
  return {
    messages: s.messages,
    questions: [],
    plan: [],
    piles: {},
    settings: s.settings,
    usage: meta.totals(),
    version: s.version,
  };
}

const PAGE = [
  "<!DOCTYPE html>",
  '<html><head><meta charset="utf-8"><title>Dispatchr</title></head><body>',
  "<h1>Dispatchr</h1>",
  '<textarea id="text" rows="4" cols="60"></textarea>',
  '<button id="send">Send</button>',
  "<ul id=\"list\"></ul>",
  '<p id="totals"></p>',
  "<script>",
  'var list = document.getElementById("list");',
  'var totals = document.getElementById("totals");',
  'function render(state) {',
  "  list.textContent = \"\";",
  "  state.messages.forEach(function (m) {",
  "    var li = document.createElement(\"li\");",
  "    var s = \"#\" + m.number + \" (\" + m.channel + \") \" + m.status + \": \";",
  '    if (m.reading) {',
  '      ["kind","name","phone","problem","place","urgency","language","hazard","reply"].forEach(function (f) {',
  "        s += f + \"=\" + (m.reading[f] == null ? \"\" : m.reading[f]) + \"; \";",
  "      });",
  "    }",
  "    s += \"Text: \" + m.text;",
  "    li.textContent = s;",
  "    list.appendChild(li);",
  "  });",
  '  var u = state.usage || { calls: 0, tokensIn: 0, tokensOut: 0, cost: 0 };',
  '  totals.textContent = "Calls made: " + u.calls + ", tokens in: " + u.tokensIn + ", tokens out: " + u.tokensOut + ", total cost: $" + u.cost.toFixed(4);',
  "}",
  "function refresh() {",
  "  fetch(\"/state\").then(function (r) { return r.json(); }).then(render).catch(function () {});",
  "}",
  'document.getElementById("send").addEventListener("click", function () {',
  '  var t = document.getElementById("text").value;',
  '  fetch("/incoming", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t, phone: "", sample: false }) })',
  "    .then(function () { refresh(); });",
  "});",
  "refresh();",
  "setInterval(refresh, 3000);",
  "</script></body></html>",
].join("\n");

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(PAGE);
  } else if (req.method === "POST" && url.pathname === "/incoming") {
    handleIncoming(req, res);
  } else if (req.method === "GET" && url.pathname === "/state") {
    sendJson(res, 200, stateJson());
  } else {
    sendText(res, 404, "Not found.");
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "127.0.0.1", () => {
  console.log("Dispatchr listening on 127.0.0.1:" + PORT);
  pump();
});
