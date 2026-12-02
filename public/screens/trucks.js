// Trucks screen: one row per truck, stops as tickets, Open for empty slots.
// Clicking a stop opens the job panel (already exists).
window.TrucksScreen = (function () {
  var prevPlace = null;
  return {
  render: function (work, state, openJob) {
    function h(tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text != null) el.textContent = text;
      return el;
    }

    var settings = (state && state.settings) || {};
    var trucks = Number.isInteger(settings.trucks) && settings.trucks >= 1 ? settings.trucks : 2;
    var stopsPerTruck = Number.isInteger(settings.stopsPerTruck) && settings.stopsPerTruck >= 1 ? settings.stopsPerTruck : 3;
    var plan = (state && state.plan) || [];
    var messages = (state && state.messages) || [];
    var byNumber = {};
    var i;
    for (i = 0; i < messages.length; i++) byNumber[messages[i].number] = messages[i];

    function hazardTagFor(job) {
      for (var j = 0; j < job.messages.length; j++) {
        var m = byNumber[job.messages[j]];
        if (!m || !m.reading) continue;
        var r = m.reading;
        if (r.tag === "Gas" || r.tag === "Carbon monoxide") return r.tag;
        if (r.hazard === "gas") return "Gas";
        if (r.hazard === "carbon monoxide") return "Carbon monoxide";
      }
      return null;
    }

    function isEnglish(lang) {
      return !lang || lang.trim().toLowerCase() === "english";
    }

    var urgencyColors = { emergency: "var(--emergency)", "same day": "var(--sameday)", routine: "var(--routine)" };
    var dotCls = { emergency: "dot dot-emergency", "same day": "dot dot-sameday", routine: "dot dot-routine" };
    var labels = { emergency: "Emergency", "same day": "Same day", routine: "Routine" };

    work.appendChild(h("h1", "page-title", "Today's trucks"));
    work.appendChild(h("p", "page-sub", "Stops are in the order each truck runs them. Tap a stop to see the job."));
    var nowPlace = {};

    for (var t = 1; t <= trucks; t++) {
      var row = h("div", "truck-row");
      var head = h("div", "truck-head");
      head.appendChild(h("div", "truck-title", "Truck " + t));
      head.appendChild(h("div", "truck-stops-label", stopsPerTruck + " stops"));
      row.appendChild(head);

      var list = h("div", "truck-stops-list");
      for (var s = 1; s <= stopsPerTruck; s++) {
        var job = null;
        for (var k = 0; k < plan.length; k++) {
          if (plan[k].pile === "On trucks" && plan[k].truck === t && plan[k].stop === s) {
            job = plan[k];
            break;
          }
        }
        if (job) {
          var placeKey = (job.messages || []).join(",") + "|" + job.truck + "," + job.stop + "," + job.pile;
          nowPlace[placeKey] = true;
          var changed = prevPlace && !(placeKey in prevPlace);
          var ticket = h("div", "ticket truck-ticket" + (changed ? " stop-changed" : ""));
          ticket.setAttribute("tabindex", "0");
          ticket.setAttribute("role", "button");
          var ariaName = String(job.name || "unknown").split("unknown").join("No name given");
          ticket.setAttribute("aria-label", "Open job panel for " + ariaName);
          ticket.style.borderLeftColor = urgencyColors[job.urgency] || "var(--rule)";

          ticket.appendChild(h("span", "stop-number", String(s)));
          var body = h("div", "ticket-body");

          var displayName = job.name || "unknown";
          // Plan joins names with "and". Replace any "unknown" part with the placeholder.
          var parts = displayName.split(" and ");
          for (var p = 0; p < parts.length; p++) {
            if (parts[p] === "unknown") parts[p] = "No name given";
          }
          displayName = parts.join(" and ");

          body.appendChild(h("div", "ticket-name", displayName));
          body.appendChild(h("div", "ticket-job", job.problem || ""));
          var place = job.place && job.place !== "unknown" ? job.place : "No address given";
          body.appendChild(h("div", "ticket-place", place));

          var urgencyRow = h("div", "ticket-urgency");
          if (dotCls[job.urgency]) {
            urgencyRow.appendChild(h("span", dotCls[job.urgency]));
          }
          urgencyRow.appendChild(h("span", "", labels[job.urgency] || job.urgency));
          body.appendChild(urgencyRow);

          var tags = h("div", "ticket-tags");
          if (job.messages && job.messages.length > 1) {
            tags.appendChild(h("span", "tag-pill", (job.tag || (job.messages.length + " messages"))));
          }
          if (!isEnglish(job.language)) {
            tags.appendChild(h("span", "tag-pill", job.language));
          }
          var hazard = hazardTagFor(job);
          if (hazard) tags.appendChild(h("span", "tag-pill", hazard));
          if (job.isNew) tags.appendChild(h("span", "tag-pill tag-new", "New"));
          if (tags.childNodes.length) body.appendChild(tags);

          ticket.appendChild(body);

          // Open the job panel for the first message of the job.
          (function (jobRef) {
            var firstNumber = jobRef.messages && jobRef.messages[0];
            function open() {
              if (firstNumber != null && typeof openJob === "function") openJob(firstNumber);
            }
            ticket.addEventListener("click", open);
            ticket.addEventListener("keydown", function (e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open();
              }
            });
          })(job);

          list.appendChild(ticket);
        } else {
          var openBox = h("div", "truck-open");
          openBox.appendChild(h("span", "stop-number", String(s)));
          openBox.appendChild(h("span", "truck-open-text", "Open"));
          list.appendChild(openBox);
        }
      }
      row.appendChild(list);
      work.appendChild(row);
    }
    prevPlace = nowPlace;
  },
  };
})();
