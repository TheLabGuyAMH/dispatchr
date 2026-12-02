// Sample loader: sends the 23 fictional messages to /incoming one at a time,
// half a second apart, each marked as a sample. Run: node sample/load.js
const fs = require("fs");
const path = require("path");
const http = require("http");

const PORT = process.env.PORT || 3000;
const HOST = "127.0.0.1";
const FILE = path.join(__dirname, "messages.json");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function postOne(text, phone) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ text, phone, sample: true });
    const req = http.request(
      {
        host: HOST,
        port: PORT,
        path: "/incoming",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          if (res.statusCode >= 200 && res.statusCode < 300) resolve(data);
          else reject(new Error("Server said " + res.statusCode + ": " + data));
        });
      }
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  const raw = fs.readFileSync(FILE, "utf8");
  const data = JSON.parse(raw);
  const list = data.messages || [];
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    try {
      await postOne(m.text, m.phone || "");
      process.stdout.write("sent " + (i + 1) + "/" + list.length + "\n");
    } catch (e) {
      process.stderr.write("failed " + (i + 1) + ": " + e.message + "\n");
      process.exitCode = 1;
      return;
    }
    if (i < list.length - 1) await sleep(500);
  }
}

main().catch((e) => {
  process.stderr.write("load error: " + e.message + "\n");
  process.exitCode = 1;
});
