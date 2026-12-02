// The record of AI use (section H): a plain page at /usage with the totals
// at the top and a table of calls from usage.jsonl.
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(n) {
  return "$" + Number(n || 0).toFixed(4);
}

function pageHtml(totals, today, dailyLimit, entries) {
  const t = totals || { calls: 0, tokensIn: 0, tokensOut: 0, cost: 0 };
  const limit = Number(dailyLimit == null ? 0.5 : dailyLimit);
  const rows = (entries || []).slice().reverse();
  let table;
  if (rows.length === 0) {
    table = '<p>No calls yet.</p>';
  } else {
    const body = rows
      .map((r) => {
        const nums = Array.isArray(r.numbers) ? r.numbers.join(", ") : String(r.numbers == null ? "" : r.numbers);
        return (
          "<tr><td>" + esc(r.time) + "</td><td>" + esc(r.purpose) + "</td><td>" +
          esc(nums) + "</td><td>" + esc(r.tokensIn || 0) + "</td><td>" + esc(r.tokensOut || 0) +
          "</td><td>" + esc(money(r.cost)) + "</td><td>" + esc(r.ok ? "yes" : "no") + "</td></tr>"
        );
      })
      .join("");
    table =
      "<table><thead><tr><th>Time</th><th>Purpose</th><th>Messages</th><th>Tokens in</th>" +
      "<th>Tokens out</th><th>Cost</th><th>Worked</th></tr></thead><tbody>" + body + "</tbody></table>";
  }

  return (
    '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "<title>Record of AI use</title><link rel=\"icon\" type=\"image/svg+xml\" href=\"/dispatchr.svg\">\n<style>" +
    ":root{--forest:#0f2a1f;--on-forest-2:#b9c9c0;--leaf:#2fa568;--deep-leaf:#1b6b45;--hand:#1f7a4d;--board:#f3efe6;--board-edge:#e0d9cb;--board-panel:#faf7f0;--gh-box:#e8f4ec;--paper:#ffffff;--panel:var(--board-panel);--ink:#16202a;--ink-2:#3e4c59;--rule:var(--board-edge);--rule-strong:#aeb9c2;--hand-soft:var(--gh-box);--shadow-sm:0 1px 3px rgba(0,0,0,.06),0 2px 8px rgba(0,0,0,.06);--shadow-md:0 2px 4px rgba(0,0,0,.06),0 8px 24px rgba(0,0,0,.06);--shadow-lg:0 4px 8px rgba(0,0,0,.06),0 16px 40px rgba(0,0,0,.06)}" +
    "body{font-family:Archivo,system-ui,-apple-system,sans-serif;background:var(--board);color:var(--ink);margin:0;padding:0;font-size:15px;line-height:1.45}" +
    ".band{background:var(--forest)}" +
    ".band-inner{max-width:960px;margin:0 auto;padding:24px 20px}" +
    ".band h1{font-size:28px;font-weight:700;letter-spacing:-0.015em;margin:0;color:var(--paper)}" +
    ".wrap{max-width:960px;margin:0 auto;padding:28px 20px 40px}" +
    "table{border-collapse:separate;border-spacing:0;width:100%;font-size:14px;background:var(--paper);border:1px solid var(--rule);border-radius:12px;overflow:hidden;box-shadow:var(--shadow-sm)}" +
    "th,td{border-bottom:1px solid var(--rule);padding:9px 12px;text-align:left}" +
    "th{background:var(--panel);font-size:13px;color:var(--ink-2)}" +
    "tbody tr:last-child td{border-bottom:0}" +
    ".totals{border:1px solid var(--rule);border-radius:12px;padding:16px 20px;margin-bottom:18px;background:var(--paper);box-shadow:var(--shadow-sm)}" +
    ".totals p{margin:0 0 6px;font-size:14px;color:var(--ink);line-height:1.5}" +
    ".totals p:last-child{margin-bottom:0}" +
    "a{color:var(--hand);font-weight:600}" +
    "</style>\n</head>\n<body>\n<div class=\"band\"><div class=\"band-inner\"><h1>Record of AI use</h1></div></div>\n" +
    '<div class="wrap"><div class="totals"><p>Number of calls: <strong>' + t.calls + '</strong></p>' +
    "<p>Tokens in: <strong>" + (t.tokensIn || 0) + "</strong></p>" +
    "<p>Tokens out: <strong>" + (t.tokensOut || 0) + "</strong></p>" +
    "<p>Total cost: <strong>" + money(t.cost) + "</strong></p>" +
    "<p>Today's cost: <strong>" + money(today) + "</strong> of " + money(limit) + " daily limit</p></div>\n" +
    table + "\n<p><a href=\"/\">Back to Dispatchr</a></p></div>\n</body>\n</html>"
  );
}

module.exports = { pageHtml };
