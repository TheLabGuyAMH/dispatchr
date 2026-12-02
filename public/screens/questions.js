// Questions screen: plain list. Each question shows its kind, the names,
// the quotes, who to ask, and the question. No buttons yet.
window.QuestionsScreen = {
  render: function (work, state) {
    var questions = (state && state.questions) || [];
    var messages = (state && state.messages) || [];

    function h(tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text != null) el.textContent = text;
      return el;
    }

    function nameOf(n) {
      var m = null;
      for (var i = 0; i < messages.length; i++) {
        if (messages[i].number === n) {
          m = messages[i];
          break;
        }
      }
      if (!m) return "Message " + n;
      var r = m.reading;
      var name = r && r.name && r.name !== "unknown" ? r.name : "No name given";
      return name + " (message " + n + ")";
    }

    work.appendChild(h("h1", "page-title", "Questions"));
    work.appendChild(h("p", "page-sub", "Messages that look like one job, or one cause. Nothing is joined without your yes."));

    if (!questions.length) {
      work.appendChild(h("p", "q-empty", "No questions yet."));
      return;
    }

    var list = h("div", "q-list");
    questions.forEach(function (q) {
      var card = h("div", "q-card");
      var kindLabel = q.kind === "same job" ? "Same job" : "Same cause";
      card.appendChild(h("h2", "q-kind", kindLabel));
      var names = (q.messages || []).map(nameOf).join(", ");
      card.appendChild(h("p", "q-line", "Messages: " + names));
      var quotes = h("div", "q-quotes");
      (q.quotes || []).forEach(function (quote) {
        quotes.appendChild(h("p", "jp-quote", quote));
      });
      card.appendChild(quotes);
      card.appendChild(h("p", "q-line", "Ask " + nameOf(q.ask)));
      card.appendChild(h("p", "q-question", q.question));
      list.appendChild(card);
    });
    work.appendChild(list);
  },
};
