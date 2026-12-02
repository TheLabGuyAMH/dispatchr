// The customer's inquiry form at /inquiry. Sends one message to /incoming.
(function () {
  fetch("/state").then(function (r) { return r.json(); }).then(function (s) {
    var name = s && s.settings && s.settings.shopName;
    if (name) {
      document.title = "Request service — " + name;
      var shop = document.querySelector(".inq-shop");
      if (shop) shop.textContent = name;
    }
  }).catch(function () {});
  var form = document.getElementById("inqForm");
  var done = document.getElementById("inqDone");
  var err = document.getElementById("inqError");
  var text = document.getElementById("inqText");
  var phone = document.getElementById("inqPhone");
  var send = document.getElementById("inqSend");
  var again = document.getElementById("inqAgain");

  function showError(message) {
    err.textContent = message;
    err.hidden = false;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.hidden = true;
    send.disabled = true;
    send.textContent = "Sending...";
    fetch("/incoming", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.value, phone: phone.value.trim(), sample: false }),
    })
      .then(function (resp) {
        return resp.text().then(function (body) {
          return { ok: resp.ok, body: body };
        });
      })
      .then(function (result) {
        send.disabled = false;
        send.textContent = "Send";
        if (!result.ok) {
          showError(result.body);
          return;
        }
        form.hidden = true;
        done.hidden = false;
      })
      .catch(function () {
        send.disabled = false;
        send.textContent = "Send";
        showError("We could not send your message. Please try again.");
      });
  });

  again.addEventListener("click", function () {
    text.value = "";
    phone.value = "";
    err.hidden = true;
    done.hidden = true;
    form.hidden = false;
    text.focus();
  });
})();
