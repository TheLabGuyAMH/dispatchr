// Messages screen: tab "All" only for now. Fourth column shows the urgency
// word, "Set aside" for spam and wrong numbers, or the waiting status.
window.MessagesScreen = {
  render: function (work, state, openJob) {
    var messages = state.messages || [];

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

    function endOf(m) {
      var r = m.reading;
      if (m.status !== "Read") {
        if (m.status === "Could not be read") return { text: m.status, cls: "end-failed" };
        return { text: m.status, cls: "end-waiting" };
      }
      if (r && (r.kind === "spam" || r.kind === "wrong number")) {
        return { text: "Set aside", cls: "end-aside" };
      }
      var labels = { emergency: "Emergency", "same day": "Same day", routine: "Routine" };
      return { text: labels[r ? r.urgency : ""] || "", cls: "end-urgency" };
    }

    work.appendChild(h("h1", "page-title", "Messages"));
    work.appendChild(h("p", "page-sub", "Every message from this morning and where it ended up."));

    var tabs = h("div", "tabs");
    tabs.appendChild(h("button", "tab active", "All " + messages.length));
    work.appendChild(tabs);

    var box = h("div", "msg-box");
    messages.forEach(function (m) {
      var row = h("div", "msg-row");
      row.setAttribute("tabindex", "0");
      row.setAttribute("role", "button");
      row.setAttribute("aria-label", "Open job panel for " + nameOf(m));
      row.appendChild(h("span", "msg-name", nameOf(m)));
      row.appendChild(h("span", "msg-job", jobOf(m)));
      row.appendChild(h("span", "msg-place", placeOf(m)));
      var end = endOf(m);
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
  },
};
