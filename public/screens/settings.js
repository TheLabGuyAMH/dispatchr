// Settings panel: opens from "Settings" in the top bar. Fields save to the
// server through POST /settings. Sample morning and links stay switched off.
window.SettingsPanel = {
  toggle: function (root, state, refresh) {
    if (root.firstChild) {
      root.innerHTML = "";
      return;
    }
    var settings = (state && state.settings) || { dailyLimit: 0.5, trucks: 2, stopsPerTruck: 3 };

    function h(tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text != null) el.textContent = text;
      return el;
    }

    var panel = h("div", "settings-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Settings");

    function numberField(label, key, value, min, max, step) {
      var wrap = h("div", "set-field");
      var lab = h("label", "set-label", label);
      var input = h("input", "set-input");
      input.type = "number";
      input.min = min;
      input.max = max;
      if (step) input.step = step;
      input.value = value;
      input.setAttribute("id", "set-" + key);
      lab.htmlFor = "set-" + key;
      input.addEventListener("change", function () {
        var val = Number(input.value);
        var body = {};
        body[key] = val;
        fetch("/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
          .then(function (resp) {
            return resp.json().then(function (json) { return { ok: resp.ok, json: json }; });
          })
          .then(function (result) {
            if (result.ok) {
              input.value = result.json[key];
              refresh();
            } else {
              input.value = settings[key];
            }
          })
          .catch(function () {
            input.value = settings[key];
          });
      });
      wrap.appendChild(lab);
      wrap.appendChild(input);
      return wrap;
    }

    panel.appendChild(numberField("Trucks today", "trucks", settings.trucks, 1, 8));
    panel.appendChild(numberField("Stops per truck", "stopsPerTruck", settings.stopsPerTruck, 1, 6));
    panel.appendChild(numberField("Daily limit for AI use, in dollars", "dailyLimit", settings.dailyLimit, 0, "", "0.05"));

    var sampleBtn = h("button", "btn btn-light set-btn", "Load the sample morning");
    sampleBtn.disabled = true;
    sampleBtn.setAttribute("title", "Coming soon");
    panel.appendChild(sampleBtn);
    panel.appendChild(h("p", "set-note", "23 fictional messages. They arrive one at a time."));
    panel.appendChild(h("p", "set-note", "Coming soon"));

    var clearBtn = h("button", "btn btn-light set-btn", "Clear everything");
    clearBtn.addEventListener("click", function () {
      if (!window.confirm("Clear all messages and answers?")) return;
      fetch("/clear", { method: "POST" })
        .then(function () { refresh(); })
        .catch(function () {});
    });
    panel.appendChild(clearBtn);

    var linkBtn = h("button", "btn btn-light set-btn", "Look for links again");
    linkBtn.disabled = true;
    linkBtn.setAttribute("title", "Coming soon");
    panel.appendChild(linkBtn);
    panel.appendChild(h("p", "set-note", "Coming soon"));

    var links = h("div", "set-links");
    var inq = h("a", "", "Open the inquiry form");
    inq.href = "/inquiry";
    inq.target = "_blank";
    inq.rel = "noreferrer";
    var usage = h("a", "", "Record of AI use");
    usage.href = "/usage";
    links.appendChild(inq);
    links.appendChild(usage);
    panel.appendChild(links);

    root.appendChild(panel);
  },
};
