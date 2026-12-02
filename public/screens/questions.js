// Questions screen: one open question at a time. Asking shows the tickets
// side by side, who to ask, the question, what a yes will do, and three
// answer buttons. After a yes or a no it shows what happened. No open
// questions shows the empty state. Module holds the viewed question
// across the 3 second redraw.
window.QuestionsScreen = (function () {
  var currentId = null;
  var answeredView = null; // { id, answer } after a yes or a no
  var justYes = false; // true only for the render right after a yes
  var savedWork = null;
  var savedState = null;
  var savedOpen = null;

  const URGENCY = { emergency: "var(--emergency)", "same day": "var(--sameday)", routine: "var(--routine)" };
  const DOT = { emergency: "dot dot-emergency", "same day": "dot dot-sameday", routine: "dot dot-routine" };
  const LABEL = { emergency: "Emergency", "same day": "Same day", routine: "Routine" };
  const RANK = { emergency: 0, "same day": 1, routine: 2 };

  function h(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function byNumber(state) {
    var map = {};
    (state.messages || []).forEach(function (m) { map[m.number] = m; });
    return map;
  }

  function readingOf(state, n) {
    var m = byNumber(state)[n];
    return m ? m.reading : null;
  }

  function nameOf(state, n) {
    var r = readingOf(state, n);
    return r && r.name && r.name !== "unknown" ? r.name : "No name given";
  }

  function phoneOf(state, n) {
    var m = byNumber(state)[n];
    var r = m ? m.reading : null;
    if (r && r.phone && r.phone !== "unknown") return r.phone;
    if (m && m.phone) return m.phone;
    return "";
  }

  function firstName(name) {
    return name === "No name given" ? name : String(name).split(" ")[0];
  }

  function cleanName(s) {
    return String(s || "").split("unknown").join("No name given");
  }

  function normName(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function sameNameOf(state, nums) {
    if (!nums || nums.length < 2) return null;
    var names = nums.map(function (n) { return nameOf(state, n); });
    var ok = names.every(function (n) { return normName(n) === normName(names[0]); });
    return ok ? names[0] : null;
  }

  function handMark() {
    var s = h("span", "q-hand");
    s.innerHTML = '<svg class="hand-22" aria-hidden="true"><use href="#greenhand"></use></svg>';
    return s;
  }

  function countLine(work, state, q) {
    var all = state.questions || [];
    var n = all.indexOf(q) + 1;
    work.appendChild(h("p", "q-count", "Question " + n + " of " + all.length));
  }

  function ticketFor(state, q, n, i) {
    var r = readingOf(state, n) || {};
    var t = h("div", "ticket q-ticket");
    t.style.borderLeftColor = URGENCY[r.urgency] || "var(--rule)";
    t.appendChild(h("div", "ticket-name", nameOf(state, n)));
    t.appendChild(h("div", "ticket-job", r.problem || ""));
    t.appendChild(h("div", "ticket-place", r.place && r.place !== "unknown" ? r.place : "No address given"));
    var quote = (q.quotes || [])[i] || "";
    if (quote) t.appendChild(h("p", "jp-quote", "“" + quote + "”"));
    return t;
  }

  function pill(text) {
    return h("span", "q-pill", text);
  }

  function ticketsBlock(work, state, q) {
    var nums = q.messages || [];
    var label = q.kind === "same cause" ? "Same cause?" : "Same job?";
    var wrap = h("div", "q-tickets-wrap");
    var row = h("div", "q-tickets");
    nums.forEach(function (n, i) {
      row.appendChild(ticketFor(state, q, n, i));
      if (nums.length === 2 && i === 0) {
        var link = h("div", "q-link");
        link.appendChild(pill(label));
        row.appendChild(link);
      }
    });
    if (nums.length >= 3) {
      var bracket = h("div", "q-bracket");
      bracket.appendChild(pill(label));
      wrap.appendChild(bracket);
    }
    wrap.appendChild(row);
    work.appendChild(wrap);
  }

  // What a yes will do: merge the jobs of this question's messages, deal
  // every job again in urgency then arrival order, and compare with the
  // plan now. Says which other job would get the freed spot, or that
  // nothing else moves.
  function yesLine(state, q) {
    var plan = state.plan || [];
    var settings = state.settings || {};
    var trucks = Number.isInteger(settings.trucks) && settings.trucks >= 1 ? settings.trucks : 2;
    var stops = Number.isInteger(settings.stopsPerTruck) && settings.stopsPerTruck >= 1 ? settings.stopsPerTruck : 3;
    if (!plan.length) return "If yes: they become one stop.";
    var nums = q.messages || [];
    var parts = plan.filter(function (j) { return (j.messages || []).some(function (n) { return nums.indexOf(n) !== -1; }); });
    var others = plan.filter(function (j) { return parts.indexOf(j) === -1; });
    var mergedUrgency = parts.length ? parts.slice().sort(function (a, b) { return RANK[a.urgency] - RANK[b.urgency]; })[0].urgency : "same day";
    var mergedMsgs = [];
    parts.forEach(function (j) { mergedMsgs = mergedMsgs.concat(j.messages || []); });
    var jobs = others.map(function (j) {
      return { name: j.name, urgency: j.urgency, first: Math.min.apply(null, j.messages), pile: j.pile, truck: j.truck, stop: j.stop, job: j };
    });
    jobs.push({ name: "", urgency: mergedUrgency, first: mergedMsgs.length ? Math.min.apply(null, mergedMsgs) : 9999, merged: true });
    jobs.sort(function (a, b) {
      var d = RANK[a.urgency] - RANK[b.urgency];
      return d !== 0 ? d : a.first - b.first;
    });
    var capacity = trucks * stops;
    var moved = [];
    jobs.forEach(function (job, i) {
      if (i < capacity) {
        job.pile = "On trucks";
        job.truck = (i % trucks) + 1;
        job.stop = Math.floor(i / trucks) + 1;
      } else {
        job.pile = job.urgency === "routine" ? "Not today" : "Urgent replies waiting";
        job.truck = null;
        job.stop = null;
      }
      if (!job.merged && job.job && (job.pile !== job.job.pile || job.truck !== job.job.truck || job.stop !== job.job.stop)) {
        moved.push(job);
      }
    });
    var names = (q.messages || []).map(function (n) { return firstName(nameOf(state, n)); });
    var sameName = names.length > 1 && names.every(function (n) { return n === names[0]; });
    if (!moved.length) return "If yes: they become one stop.";
    var who = sameName ? "they" : names.join(" and ");
    var gainer = moved.filter(function (job) { return job.pile === "On trucks" && job.job.pile !== "On trucks"; })[0] || moved[0];
    var gName = firstName(cleanName(gainer.name));
    if (gName === "No name given") gName = "a waiting job";
    if (gainer.pile === "On trucks" && gainer.job.pile !== "On trucks") {
      return "If yes: " + who + " become one stop, and " + gName + " gets the open spot on Truck " + gainer.truck + ".";
    }
    if (gainer.pile === "On trucks") {
      return "If yes: " + who + " become one stop, and " + gName + " moves to Truck " + gainer.truck + ", stop " + gainer.stop + ".";
    }
    return "If yes: " + who + " become one stop.";
  }

  function askBlock(work, state, q) {
    var wrap = h("div", "q-ask");
    wrap.appendChild(handMark());
    var col = h("div", "q-ask-col");
    var name = nameOf(state, q.ask);
    var phone = phoneOf(state, q.ask);
    col.appendChild(h("p", "q-askline", phone ? "Ask " + name + ", " + phone + ":" : "Ask " + name + " (no phone number given):"));
    col.appendChild(h("p", "q-question", "“" + (q.question || "") + "”"));
    col.appendChild(h("p", "q-yesline", yesLine(state, q)));
    wrap.appendChild(col);
    work.appendChild(wrap);
  }

  function fetchState() {
    return fetch("/state").then(function (resp) { return resp.json(); });
  }

  function postAnswer(id, answer, done) {
    return fetch("/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, answer: answer }),
    }).then(function (resp) { return resp.json(); }).then(function () { return fetchState(); }).then(function (fresh) {
      done(fresh);
    }).catch(function () {});
  }

  function rerender(fresh) {
    if (savedWork) {
      savedState = fresh || savedState;
      savedWork.innerHTML = "";
      render(savedWork, savedState, savedOpen);
    }
  }

  function isOpen(q) { return q && (q.answer == null || q.answer === "not-sure"); }

  function nextOpenId(state, afterIdx) {
    var all = state.questions || [];
    for (var i = afterIdx + 1; i < all.length; i++) {
      if (isOpen(all[i])) return all[i].id;
    }
    for (var j = 0; j < all.length; j++) {
      if (isOpen(all[j])) return all[j].id;
    }
    return null;
  }

  function goNext() {
    var all = (savedState && savedState.questions) || [];
    var idx = -1;
    for (var i = 0; i < all.length; i++) if (all[i].id === currentId) idx = i;
    answeredView = null;
    currentId = nextOpenId(savedState || {}, idx);
    rerender();
  }

  function seeTrucks() {
    var btn = document.querySelector('.rail-item[data-screen="trucks"]');
    if (btn) btn.click();
  }

  function doUndo() {
    fetch("/undo", { method: "POST" }).then(function (resp) { return resp.json(); }).then(function (result) {
      var undone = result && result.undone;
      answeredView = null;
      if (undone && undone.id) currentId = undone.id;
      return fetchState();
    }).then(function (fresh) { rerender(fresh); }).catch(function () {});
  }

  function btn(label, cls, fn) {
    var b = h("button", "btn " + cls, label);
    b.addEventListener("click", fn);
    return b;
  }

  function joinedJob(state, q) {
    var plan = state.plan || [];
    for (var i = 0; i < plan.length; i++) {
      if ((plan[i].messages || []).indexOf((q.messages || [])[0]) !== -1) return plan[i];
    }
    return null;
  }

  function renderAsking(work, state, q, openIdx, openCount) {
    countLine(work, state, q);
    ticketsBlock(work, state, q);
    askBlock(work, state, q);
    var row = h("div", "q-buttons");
    var yesLabel = q.kind === "same cause" ? "Yes, same cause" : "Yes, same job";
    var yesBtn = btn(yesLabel, "btn-green", function () { answer("yes", yesBtn); });
    row.appendChild(yesBtn);
    row.appendChild(btn("No, separate", "btn-outline", function () { answer("no", this); }));
    row.appendChild(btn("Not sure yet", "btn-light", function () { answer("not-sure", this); }));
    work.appendChild(row);
    var nav = h("div", "q-nav");
    if (openIdx > 0) nav.appendChild(btn("Back", "btn-light btn-small", function () {
      var open = (savedState.questions || []).filter(function (x) { return isOpen(x); });
      currentId = open[openIdx - 1].id;
      rerender();
    }));
    if (openIdx < openCount - 1) nav.appendChild(btn("Next question", "btn-light btn-small", function () {
      var open = (savedState.questions || []).filter(function (x) { return isOpen(x); });
      currentId = open[openIdx + 1].id;
      rerender();
    }));
    work.appendChild(nav);
    function answer(a, clicked) {
      var all = row.querySelectorAll("button");
      for (var i = 0; i < all.length; i++) all[i].disabled = true;
      currentId = q.id;
      postAnswer(q.id, a, function (fresh) {
        if (a === "yes" || a === "no") {
          answeredView = { id: q.id, answer: a };
          justYes = a === "yes";
        } else {
          answeredView = null;
          var allFresh = (fresh && fresh.questions) || [];
          var idx = -1;
          for (var k = 0; k < allFresh.length; k++) if (allFresh[k].id === q.id) idx = k;
          currentId = nextOpenId(fresh || {}, idx);
        }
        rerender(fresh);
      });
    }
  }

  function renderAfterYes(work, state, q) {
    countLine(work, state, q);
    var job = joinedJob(state, q);
    var joinedName = job ? cleanName(job.name) : (q.messages || []).map(function (n) { return nameOf(state, n); }).join(" and ");
    var same = sameNameOf(state, q.messages || []);
    var count = (q.messages || []).length;
    var countWord = count === 2 ? "two" : String(count);
    var heading = same ? "The " + countWord + " messages from " + same + " are now one job" : joinedName + " are now one job";
    work.appendChild(h("h2", "q-after-title", heading));
    // Step 5: the joined ticket eases in only on the render right after
    // the yes; later refresh redraws of this view stay still.
    var t = h("div", "ticket q-joined" + (justYes ? " joined-in" : ""));
    if (job) {
      t.style.borderLeftColor = URGENCY[job.urgency] || "var(--rule)";
      t.appendChild(h("div", "ticket-name", joinedName));
      t.appendChild(h("div", "ticket-job", job.problem || ""));
      t.appendChild(h("div", "ticket-place", job.pile === "On trucks" ? "Truck " + job.truck + ", stop " + job.stop : job.pile));
      var row = h("div", "ticket-urgency");
      if (DOT[job.urgency]) row.appendChild(h("span", DOT[job.urgency]));
      row.appendChild(h("span", "", LABEL[job.urgency] || job.urgency));
      t.appendChild(row);
      var tags = h("div", "ticket-tags");
      tags.appendChild(h("span", "tag-pill", job.tag || (job.messages.length + " messages")));
      t.appendChild(tags);
    }
    work.appendChild(t);
    var moved = state.whatMoved || [];
    var wrap = h("div", "q-ask");
    wrap.appendChild(handMark());
    var col = h("div", "q-ask-col");
    if (!moved.length) {
      col.appendChild(h("p", "q-askline", "Nothing else moved."));
    } else {
      var line = h("p", "q-askline");
      var b = h("span", "q-bold", "That freed a truck stop.");
      line.appendChild(b);
      line.appendChild(document.createTextNode(" Here is what moved:"));
      col.appendChild(line);
      var ul = h("ul", "q-moved");
      moved.forEach(function (s, i) {
        var li = h("li", justYes ? "moved-in" : "", cleanName(s));
        if (justYes) li.style.animationDelay = (120 + i * 70) + "ms";
        ul.appendChild(li);
      });
      col.appendChild(ul);
    }
    wrap.appendChild(col);
    work.appendChild(wrap);
    var row2 = h("div", "q-buttons");
    row2.appendChild(btn("Next question", "btn-dark", goNext));
    row2.appendChild(btn("See the trucks", "btn-light", seeTrucks));
    row2.appendChild(btn("Undo", "btn-light", doUndo));
    work.appendChild(row2);
    justYes = false;
  }

  function renderAfterNo(work, state, q) {
    countLine(work, state, q);
    work.appendChild(h("h2", "q-after-title", "Kept as separate jobs"));
    var row = h("div", "q-buttons");
    row.appendChild(btn("Next question", "btn-dark", goNext));
    row.appendChild(btn("Undo", "btn-light", doUndo));
    work.appendChild(row);
  }

  function renderEmpty(work) {
    var wrap = h("div", "q-ask");
    wrap.appendChild(handMark());
    wrap.appendChild(h("p", "q-askline", "No questions right now."));
    work.appendChild(wrap);
    var row = h("div", "q-buttons");
    row.appendChild(btn("See the trucks", "btn-light", seeTrucks));
    work.appendChild(row);
  }

  function render(work, state, openJob) {
    savedWork = work;
    savedState = state;
    savedOpen = openJob;
    var questions = (state && state.questions) || [];
    if (answeredView) {
      var av = null;
      for (var i = 0; i < questions.length; i++) if (questions[i].id === answeredView.id) av = questions[i];
      if (!av || av.answer !== answeredView.answer) answeredView = null;
      else if (answeredView.answer === "yes") { renderAfterYes(work, state, av); return; }
      else { renderAfterNo(work, state, av); return; }
    }
    var open = questions.filter(function (x) { return isOpen(x); });
    if (!open.length) { renderEmpty(work); return; }
    var cur = null;
    var openIdx = 0;
    for (var o = 0; o < open.length; o++) {
      if (open[o].id === currentId) { cur = open[o]; openIdx = o; break; }
    }
    if (!cur) { cur = open[0]; openIdx = 0; currentId = cur.id; }
    renderAsking(work, state, cur, openIdx, open.length);
  }

  return { render: render };
})();
