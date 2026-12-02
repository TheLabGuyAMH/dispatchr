// Messages screen: five tabs with counts. Fourth column shows where the
// message ended up (plan pile, with truck and stop when on a truck).
window.MessagesScreen = (function () {
  var selectedTab = "All";
  var savedWork = null;
  var savedState = null;
  var savedOpen = null;
  var prevNumbers = null;
  var prevTabs = null;

  const TABS = ["All", "On trucks", "Urgent replies waiting", "Not today", "Set aside"];

  function h(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function nameOf(m) {
    var r = m.reading;
    return r && r.name && r.name !== "unknown" ? r.name : "No name given";
  }

  function jobOf(m) {
    var r = m.reading;
    if (!r) {
      var t = m.text || "";
      return t.length > 60 ? t.slice(0, 60) + "…" : t;
    }
    if (r.kind === "spam" || r.kind === "wrong number") return "Not a job";
    return r.problem || "";
  }

  function placeOf(m) {
    var r = m.reading;
    return r && r.place && r.place !== "unknown" ? r.place : "";
  }

  function endFor(m, endsUp) {
    if (m.status !== "Read") {
      if (m.status === "Could not be read") return { text: m.status, cls: "end-failed" };
      return { text: m.status, cls: "end-waiting" };
    }
    var e = endsUp ? endsUp[m.number] : null;
    if (e) {
      if (e.pile === "Set aside") return { text: "Set aside", cls: "end-aside" };
      if (e.pile === "On trucks") {
        var t = "On trucks — Truck " + e.truck + ", stop " + e.stop;
        if (e.isNew) t += " (New)";
        return { text: t, cls: "end-urgency" };
      }
      if (e.pile === "Urgent replies waiting") return { text: e.pile, cls: "end-urgent" };
      if (e.pile === "Not today") return { text: e.pile, cls: "end-nottoday" };
      return { text: e.pile, cls: "end-urgency" };
    }
    var r = m.reading;
    if (r && (r.kind === "spam" || r.kind === "wrong number")) {
      return { text: "Set aside", cls: "end-aside" };
    }
    var labels = { emergency: "Emergency", "same day": "Same day", routine: "Routine" };
    return { text: (r && labels[r.urgency]) || "", cls: "end-urgency" };
  }

  function pileOf(m, endsUp) {
    if (m.status !== "Read") {
      if (m.status === "Could not be read" && endsUp && endsUp[m.number]) return endsUp[m.number].pile;
      if (m.status === "Waiting to be read") return "Urgent replies waiting";
      return null;
    }
    if (endsUp && endsUp[m.number]) return endsUp[m.number].pile;
    var r = m.reading;
    if (r && (r.kind === "spam" || r.kind === "wrong number")) return "Set aside";
    return null;
  }

  function render(work, state, openJob) {
    savedWork = work;
    savedState = state;
    savedOpen = openJob;
    var messages = (state && state.messages) || [];
    var endsUp = (state && state.endsUp) || null;
    var piles = (state && state.piles) || {};

    work.appendChild(h("h1", "page-title", "Messages"));
    work.appendChild(h("p", "page-sub", "Every message from this morning and where it ended up."));

    var tabs = h("div", "tabs");
    var nowTabs = {};
    TABS.forEach(function (label) {
      var count = label === "All" ? messages.length : piles[label] || 0;
      nowTabs[label] = count;
      // Step 4: a tab count that changed is marked once, that tab only.
      var flip = prevTabs && prevTabs[label] !== count ? " count-flip" : "";
      var btn = h("button", "tab" + (label === selectedTab ? " active" : "") + flip, label + " " + count);
      btn.setAttribute("data-tab", label);
      btn.addEventListener("click", function () {
        selectedTab = label;
        savedWork.innerHTML = "";
        render(savedWork, savedState, savedOpen);
      });
      tabs.appendChild(btn);
    });
    work.appendChild(tabs);

    var visible = messages.filter(function (m) {
      return selectedTab === "All" || pileOf(m, endsUp) === selectedTab;
    });
    if (!visible.length) {
      work.appendChild(h("p", "page-sub", "No messages here."));
      prevNumbers = nowNumbers;
      prevTabs = nowTabs;
      return;
    }

    var box = h("div", "msg-box");
    var nowNumbers = {};
    messages.forEach(function (m) { nowNumbers[m.number] = true; });
    visible.forEach(function (m) {
      // Step 4: a message that just arrived eases in; old rows do not move.
      var arrive = prevNumbers && !prevNumbers[m.number] ? " msg-arrive" : "";
      var row = h("div", "msg-row" + arrive);
      row.setAttribute("tabindex", "0");
      row.setAttribute("role", "button");
      row.setAttribute("aria-label", "Open job panel for " + nameOf(m));
      row.appendChild(h("span", "msg-name", nameOf(m)));
      row.appendChild(h("span", "msg-job", jobOf(m)));
      row.appendChild(h("span", "msg-place", placeOf(m)));
      var end = endFor(m, endsUp);
      row.appendChild(h("span", "end-box " + end.cls, end.text));
      row.addEventListener("click", function () { openJob(m.number); });
      row.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openJob(m.number);
        }
      });
      box.appendChild(row);
    });
    work.appendChild(box);
    prevNumbers = nowNumbers;
    prevTabs = nowTabs;
  }

  function setTab(t) { selectedTab = t; }

  return { render: render, setTab: setTab };
})();
