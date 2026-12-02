// Greenhand's panel: running record on the right. Answers come straight
// from the state (the plan); no AI is called for any of this.
// Exposed as window.Greenhand; app.js feeds it each /state.
window.Greenhand = (function () {
  var record = null;
  var bottom = null;
  var started = false;
  var latest = null;
  var prevAnswered = {};
  var prevStatus = {};
  var RANK = { emergency: 0, "same day": 1, routine: 2 };
  var KEY = "dispatchr.ghHidden";
  var hidden = false;
  var pending = 0;
  // Greenhand the character (section F): Resting, Noticed, Working.
  // Working is fed by the server's in-flight record through setWorking.
  var NORMAL_LINE = "Answers about today's messages and jobs only";
  var WORK_LABELS = {
    read: "Reading a new message...",
    link: "Looking for messages that belong together...",
    ask: "Looking that up...",
  };
  var working = false;
  var workingSince = 0;
  var workingTimer = null;
  var workingLabel = NORMAL_LINE;
  var didNotice = false;
  var noticeTimer = null;

  function h(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function hand16() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "gh-hand");
    s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#greenhand");
    s.appendChild(u);
    return s;
  }

  function scrollEnd() {
    record.scrollTop = record.scrollHeight;
  }

  function paintPending() {
    var c = document.getElementById("ghCount");
    if (!c) return;
    c.textContent = String(pending);
    c.hidden = pending <= 0;
  }

  function bump() {
    if (!hidden) return;
    pending += 1;
    paintPending();
  }

  function paint() {
    var c = document.getElementById("ghChar");
    if (c) {
      c.classList.toggle("gh-working", working);
      c.classList.toggle("gh-noticed", !working && didNotice);
    }
    var s = document.getElementById("ghSub");
    if (s) s.textContent = working ? workingLabel : NORMAL_LINE;
  }

  // Working shows only while a call to the model is really in flight, and
  // stays at least about one second so it does not flash (section F).
  function setWorking(calls) {
    calls = Array.isArray(calls) ? calls : [];
    if (calls.length) {
      if (workingTimer) { clearTimeout(workingTimer); workingTimer = null; }
      if (!working) { working = true; workingSince = Date.now(); }
      workingLabel = WORK_LABELS[calls[0].purpose] || "Working...";
      paint();
      return;
    }
    if (!working) return;
    var wait = 1000 - (Date.now() - workingSince);
    if (wait > 0) {
      if (workingTimer) clearTimeout(workingTimer);
      workingTimer = setTimeout(function () {
        workingTimer = null;
        working = false;
        paint();
      }, wait);
      return;
    }
    working = false;
    paint();
  }

  // Noticed: one short wave, once, then Resting (section F).
  function notice() {
    if (working) return;
    if (noticeTimer) clearTimeout(noticeTimer);
    didNotice = true;
    paint();
    noticeTimer = setTimeout(function () {
      noticeTimer = null;
      didNotice = false;
      paint();
    }, 1200);
  }

  function setHidden(v, save) {
    hidden = !!v;
    if (document.body) document.body.classList.toggle("gh-hidden", hidden);
    var header = document.getElementById("ghHeader");
    var body = document.getElementById("ghBody");
    var strip = document.getElementById("ghStrip");
    var hideBtn = document.getElementById("hideGh");
    var showBtn = document.getElementById("showGh");
    if (header) header.hidden = hidden;
    if (body) body.hidden = hidden;
    if (strip) strip.hidden = !hidden;
    if (hideBtn) hideBtn.hidden = hidden;
    if (showBtn) showBtn.hidden = !hidden;
    if (!hidden) {
      pending = 0;
      paintPending();
    }
    if (save === false) return;
    try { localStorage.setItem(KEY, hidden ? "1" : "0"); } catch (e) {}
  }

  function initialHidden() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === "1") return true;
      if (v === "0") return false;
    } catch (e) {}
    try {
      if (window.innerWidth && window.innerWidth < 1100) return true;
    } catch (e) {}
    return false;
  }

  function openJobPanel(number) {
    var msg = null;
    var msgs = (latest && latest.messages) || [];
    for (var i = 0; i < msgs.length; i++) {
      if (msgs[i].number === number) { msg = msgs[i]; break; }
    }
    if (msg && window.JobPanel) {
      window.JobPanel.show(document.getElementById("panelRoot"), msg, latest);
    }
  }

  function greenhand(lines, withButton, openMessage) {
    // Step 4: a new line eases in; existing lines are left alone.
    var entry = h("div", "gh-entry gh-entry-in");
    entry.appendChild(hand16());
    var col = h("div", "gh-line-col");
    (Array.isArray(lines) ? lines : [lines]).forEach(function (t) {
      col.appendChild(h("p", "gh-line", t));
    });
    if (typeof openMessage === "number") {
      var mb = h("button", "btn btn-light btn-small gh-open", "Open the message");
      mb.setAttribute("type", "button");
      mb.addEventListener("click", function () { openJobPanel(openMessage); });
      col.appendChild(mb);
    } else if (withButton) {
      var b = h("button", "btn btn-green btn-small gh-open", "Open the question");
      b.setAttribute("type", "button");
      b.addEventListener("click", function () {
        var q = document.querySelector('.rail-item[data-screen="questions"]');
        if (q) q.click();
      });
      col.appendChild(b);
    }
    entry.appendChild(col);
    record.appendChild(entry);
    bump();
    scrollEnd();
    notice();
  }

  function owner(text) {
    var wrap = h("div", "gh-owner gh-owner-in");
    wrap.appendChild(h("span", "gh-owner-box", text));
    record.appendChild(wrap);
    scrollEnd();
  }

  function cleanName(name) {
    return String(name || "").split("unknown").join("No name given");
  }

  function nameOf(state, n) {
    var msgs = (state && state.messages) || [];
    for (var i = 0; i < msgs.length; i++) {
      if (msgs[i].number === n) {
        var r = msgs[i].reading || {};
        if (r.name && r.name !== "unknown") return r.name;
        return "No name given";
      }
    }
    return "No name given";
  }

  function firstName(name) {
    return name === "No name given" ? name : String(name).split(" ")[0];
  }

  function joinedNames(list) {
    if (list.length <= 2) return list.join(" and ");
    return list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
  }

  function normName(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function sameNameOf(state, nums) {
    if (!nums || nums.length < 2) return null;
    var names = (nums || []).map(function (n) { return nameOf(state, n); });
    var ok = names.every(function (n) { return normName(n) === normName(names[0]); });
    return ok ? names[0] : null;
  }

  function openingLine(state) {
    var messages = (state && state.messages) || [];
    var questions = (state && state.questions) || [];
    var plan = (state && state.plan) || [];
    if (!messages.length) {
      greenhand("No messages yet. I will sort them as they come in.");
      return;
    }
    var open = questions.filter(function (q) { return q.answer == null || q.answer === "not-sure"; });
    if (open.length) {
      var q = open[0];
      var names = joinedNames((q.messages || []).map(function (n) { return nameOf(state, n); }));
      var suffix = q.kind === "same cause" ? "share the same cause" : "are the same job";
      var lead = open.length === 1 ? "1 question needs you." : open.length + " questions need you.";
      var same = sameNameOf(state, q.messages || []);
      var count = (q.messages || []).length;
      var countWord = count === 2 ? "two" : String(count);
      var who = same ? "the " + countWord + " messages from " + same : names;
      greenhand(lead + " The first is whether " + who + " " + suffix + ".", true);
      return;
    }
    var onTrucks = plan.filter(function (j) { return j.pile === "On trucks"; }).length;
    greenhand("Nothing needs your answer. " + onTrucks + " jobs are on trucks.");
  }

  function answerLabel(q) {
    if (q.answer === "yes") return q.kind === "same cause" ? "Yes, same cause" : "Yes, same job";
    if (q.answer === "no") return "No, separate";
    return "Not sure yet";
  }

  function answerLine(state, q) {
    var plan = (state && state.plan) || [];
    var moved = (state && state.whatMoved) || [];
    var parts = [];
    if (q.answer === "yes" && q.kind === "same job") {
      var job = null;
      for (var i = 0; i < plan.length; i++) {
        if ((plan[i].messages || []).indexOf((q.messages || [])[0]) !== -1) { job = plan[i]; break; }
      }
      var joined = job ? cleanName(job.name) : joinedNames((q.messages || []).map(function (n) { return nameOf(state, n); }));
      var same = sameNameOf(state, q.messages || []);
      var count = (q.messages || []).length;
      var countWord = count === 2 ? "two" : String(count);
      var heading = same ? "The " + countWord + " messages from " + same + " are now one job." : joined + " are now one job.";
      parts.push(heading);
    } else if (q.answer === "yes") {
      parts.push("Marked as the same cause.");
    } else if (q.answer === "no") {
      parts.push("Kept as separate jobs.");
    } else {
      parts.push("Left open.");
    }
    moved.forEach(function (s) { parts.push(cleanName(s)); });
    var openLeft = ((state && state.questions) || []).filter(function (x) { return x.answer == null || x.answer === "not-sure"; }).length;
    parts.push(openLeft + " questions left.");
    greenhand(parts.join(" "));
  }

  function onTrucksLines(state) {
    var plan = (state && state.plan) || [];
    var on = plan.filter(function (j) { return j.pile === "On trucks"; })
      .slice()
      .sort(function (a, b) { return (a.truck - b.truck) || (a.stop - b.stop); });
    if (!on.length) return ["No jobs are on trucks yet."];
    return on.map(function (j) {
      var name = cleanName(j.name);
      return "Truck " + j.truck + ", stop " + j.stop + ": " + name;
    });
  }

  function waitingLines(state) {
    var plan = (state && state.plan) || [];
    var waiting = plan.filter(function (j) { return j.pile === "Urgent replies waiting"; })
      .slice()
      .sort(function (a, b) {
        var d = (RANK[a.urgency] - RANK[b.urgency]);
        return d !== 0 ? d : ((a.messages || [])[0] || 0) - ((b.messages || [])[0] || 0);
      });
    if (!waiting.length) return ["No one is waiting."];
    var lines = waiting.slice(0, 8).map(function (j) {
      return cleanName(j.name);
    });
    if (waiting.length > 8) lines.push("and " + (waiting.length - 8) + " more");
    return lines;
  }

  var askRow = null;
  var askInput = null;
  var askBtn = null;
  var noteOff = null;
  var noteOn = null;

  function askAnswer(answer, sources) {
    var entry = h("div", "gh-entry gh-entry-in");
    entry.appendChild(hand16());
    var col = h("div", "gh-line-col");
    col.appendChild(h("p", "gh-line", answer));
    (sources || []).forEach(function (n) {
      var b = h("button", "btn btn-light btn-small gh-open", "Message " + n + ": " + nameOf(latest || {}, n));
      b.setAttribute("type", "button");
      b.addEventListener("click", function () { openJobPanel(n); });
      col.appendChild(b);
    });
    entry.appendChild(col);
    record.appendChild(entry);
    bump();
    scrollEnd();
    notice();
  }

  function sendAsk() {
    if (!askInput || !askBtn || askBtn.disabled) return;
    var q = askInput.value.trim();
    if (!q) return;
    askInput.value = "";
    owner(q);
    askBtn.disabled = true;
    fetch("/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q }),
    })
      .then(function (resp) {
        if (!resp.ok) {
          return resp.text().then(function (t) {
            askAnswer(t || "I could not answer that just now.", []);
          });
        }
        return resp.json().then(function (d) {
          askAnswer(d.answer, d.sources);
        });
      })
      .catch(function () {
        askAnswer("I could not answer that just now.", []);
      })
      .then(function () {
        askBtn.disabled = false;
      });
  }

  function applyAi(on) {
    if (!askRow) return;
    askRow.hidden = !on;
    if (noteOff) noteOff.hidden = on;
    if (noteOn) noteOn.hidden = !on;
  }

  function build() {
    var body = document.getElementById("ghBody");
    record = h("div", "gh-record");
    bottom = h("div", "gh-bottom");
    var chips = h("div", "gh-chips");
    var c1 = h("button", "gh-chip", "Who is on the trucks?");
    c1.setAttribute("type", "button");
    c1.addEventListener("click", function () {
      owner("Who is on the trucks?");
      greenhand(onTrucksLines(latest || {}));
    });
    var c2 = h("button", "gh-chip", "Who is still waiting?");
    c2.setAttribute("type", "button");
    c2.addEventListener("click", function () {
      owner("Who is still waiting?");
      greenhand(waitingLines(latest || {}));
    });
    chips.appendChild(c1);
    chips.appendChild(c2);
    bottom.appendChild(chips);
    askRow = h("div", "gh-ask");
    askInput = h("input", "gh-ask-input");
    askInput.setAttribute("type", "text");
    askInput.setAttribute("placeholder", "Ask about today's jobs");
    askInput.setAttribute("aria-label", "Ask about today's jobs");
    askInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") sendAsk();
    });
    askBtn = h("button", "btn btn-dark btn-small", "Ask");
    askBtn.setAttribute("type", "button");
    askBtn.addEventListener("click", sendAsk);
    askRow.appendChild(askInput);
    askRow.appendChild(askBtn);
    bottom.appendChild(askRow);
    noteOn = h("p", "gh-note", "Typed questions are answered by the AI model from today's messages and plan. The two buttons above answer straight from the plan.");
    noteOff = h("p", "gh-note", "Answers come straight from today's plan.");
    bottom.appendChild(noteOn);
    bottom.appendChild(noteOff);
    applyAi(false);
    body.appendChild(record);
    body.appendChild(bottom);
  }

  function snapshot(state) {
    prevAnswered = {};
    prevStatus = {};
    (state.questions || []).forEach(function (q) { prevAnswered[q.id] = q.answer; });
    (state.messages || []).forEach(function (m) { prevStatus[m.number] = m.status; });
    latest = state;
  }

  function update(state) {
    if (!record) build();
    if (!state) return;
    applyAi(state.aiEnabled === true);
    if (!started) {
      started = true;
      openingLine(state);
      snapshot(state);
      return;
    }
    var questions = state.questions || [];
    var messages = state.messages || [];
    // New answers: owner's box, then Greenhand's line.
    questions.forEach(function (q) {
      var before = prevAnswered[q.id];
      if (before !== q.answer && q.answer != null) {
        owner(answerLabel(q));
        answerLine(state, q);
      }
    });
    // Newly read messages: one line each (arrivals and newly read).
    messages.forEach(function (m) {
      var before = prevStatus[m.number];
      var nowRead = m.status === "Read";
      var wasRead = before === "Read";
      if (!wasRead && nowRead && m.reading) {
        greenhand("New message from " + firstName(nameOf(state, m.number)) + ": " + (m.reading.problem || "") + ".", false, m.number);
      }
    });
    snapshot(state);
  }

  // Build the shell now; the opening line waits for the first state.
  if (document.getElementById("ghBody")) build();
  var hideBtn = document.getElementById("hideGh");
  if (hideBtn && !hideBtn.__ghWired) {
    hideBtn.__ghWired = true;
    hideBtn.addEventListener("click", function () { setHidden(true); });
  }
  var showBtn = document.getElementById("showGh");
  if (showBtn && !showBtn.__ghWired) {
    showBtn.__ghWired = true;
    showBtn.addEventListener("click", function () { setHidden(false); });
  }
  setHidden(initialHidden(), false);
  return {
    update: update,
    setWorking: setWorking,
    setHidden: setHidden,
    isHidden: function () { return hidden; },
    getPending: function () { return pending; },
  };
})();
