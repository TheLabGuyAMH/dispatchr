// Dispatchr app frame: top bar, left rail, work area, Greenhand header.
// Refreshes the 3 second data every 3 seconds.
(function () {
  var currentScreen = "home";
  var appState = null;
  var lastVersion = null;
  var workEl = document.getElementById("work");
  var panelRoot = document.getElementById("panelRoot");
  var settingsRoot = document.getElementById("settingsRoot");
  var screens = {
    home: window.HomeScreen,
    questions: window.QuestionsScreen,
    trucks: window.TrucksScreen,
    messages: window.MessagesScreen,
  };

  var prevQ = null;
  function renderChrome() {
    var shopEl = document.getElementById("shopName");
    if (shopEl) shopEl.textContent = (appState.settings && appState.settings.shopName) || "Baywater Plumbing & AC";
    var q = document.getElementById("qCount");
    var n = (appState.questions || []).filter(function (x) { return x.answer == null || x.answer === "not-sure"; }).length;
    q.hidden = n === 0;
    if (n !== prevQ) {
      q.textContent = n;
      // Step 4: the Questions count marks its change once, that pill only.
      if (prevQ !== null && n > 0) {
        q.classList.remove("count-flip");
        void q.offsetWidth;
        q.classList.add("count-flip");
      }
    }
    prevQ = n;
    document.querySelectorAll(".rail-item").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-screen") === currentScreen);
    });
  }

  var firstRender = true;
  function renderWork(animate) {
    var st = workEl.scrollTop;
    workEl.innerHTML = "";
    var opts = { animate: !!animate };
    screens[currentScreen].render(workEl, appState, openJob, opts);
    workEl.scrollTop = st;
    // Step 3: only a rail change (or the first show) eases the screen in.
    // A state refresh redraws without the class, so it moves nothing.
    if (animate) {
      workEl.classList.add("screen-in");
      setTimeout(function () { workEl.classList.remove("screen-in"); }, 260);
    }
  }

  function refresh() {
    fetch("/state")
      .then(function (resp) { return resp.json(); })
      .then(function (s) {
        var changed = lastVersion === null || s.version !== lastVersion;
        lastVersion = s.version;
        appState = s;
        if (window.Greenhand) window.Greenhand.update(s);
        // Section G: the page asks for the state every 3 seconds and redraws
        // only when the change number is different. This is how a message
        // from the inquiry form shows up by itself, with no reload.
        if (changed) {
          renderChrome();
          var animate = firstRender;
          firstRender = false;
          renderWork(animate);
        }
      })
      .catch(function () {});
  }

  function openJob(number) {
    if (!appState) return;
    var msg = (appState.messages || []).find(function (m) { return m.number === number; });
    if (msg) window.JobPanel.show(panelRoot, msg, appState);
  }

  document.querySelectorAll(".rail-item").forEach(function (b) {
    b.addEventListener("click", function () {
      currentScreen = b.getAttribute("data-screen");
      renderChrome();
      renderWork(true);
    });
  });
  document.getElementById("settingsLink").addEventListener("click", function (e) {
    e.preventDefault();
    window.SettingsPanel.toggle(settingsRoot, appState, refresh);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      window.JobPanel.close(panelRoot);
      if (window.SettingsPanel && window.SettingsPanel.close) window.SettingsPanel.close(settingsRoot);
      else settingsRoot.innerHTML = "";
    }
  });

  // Greenhand's Working state: the page asks once a second which calls to
  // the model are in flight right now, so it learns of a start or an end
  // within about one second (section F).
  function pollWorking() {
    fetch("/working")
      .then(function (resp) { return resp.json(); })
      .then(function (d) {
        if (window.Greenhand && window.Greenhand.setWorking) window.Greenhand.setWorking(d.calls || []);
      })
      .catch(function () {});
  }

  refresh();
  setInterval(refresh, 3000);
  pollWorking();
  setInterval(pollWorking, 1000);
})();
