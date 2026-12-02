// Home screen: top line and the map of five piles. Every pile is a button.
// Numbers come from the state; no AI is called.
window.HomeScreen = (function () {
  var MAP_W = 760;
  var MAP_H = 440;
  var viewportEl = null;
  var prevPiles = null;
  var prevTotal = null;

  function fitMap() {
    if (!viewportEl) return;
    var wrap = viewportEl.parentNode;
    if (!wrap) return;
    var avail = wrap.clientWidth;
    if (!avail) return;
    var scale = avail < MAP_W ? avail / MAP_W : 1;
    viewportEl.style.transform = "scale(" + scale + ")";
    wrap.style.height = Math.round(MAP_H * scale) + "px";
  }
  window.addEventListener("resize", fitMap);

  return {
    render: function (work, state, openJob, opts) {
      function h(tag, cls, text) {
        var el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text != null) el.textContent = text;
        return el;
      }
      function bold(text) {
        var b = h("strong", "", text);
        b.style.fontWeight = "700";
        return b;
      }

      var s = state || {};
      var messages = s.messages || [];
      var questions = s.questions || [];
      var piles = s.piles || {};
      var settings = s.settings || {};
      var trucksToday = Number.isInteger(settings.trucks) && settings.trucks >= 1 ? settings.trucks : 2;
      var total = messages.length;
      var openCount = questions.filter(function (q) { return q.answer == null || q.answer === "not-sure"; }).length;

      function go(screen, tab) {
        if (tab && window.MessagesScreen && window.MessagesScreen.setTab) {
          window.MessagesScreen.setTab(tab);
        }
        var btn = document.querySelector('.rail-item[data-screen="' + screen + '"]');
        if (btn) btn.click();
      }

      // Top line with the Greenhand character (36 high).
      var top = h("div", "home-top");
      top.innerHTML = '<svg class="hand-36" aria-hidden="true"><use href="#greenhand"></use></svg>';
      var line = h("span", "home-line");
      if (total === 0) {
        line.textContent = "No messages yet. They will show up here by themselves.";
      } else if (openCount === 0) {
        line.textContent = "Morning. " + total + " messages came in. Nothing needs your answer.";
      } else {
        line.textContent = "Morning. ";
        line.appendChild(bold(total + " messages"));
        line.appendChild(document.createTextNode(" came in, and "));
        line.appendChild(bold(String(openCount)));
        line.appendChild(document.createTextNode(" need your answer."));
      }
      top.appendChild(line);
      work.appendChild(top);

      // The map. It is drawn at a fixed 760x440 and scaled to fit
      // the width the work area has, so narrow windows keep every
      // pile readable with no sideways scrolling.
      var wrap = h("div", "home-map-wrap");
      var viewport = h("div", "home-map-viewport");
      var map = h("div", "home-map");
      map.innerHTML =
        '<svg class="home-lines" aria-hidden="true">' +
        '<line x1="380" y1="220" x2="380" y2="58" stroke="var(--hand)" stroke-width="2"/>' +
        '<line x1="380" y1="220" x2="145" y2="220" stroke="var(--rule)" stroke-width="2"/>' +
        '<line x1="380" y1="220" x2="615" y2="220" stroke="var(--rule)" stroke-width="2"/>' +
        '<line x1="380" y1="220" x2="195" y2="375" stroke="var(--rule)" stroke-width="2"/>' +
        '<line x1="380" y1="220" x2="565" y2="375" stroke="var(--rule)" stroke-width="2"/>' +
        "</svg>";

      var mid = h("div", "home-mid");
      var midFlip = prevTotal !== null && prevTotal !== total ? " count-flip" : "";
      mid.appendChild(h("span", "home-mid-num" + midFlip, String(total)));
      mid.appendChild(h("span", "home-mid-sub", "messages this morning"));
      map.appendChild(mid);

      var defs = [
        { key: "Need your answer", name: "Need your answer", pos: "home-pos-need", pile: "pile-need", small: "Start here", smallCls: "home-small-need", go: function () { go("questions"); } },
        { key: "On trucks", name: "On trucks", pos: "home-pos-trucks", pile: "pile-trucks", small: trucksToday + " trucks today", go: function () { go("trucks"); } },
        { key: "Urgent replies waiting", name: "Urgent replies waiting", pos: "home-pos-urgent", pile: "pile-urgent", small: "No truck today", go: function () { go("messages", "Urgent replies waiting"); } },
        { key: "Not today", name: "Not today", pos: "home-pos-nottoday", pile: "pile-nottoday", small: "Honest reply is ready", go: function () { go("messages", "Not today"); } },
        { key: "Set aside", name: "Set aside", pos: "home-pos-aside", pile: "pile-aside", small: "Spam or wrong number", go: function () { go("messages", "Set aside"); } },
      ];

      defs.forEach(function (d, i) {
        var count = piles[d.key] || 0;
        var stack = h("div", "home-stack " + d.pos);
        if (count > 1) {
          var b1 = h("div", "home-back " + d.pile);
          b1.style.transform = "translate(8px, 8px)";
          var b2 = h("div", "home-back " + d.pile);
          b2.style.transform = "translate(4px, 4px)";
          stack.appendChild(b1);
          stack.appendChild(b2);
        }
        // Step 5: piles arrive in turn on a fresh show only (opts.animate),
        // never on a state refresh. A pile count that changed flips once.
        var arrive = opts && opts.animate ? " pile-in" : "";
        var btn = h("button", "home-pile " + d.pile + arrive);
        if (arrive) btn.style.animationDelay = (i * 60) + "ms";
        btn.setAttribute("type", "button");
        btn.setAttribute("aria-label", d.name + ", " + count + ". Open.");
        var flip = prevPiles && prevPiles[d.key] !== count ? " count-flip" : "";
        btn.appendChild(h("span", "home-num" + flip, String(count)));
        btn.appendChild(h("span", "home-name", d.name));
        btn.appendChild(h("span", "home-small " + (d.smallCls || ""), d.small));
        btn.addEventListener("click", d.go);
        stack.appendChild(btn);
        map.appendChild(stack);
      });

      viewport.appendChild(map);
      wrap.appendChild(viewport);
      work.appendChild(wrap);
      viewportEl = viewport;
      fitMap();
      prevPiles = {};
      defs.forEach(function (d) { prevPiles[d.key] = piles[d.key] || 0; });
      prevTotal = total;
    },
  };
})();
