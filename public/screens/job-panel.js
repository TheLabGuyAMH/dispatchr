// Job panel: opens over the right side. No destination field for now.
window.JobPanel = {
  show: function (root, msg) {
    function h(tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text != null) el.textContent = text;
      return el;
    }

    var r = msg.reading;
    var isJob = r && r.kind !== "spam" && r.kind !== "wrong number";
    var name = r && r.name && r.name !== "unknown" ? r.name : "No name given";
    var phone = "";
    if (r && r.phone && r.phone !== "unknown") phone = r.phone;
    else if (!r && msg.phone) phone = msg.phone;
    else if (r && msg.phone && r.phone === "unknown") phone = msg.phone;
    var place = r && r.place && r.place !== "unknown" ? r.place : "No address given";
    var what = r ? (isJob ? r.problem || "" : "Not a job") : "Not yet read";
    var reply = r && r.reply ? r.reply : "";
    var urgencyColors = { emergency: "var(--emergency)", "same day": "var(--sameday)", routine: "var(--routine)" };
    var dotCls = { emergency: "dot dot-emergency", "same day": "dot dot-sameday", routine: "dot dot-routine" };
    var labels = { emergency: "Emergency", "same day": "Same day", routine: "Routine" };

    root.innerHTML = "";
    var overlay = h("div", "panel-overlay");
    var panel = h("div", "job-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Job panel for " + name);
    panel.style.borderLeftColor = r && urgencyColors[r.urgency] ? urgencyColors[r.urgency] : "var(--rule)";

    var head = h("div", "jp-head");
    head.appendChild(h("h2", "jp-name", name));
    var closeBtn = h("button", "btn btn-light btn-small", "Close");
    closeBtn.addEventListener("click", function () { window.JobPanel.close(root); });
    head.appendChild(closeBtn);
    panel.appendChild(head);

    var fields = h("div", "jp-fields");
    function field(label, valueEl) {
      fields.appendChild(h("span", "jp-label", label));
      fields.appendChild(valueEl);
    }
    field("What", h("span", "jp-value", what));
    field("Where", h("span", "jp-value", place));
    field("Phone", h("span", "jp-value", phone || "No phone given"));
    var urgent = h("span", "jp-value");
    if (msg.status === "Read" && r && labels[r.urgency]) {
      urgent.appendChild(h("span", dotCls[r.urgency]));
      urgent.appendChild(document.createTextNode(labels[r.urgency]));
    } else {
      urgent.textContent = msg.status;
    }
    field("How urgent", urgent);
    var tag = r && r.tag ? r.tag : r && r.hazard === "gas" ? "Gas" : r && r.hazard === "carbon monoxide" ? "Carbon monoxide" : "";
    if (tag) field("Tag", h("span", "jp-value", tag));
    panel.appendChild(fields);

    panel.appendChild(h("p", "jp-heading", "What they said"));
    panel.appendChild(h("p", "jp-said", msg.text || ""));
    panel.appendChild(h("p", "jp-heading", "Reply ready to send"));
    panel.appendChild(h("p", "jp-quote", reply || "No reply yet."));
    if (reply) {
      var note = tag
        ? "Fixed safety wording. You send it. Nothing goes out on its own."
        : "Drafted by Greenhand, for you to send. You send it. Nothing goes out on its own.";
      panel.appendChild(h("p", "jp-note", note));
    }

    var actions = h("div", "jp-actions");
    if (phone) {
      var sms = h("a", "btn btn-dark", "Text this reply");
      sms.href = "sms:" + phone + "?body=" + encodeURIComponent(reply);
      actions.appendChild(sms);
      var call = h("a", "btn btn-outline", "Call");
      call.href = "tel:" + phone;
      actions.appendChild(call);
    }
    if (reply) {
      var copyBtn = h("button", "btn btn-light", "Copy");
      copyBtn.addEventListener("click", function () {
        function done() {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy"; }, 2000);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(reply).then(done, function () {});
        }
      });
      actions.appendChild(copyBtn);
    }
    panel.appendChild(actions);

    overlay.appendChild(panel);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) window.JobPanel.close(root);
    });
    root.appendChild(overlay);
  },
  close: function (root) {
    root.innerHTML = "";
  },
};
