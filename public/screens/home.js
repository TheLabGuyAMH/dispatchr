// Home screen: top line and the map of five piles on a board the owner
// can move and zoom. Every pile is a button. Numbers come from the
// state; no AI is called.
window.HomeScreen = (function () {
  var MAP_W = 760;
  var MAP_H = 440;
  var MIN_ZOOM = 0.4;
  var MAX_ZOOM = 2.5;
  var ZOOM_STEP = 0.2;
  var KEEP = 80;
  var DRAG_PX = 5;
  // The place and zoom live outside render, so a redraw (state change,
  // coming back to Home, Greenhand show/hide) cannot reset them. Only
  // the owner's own moves and the buttons change them.
  var view = { x: 0, y: 0, zoom: 1, centered: false };
  var boardEl = null;
  var layerEl = null;
  var zoomBtn = null;
  var prevPiles = null;
  var prevTotal = null;
  // Section Q: map starts closed, only the dark block shows.
  var mapOpen = false;
  var justOpened = false;

  function reduced() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }

  function boardSize(board) {
    var w = board && typeof board.clientWidth === "number" ? board.clientWidth : 0;
    var h = board && typeof board.clientHeight === "number" ? board.clientHeight : 0;
    return { w: w, h: h };
  }

  function clampNum(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function clampZoom(z) {
    return clampNum(z, MIN_ZOOM, MAX_ZOOM);
  }

  // At least KEEP pixels of the map stay in view in each direction.
  function clampView(board) {
    var s = boardSize(board);
    if (!s.w || !s.h) return;
    view.x = clampNum(view.x, KEEP - MAP_W * view.zoom, s.w - KEEP);
    view.y = clampNum(view.y, KEEP - MAP_H * view.zoom, s.h - KEEP);
  }

  function apply() {
    if (layerEl) {
      layerEl.style.transform =
        "translate(" + Math.round(view.x) + "px, " + Math.round(view.y) + "px) scale(" + view.zoom + ")";
    }
    if (zoomBtn) zoomBtn.textContent = Math.round(view.zoom * 100) + "%";
  }

  // Dark block centre (the map centre) in the middle of the board.
  function centerOn(board) {
    var s = boardSize(board);
    if (!s.w || !s.h) return false;
    view.x = s.w / 2 - (MAP_W * view.zoom) / 2;
    view.y = s.h / 2 - (MAP_H * view.zoom) / 2;
    clampView(board);
    apply();
    return true;
  }

  function zoomAt(board, px, py, next) {
    next = clampZoom(next);
    var mx = (px - view.x) / view.zoom;
    var my = (py - view.y) / view.zoom;
    view.zoom = next;
    view.x = px - mx * next;
    view.y = py - my * next;
    clampView(board);
    apply();
  }

  function moveBy(board, dx, dy) {
    view.x += dx;
    view.y += dy;
    clampView(board);
    apply();
  }

  function posOn(board, e) {
    var r = board.getBoundingClientRect ? board.getBoundingClientRect() : { left: 0, top: 0 };
    return { x: (e.clientX || 0) - (r.left || 0), y: (e.clientY || 0) - (r.top || 0) };
  }

  // Board height: all the height left in the window under the top line,
  // never less than 460. Width stays 100% in CSS; showing or hiding
  // Greenhand only changes how much of the board is in view.
  function sizeBoard(board) {
    try {
      var work = board.parentNode;
      if (!work) return;
      var r = board.getBoundingClientRect ? board.getBoundingClientRect() : null;
      var wr = work.getBoundingClientRect ? work.getBoundingClientRect() : null;
      var pad = 32;
      try {
        pad = parseFloat(window.getComputedStyle(work).paddingBottom) || 0;
      } catch (e) {}
      var avail = 0;
      if (r && wr && wr.bottom) avail = wr.bottom - pad - r.top;
      else if (work.clientHeight) avail = work.clientHeight - (r && wr ? r.top - wr.top : 0) - pad;
      if (avail >= 460) board.style.height = Math.round(avail) + "px";
      else board.style.height = "460px";
    } catch (e) {
      board.style.height = "460px";
    }
  }

  window.addEventListener("resize", function () {
    if (!boardEl) return;
    sizeBoard(boardEl);
    if (!view.centered && centerOn(boardEl)) view.centered = true;
    clampView(boardEl);
    apply();
  });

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
      // After Clear everything (messages go to zero) close the map again.
      if (total === 0 && prevTotal !== null && prevTotal > 0) { mapOpen = false; justOpened = false; }

      function go(screen, tab) {
        if (tab && window.MessagesScreen && window.MessagesScreen.setTab) {
          window.MessagesScreen.setTab(tab);
        }
        var btn = document.querySelector('.rail-item[data-screen="' + screen + '"]');
        if (btn) btn.click();
      }

      // Top line with the Greenhand picture (44 high, section L).
      var top = h("div", "home-top");
      top.innerHTML = '<img class="gh-img-home" src="/greenhand.svg" alt="">';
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

      // The board: one inner layer holds the whole map at real size
      // (760x440, piles 210x100) and one transform moves and zooms it.
      // The map is never scaled to the work width.
      var board = h("div", "home-board");
      var layer = h("div", "home-map-layer");
      var map = h("div", "home-map");
      var svg = h("svg", "home-lines");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML =
        '<line x1="380" y1="220" x2="380" y2="58" stroke="var(--leaf)" stroke-width="3"/>' +
        '<line x1="380" y1="220" x2="145" y2="220" stroke="var(--rule)" stroke-width="3"/>' +
        '<line x1="380" y1="220" x2="615" y2="220" stroke="var(--rule)" stroke-width="3"/>' +
        '<line x1="380" y1="220" x2="195" y2="375" stroke="var(--rule)" stroke-width="3"/>' +
        '<line x1="380" y1="220" x2="565" y2="375" stroke="var(--rule)" stroke-width="3"/>';
      map.appendChild(svg);

      // Dark block as a button: first press opens the map, later
      // presses go to the Messages screen.
      var mid = h("button", "home-mid");
      mid.setAttribute("type", "button");
      mid.setAttribute("aria-label", (mapOpen ? "See all messages. " : "Open the map. ") + total + " messages this morning.");
      mid.setAttribute("title", mapOpen ? "See all messages" : "Open the map");
      var midFlip = prevTotal !== null && prevTotal !== total ? " count-flip" : "";
      mid.appendChild(h("span", "home-mid-num" + midFlip, String(total)));
      mid.appendChild(h("span", "home-mid-sub", "Messages this morning"));
      map.appendChild(mid);

      var defs = [
        { key: "Need your answer", name: "Need your answer", pos: "home-pos-need", pile: "pile-need", small: "Start here", smallCls: "home-small-need", go: function () { go("questions"); } },
        { key: "On trucks", name: "On trucks", pos: "home-pos-trucks", pile: "pile-trucks", small: trucksToday + " trucks today", go: function () { go("trucks"); } },
        { key: "Urgent replies waiting", name: "Urgent replies waiting", pos: "home-pos-urgent", pile: "pile-urgent", small: "No truck today", go: function () { go("messages", "Urgent replies waiting"); } },
        { key: "Not today", name: "Not today", pos: "home-pos-nottoday", pile: "pile-nottoday", small: "Honest reply is ready", go: function () { go("messages", "Not today"); } },
        { key: "Set aside", name: "Set aside", pos: "home-pos-aside", pile: "pile-aside", small: "Spam or wrong number", go: function () { go("messages", "Set aside"); } },
      ];

      // Closed at first: only the dark block shows. Once opened the
      // piles and lines appear, easing out over about 300ms. Reduced
      // motion shows them at once.
      var isReduced = reduced();
      svg.style.display = mapOpen ? "" : "none";
      if (mapOpen && justOpened && !isReduced) svg.classList.add("lines-in");
      defs.forEach(function (d, i) {
        var count = piles[d.key] || 0;
        var stack = h("div", "home-stack " + d.pos);
        if (!mapOpen) stack.style.display = "none";
        if (count > 1) {
          var b1 = h("div", "home-back " + d.pile);
          b1.style.transform = "translate(8px, 8px)";
          var b2 = h("div", "home-back " + d.pile);
          b2.style.transform = "translate(4px, 4px)";
          stack.appendChild(b1);
          stack.appendChild(b2);
        }
        // Home piles arrive in turn on a fresh show only (opts.animate),
        // never on a state refresh. A pile count that changed flips once.
        // The first opening uses the same arrival movement but over
        // about 300ms; after that piles behave exactly as now.
        var arrive = "";
        if (mapOpen) {
          if (justOpened && !isReduced) arrive = " pile-open";
          else if (opts && opts.animate) arrive = " pile-in";
        }
        var btn = h("button", "home-pile " + d.pile + arrive);
        if (arrive === " pile-in") btn.style.animationDelay = (i * 60) + "ms";
        else if (arrive === " pile-open") btn.style.animationDelay = (i * 30) + "ms";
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
      justOpened = false;
      mid.addEventListener("click", function (e) {
        if (e && e.stopPropagation && drag && drag.suppress) return;
        if (!mapOpen) {
          // First press opens the map without a reload.
          mapOpen = true;
          justOpened = true;
          // Re-render immediately to show piles; the next state
          // refresh keeps it open.
          if (boardEl && layerEl) {
            // Toggle the existing DOM if it is still mounted, then
            // force a redraw by re-invoking render through the
            // current work element.
          }
          svg.style.display = "";
          if (!reduced() && svg.classList) svg.classList.add("lines-in");
          var stacks = map.querySelectorAll(".home-stack");
          for (var k = 0; k < stacks.length; k++) {
            stacks[k].style.display = "";
            var b = stacks[k].querySelector(".home-pile");
            if (b && !reduced()) {
              b.classList.add("pile-open");
              b.style.animationDelay = (k * 30) + "ms";
            }
          }
          mid.setAttribute("aria-label", "See all messages. " + total + " messages this morning.");
          mid.setAttribute("title", "See all messages");
          // Remember the new total for the next render's clear check.
          // Keep justOpened true so a refresh right after does not
          // hide the animation, but it is already cleared above for
          // this render; the DOM toggle is enough.
          justOpened = false;
        } else {
          go("messages");
        }
      });

      // Four buttons in one white pill, bottom right of the board.
      var controls = h("div", "home-controls");
      var outBtn = h("button", "home-zoom-btn", "\u2212");
      outBtn.setAttribute("type", "button");
      outBtn.setAttribute("aria-label", "Zoom out");
      outBtn.setAttribute("title", "Zoom out");
      var resetBtn = h("button", "home-zoom-btn home-zoom-label", "100%");
      resetBtn.setAttribute("type", "button");
      resetBtn.setAttribute("aria-label", "Reset zoom");
      resetBtn.setAttribute("title", "Reset zoom");
      var inBtn = h("button", "home-zoom-btn", "+");
      inBtn.setAttribute("type", "button");
      inBtn.setAttribute("aria-label", "Zoom in");
      inBtn.setAttribute("title", "Zoom in");
      var fitBtn = h("button", "home-zoom-btn", "Fit");
      fitBtn.setAttribute("type", "button");
      fitBtn.setAttribute("aria-label", "Fit the map");
      fitBtn.setAttribute("title", "Fit the map");
      outBtn.addEventListener("click", function () {
        var sz = boardSize(board);
        zoomAt(board, sz.w / 2, sz.h / 2, view.zoom - ZOOM_STEP);
      });
      resetBtn.addEventListener("click", function () {
        view.zoom = 1;
        if (!centerOn(board)) apply();
      });
      inBtn.addEventListener("click", function () {
        var sz = boardSize(board);
        zoomAt(board, sz.w / 2, sz.h / 2, view.zoom + ZOOM_STEP);
      });
      fitBtn.addEventListener("click", function () {
        var sz = boardSize(board);
        if (!sz.w || !sz.h) return;
        view.zoom = clampZoom(Math.min(sz.w / MAP_W, sz.h / MAP_H));
        view.x = (sz.w - MAP_W * view.zoom) / 2;
        view.y = (sz.h - MAP_H * view.zoom) / 2;
        clampView(board);
        apply();
      });
      controls.appendChild(outBtn);
      controls.appendChild(resetBtn);
      controls.appendChild(inBtn);
      controls.appendChild(fitBtn);

      layer.appendChild(map);
      board.appendChild(layer);
      board.appendChild(controls);
      work.appendChild(board);
      boardEl = board;
      layerEl = layer;
      zoomBtn = resetBtn;

      // Dragging: pointer events on the board. A press and release
      // within 5px still opens the pile; a longer press moves the map
      // and the pile does not open.
      var drag = { active: false, id: null, sx: 0, sy: 0, vx: 0, vy: 0, moved: false, suppress: false };
      function onMove(e) {
        if (!drag.active) return;
        if (e.pointerId != null && drag.id != null && e.pointerId !== drag.id) return;
        var dx = (e.clientX || 0) - drag.sx;
        var dy = (e.clientY || 0) - drag.sy;
        var dist = Math.hypot ? Math.hypot(dx, dy) : Math.abs(dx) + Math.abs(dy);
        if (!drag.moved && dist > DRAG_PX) {
          drag.moved = true;
          board.classList.add("dragging");
        }
        if (drag.moved) {
          view.x = drag.vx + dx;
          view.y = drag.vy + dy;
          clampView(board);
          apply();
        }
      }
      function onUp(e) {
        if (!drag.active) return;
        if (e.pointerId != null && drag.id != null && e.pointerId !== drag.id) return;
        drag.active = false;
        board.classList.remove("dragging");
        if (drag.moved) drag.suppress = true;
        if (window.removeEventListener) {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
        }
      }
      board.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest(".home-controls")) return;
        drag.active = true;
        drag.id = e.pointerId != null ? e.pointerId : null;
        drag.sx = e.clientX || 0;
        drag.sy = e.clientY || 0;
        drag.vx = view.x;
        drag.vy = view.y;
        drag.moved = false;
        if (window.addEventListener) {
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
          window.addEventListener("pointercancel", onUp);
        }
      });
      // A drag that ends on a pile must not open it: swallow the click
      // that follows the release, in the capture phase before the pile.
      board.addEventListener("click", function (e) {
        if (!drag.suppress) return;
        drag.suppress = false;
        if (e.stopPropagation) e.stopPropagation();
        if (e.preventDefault) e.preventDefault();
      }, true);

      // Wheel (and two-finger scroll) zooms the map in and out around
      // the pointer with no key held; it no longer moves the map.
      // Moving the map is done by pressing and dragging. The page
      // behind does not scroll while the pointer is over the board.
      board.addEventListener("wheel", function (e) {
        if (e.preventDefault) e.preventDefault();
        // Normalise deltaY so one ordinary notch is about a tenth
        // of the present zoom; trackpad sends many small turns which
        // then change the zoom proportionally and smoothly.
        var dy = e.deltaY || 0;
        // deltaMode 1 is lines (one notch is about 3 lines ~100px).
        if (e.deltaMode === 1) dy = dy * 33;
        if (!dy) return;
        // Wheel away from the owner (deltaY negative) zooms in.
        var f = Math.exp(-dy * 0.001);
        var p = posOn(board, e);
        zoomAt(board, p.x, p.y, view.zoom * f);
      }, { passive: false });

      sizeBoard(board);
      if (!view.centered) {
        if (centerOn(board)) view.centered = true;
        else apply();
      } else {
        clampView(board);
        apply();
      }
      prevPiles = {};
      defs.forEach(function (d) { prevPiles[d.key] = piles[d.key] || 0; });
      prevTotal = total;
    },
    // Section Q: used when Clear everything closes the map again.
    resetClosed: function () { mapOpen = false; justOpened = false; },
    isOpen: function () { return mapOpen; },
  };
})();
