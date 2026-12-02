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
    "<title>Record of AI use</title>\n<style>" +
    "body{font-family:sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#222}" +
    "table{border-collapse:collapse;width:100%;font-size:14px}" +
    "th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}" +
    "th{background:#f2f2f2}" +
    ".totals{border:1px solid #ccc;padding:12px 16px;margin-bottom:16px;background:#fafafa}" +
    "</style>\n</head>\n<body>\n<h1>Record of AI use</h1>\n" +
    '<div class="totals"><p>Number of calls: ' + t.calls + "</p>" +
    "<p>Tokens in: " + (t.tokensIn || 0) + "</p>" +
    "<p>Tokens out: " + (t.tokensOut || 0) + "</p>" +
    "<p>Total cost: " + money(t.cost) + "</p>" +
    "<p>Today's cost: " + money(today) + " of " + money(limit) + " daily limit</p></div>\n" +
    table + "\n<p><a href=\"/\">Back to Dispatchr</a></p>\n</body>\n</html>"
  );
}

module.exports = { pageHtml };
