// Job panel: opens over the right side. Shows Ends up and the reply with
// the closing line for where the job ended up.
window.JobPanel = (function () {
  var closeTimer = null;
  function reduced() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  var CLOSING = {
    "On trucks": {
      English: "You are on today's schedule.",
      Spanish: "Usted está en la agenda de hoy.",
    },
    "Urgent replies waiting": {
      English: "Every truck is booked right now. We will call you as soon as one opens up.",
      Spanish: "Todos los camiones están ocupados en este momento. Le llamaremos en cuanto haya uno disponible.",
    },
    "Not today": {
      English: "We cannot get to this today. We will call you to set a day.",
      Spanish: "No podemos atenderlo hoy. Le llamaremos para fijar un día.",
    },
  };

  function isSpanish(language) {
    return (language || "").trim().toLowerCase().includes("spanish");
  }

  function isHazard(r) {
    return Boolean(r && (r.tag || r.hazard === "gas" || r.hazard === "carbon monoxide"));
  }

  function fullReply(r, pile) {
    if (!r) return "";
    var draft = r.reply || "";
    if (isHazard(r)) return draft;
    var pair = CLOSING[pile];
    if (!pair) return draft;
    var line = pair[isSpanish(r.language) ? "Spanish" : "English"];
    if (!line) return draft;
    if (!draft) return line;
    return draft + " " + line;
  }

  function findEnd(msg, state) {
    if (!state) return null;
    if (state.endsUp && state.endsUp[msg.number]) return state.endsUp[msg.number];
    var plan = state.plan || [];
    for (var i = 0; i < plan.length; i++) {
      if ((plan[i].messages || []).indexOf(msg.number) !== -1) {
        return {
          pile: plan[i].pile, truck: plan[i].truck, stop: plan[i].stop,
          isNew: plan[i].isNew, fullReply: null,
        };
      }
    }
    var aside = state.setAside || [];
    if (aside.indexOf(msg.number) !== -1) return { pile: "Set aside", truck: null, stop: null, isNew: false, fullReply: null };
    return null;
  }

  function endsUpText(msg, r, end) {
    if (!r || msg.status === "Waiting to be read") return "Waiting to be read";
    if (end) {
      if (end.pile === "Set aside") return "Set aside";
      if (end.pile === "On trucks") {
        var t = "On trucks — Truck " + end.truck + ", stop " + end.stop;
        if (end.isNew) t += " (New)";
        return t;
      }
      return end.pile;
    }
    if (r && (r.kind === "spam" || r.kind === "wrong number")) return "Set aside";
    return "Not yet placed";
  }

  function show(root, msg, state) {
    function h(tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text != null) el.textContent = text;
      return el;
    }

    var r = msg.reading;
    var isJob = r && r.kind !== "spam" && r.kind !== "wrong number";
    var name = r && r.name && r.name !== "unknown" ? r.name : "No name given";
    var phone = "";
    if (r && r.phone && r.phone !== "unknown") phone = r.phone;
    else if (!r && msg.phone) phone = msg.phone;
    else if (r && msg.phone && r.phone === "unknown") phone = msg.phone;
    var place = r && r.place && r.place !== "unknown" ? r.place : "No address given";
    var what = r ? (isJob ? r.problem || "" : "Not a job") : "Not yet read";
    var end = findEnd(msg, state);
    var reply = "";
    if (end && end.fullReply) reply = end.fullReply;
    else reply = fullReply(r, end ? end.pile : null);
    var urgencyColors = { emergency: "var(--emergency)", "same day": "var(--sameday)", routine: "var(--routine)" };
    var dotCls = { emergency: "dot dot-emergency", "same day": "dot dot-sameday", routine: "dot dot-routine" };
    var labels = { emergency: "Emergency", "same day": "Same day", routine: "Routine" };

    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    root.innerHTML = "";
    var overlay = h("div", "panel-overlay");
    var panel = h("div", "job-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Job panel for " + name);
    panel.style.borderLeftColor = r && urgencyColors[r.urgency] ? urgencyColors[r.urgency] : "var(--rule)";

    var head = h("div", "jp-head");
    head.appendChild(h("h2", "jp-name", name));
    var closeBtn = h("button", "btn btn-light btn-small", "Close");
    closeBtn.addEventListener("click", function () { window.JobPanel.close(root); });
    head.appendChild(closeBtn);
    panel.appendChild(head);

    var fields = h("div", "jp-fields");
    function field(label, valueEl) {
      fields.appendChild(h("span", "jp-label", label));
      fields.appendChild(valueEl);
    }
    field("What", h("span", "jp-value", what));
    field("Where", h("span", "jp-value", place));
    field("Phone", h("span", "jp-value", phone || "No phone given"));
    var tag = r && r.tag ? r.tag : r && r.hazard === "gas" ? "Gas" : r && r.hazard === "carbon monoxide" ? "Carbon monoxide" : "";
    var urgent = h("span", "jp-value");
    if (r && labels[r.urgency] && (msg.status === "Read" || tag)) {
      urgent.appendChild(h("span", dotCls[r.urgency]));
      urgent.appendChild(document.createTextNode(labels[r.urgency]));
    } else {
      urgent.textContent = msg.status;
    }
    field("How urgent", urgent);
    if (tag) field("Tag", h("span", "jp-value", tag));
    field("Ends up", h("span", "jp-value", endsUpText(msg, r, end)));
    panel.appendChild(fields);

    panel.appendChild(h("p", "jp-heading", "What they said"));
    var joined = [];
    if (state && Array.isArray(state.plan)) {
      var found = null;
      for (var pi = 0; pi < state.plan.length; pi++) {
        if ((state.plan[pi].messages || []).indexOf(msg.number) !== -1) { found = state.plan[pi]; break; }
      }
      if (found && (found.messages || []).length > 1) {
        var allMessages = state.messages || [];
        for (var mi = 0; mi < found.messages.length; mi++) {
          for (var mj = 0; mj < allMessages.length; mj++) {
            if (allMessages[mj].number === found.messages[mi]) { joined.push(allMessages[mj]); break; }
          }
        }
      }
    }
    if (joined.length > 1) {
      joined.forEach(function (m2) {
        var r2 = m2.reading;
        var sender = r2 && r2.name && r2.name !== "unknown" ? r2.name : "No name given";
        panel.appendChild(h("p", "jp-heading", sender));
        panel.appendChild(h("p", "jp-said", m2.text || ""));
      });
    } else {
      panel.appendChild(h("p", "jp-said", msg.text || ""));
    }
    panel.appendChild(h("p", "jp-heading", "Reply ready to send"));
    panel.appendChild(h("p", "jp-quote", reply || "No reply yet."));
    if (reply) {
      var note = tag
        ? "Fixed safety wording. You send it. Nothing goes out on its own."
        : "Drafted by Greenhand, for you to send. You send it. Nothing goes out on its own.";
      panel.appendChild(h("p", "jp-note", note));
    }

    var actions = h("div", "jp-actions");
    if (phone) {
      var sms = h("a", "btn btn-dark", "Text this reply");
      sms.href = "sms:" + phone + "?body=" + encodeURIComponent(reply);
      actions.appendChild(sms);
      var call = h("a", "btn btn-outline", "Call");
      call.href = "tel:" + phone;
      actions.appendChild(call);
    }
    if (reply) {
      var copyBtn = h("button", "btn btn-light", "Copy");
      copyBtn.addEventListener("click", function () {
        function done() {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy"; }, 2000);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(reply).then(done, function () {});
        }
      });
      actions.appendChild(copyBtn);
    }
    panel.appendChild(actions);

    overlay.appendChild(panel);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) window.JobPanel.close(root);
    });
    root.appendChild(overlay);
    if (reduced()) overlay.classList.add("open");
    else requestAnimationFrame(function () { overlay.classList.add("open"); });
  }

  return {
    show: show,
    close: function (root) {
      var overlay = root.firstChild;
      if (!overlay) return;
      if (closeTimer) return;
      if (reduced()) { root.innerHTML = ""; return; }
      overlay.classList.add("closing");
      closeTimer = setTimeout(function () {
        closeTimer = null;
        root.innerHTML = "";
      }, 240);
    },
  };
})();
