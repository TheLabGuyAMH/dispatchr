// Settings panel: opens from "Settings" in the top bar. Fields save to the
// server through POST /settings. Sample morning loads the sample messages.
window.SettingsPanel = (function () {
  var closeTimer = null;
  var closing = false;
  function reduced() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  function close(root) {
    if (!root.firstChild || closing) return;
    if (reduced()) { root.innerHTML = ""; return; }
    closing = true;
    var kids = root.children;
    for (var i = 0; i < kids.length; i++) kids[i].classList.add("closing");
    closeTimer = setTimeout(function () {
      closeTimer = null;
      closing = false;
      root.innerHTML = "";
    }, 240);
  }
  return {
  close: close,
  toggle: function (root, state, refresh) {
    if (root.firstChild) {
      if (closing) {
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = null;
        closing = false;
        var kids = root.children;
        for (var i = 0; i < kids.length; i++) kids[i].classList.remove("closing");
        var panel0 = root.querySelector(".settings-panel");
        var dim0 = root.querySelector(".settings-dim");
        if (panel0) panel0.classList.add("open");
        if (dim0) dim0.classList.add("open");
      } else {
        close(root);
      }
      return;
    }
    var settings = (state && state.settings) || { shopName: "Baywater Plumbing & AC", dailyLimit: 0.5, trucks: 2, stopsPerTruck: 3 };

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

    function textField(label, key, value) {
      var wrap = h("div", "set-field");
      var lab = h("label", "set-label", label);
      var input = h("input", "set-input");
      input.type = "text";
      input.value = value;
      input.setAttribute("id", "set-" + key);
      lab.htmlFor = "set-" + key;
      input.addEventListener("change", function () {
        var body = {};
        body[key] = input.value;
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

    panel.appendChild(textField("Shop name", "shopName", settings.shopName || "Baywater Plumbing & AC"));
    panel.appendChild(numberField("Trucks today", "trucks", settings.trucks, 1, 8));
    panel.appendChild(numberField("Stops per truck", "stopsPerTruck", settings.stopsPerTruck, 1, 6));
    panel.appendChild(numberField("Daily limit for AI use, in dollars", "dailyLimit", settings.dailyLimit, 0, "", "0.05"));

    var sampleBtn = h("button", "btn btn-light set-btn", "Load the sample morning");
    panel.appendChild(sampleBtn);
    panel.appendChild(h("p", "set-note", "23 sample messages. They arrive one at a time."));
    var sampleStatus = h("p", "set-note", "");
    panel.appendChild(sampleStatus);

    function loadSample() {
      sampleBtn.disabled = true;
      sampleStatus.textContent = "Loading...";
      fetch("/sample/messages.json")
        .then(function (resp) {
          if (!resp.ok) throw new Error("not found");
          return resp.json();
        })
        .then(function (data) {
          var list = (data && data.messages) || [];
          function sendNext(i) {
            if (i >= list.length) {
              sampleStatus.textContent = "Done. " + list.length + " messages loaded.";
              sampleBtn.disabled = false;
              refresh();
              return;
            }
            var m = list[i];
            sampleStatus.textContent = "Sending " + (i + 1) + " of " + list.length + "...";
            fetch("/incoming", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: m.text, phone: m.phone || "", sample: true }),
            })
              .then(function (resp) {
                if (!resp.ok) throw new Error("send failed");
                return resp.text();
              })
              .then(function () {
                setTimeout(function () { sendNext(i + 1); }, 500);
              })
              .catch(function () {
                sampleStatus.textContent = "Could not send message " + (i + 1) + ".";
                sampleBtn.disabled = false;
              });
          }
          sendNext(0);
        })
        .catch(function () {
          sampleStatus.textContent = "Could not load the sample.";
          sampleBtn.disabled = false;
        });
    }
    sampleBtn.addEventListener("click", loadSample);

    var clearBtn = h("button", "btn btn-light set-btn", "Clear everything");
    clearBtn.addEventListener("click", function () {
      if (!window.confirm("Clear all messages and answers?")) return;
      fetch("/clear", { method: "POST" })
        .then(function () { refresh(); })
        .catch(function () {});
    });
    panel.appendChild(clearBtn);

    var linkBtn = h("button", "btn btn-light set-btn", "Look for links again");
    var linkStatus = h("p", "set-note", "Asks the model to look over the jobs again.");
    linkBtn.addEventListener("click", function () {
      linkBtn.disabled = true;
      linkStatus.textContent = "Looking for links...";
      fetch("/link", { method: "POST" })
        .then(function (resp) {
          return resp.json();
        })
        .then(function (data) {
          linkStatus.textContent = "Done. " + (data.questions == null ? 0 : data.questions) + " questions now.";
          linkBtn.disabled = false;
          refresh();
        })
        .catch(function () {
          linkStatus.textContent = "Could not look for links.";
          linkBtn.disabled = false;
        });
    });
    panel.appendChild(linkBtn);
    panel.appendChild(linkStatus);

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

    var dim = h("div", "settings-dim");
    dim.addEventListener("click", function () { close(root); });
    root.appendChild(dim);
    root.appendChild(panel);
    if (reduced()) { dim.classList.add("open"); panel.classList.add("open"); }
    else requestAnimationFrame(function () { dim.classList.add("open"); panel.classList.add("open"); });
  },
  };
})();
