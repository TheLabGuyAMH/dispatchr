// Dispatchr app frame: top bar, left rail, work area, Greenhand header.
// Refreshes the 3 second data every 3 seconds.
(function () {
  var currentScreen = "messages";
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

  function renderChrome() {
    var hasSample = (appState.messages || []).some(function (m) { return m.channel === "Sample"; });
    document.getElementById("sampleNote").hidden = !hasSample;
    var q = document.getElementById("qCount");
    var n = (appState.questions || []).length;
    q.hidden = n === 0;
    q.textContent = n;
    document.querySelectorAll(".rail-item").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-screen") === currentScreen);
    });
  }

  function renderWork() {
    var st = workEl.scrollTop;
    workEl.innerHTML = "";
    screens[currentScreen].render(workEl, appState, openJob);
    workEl.scrollTop = st;
  }

  function refresh() {
    fetch("/state")
      .then(function (resp) { return resp.json(); })
      .then(function (s) {
        appState = s;
        renderChrome();
        renderWork();
      })
      .catch(function () {});
  }

  function openJob(number) {
    if (!appState) return;
    var msg = (appState.messages || []).find(function (m) { return m.number === number; });
    if (msg) window.JobPanel.show(panelRoot, msg);
  }

  document.querySelectorAll(".rail-item").forEach(function (b) {
    b.addEventListener("click", function () {
      currentScreen = b.getAttribute("data-screen");
      renderChrome();
      renderWork();
    });
  });
  document.getElementById("settingsLink").addEventListener("click", function (e) { e.preventDefault(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") window.JobPanel.close(panelRoot);
  });

  refresh();
  setInterval(refresh, 3000);
})();
