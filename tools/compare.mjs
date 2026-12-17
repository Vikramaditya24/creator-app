import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const file = process.argv[2];
if (!file) throw new Error("Supply a 1x PNG export of ACC-001.");
const reference = readFileSync(file);
if (reference.toString("ascii", 1, 4) !== "PNG" ||
    reference.readUInt32BE(16) !== 1440 || reference.readUInt32BE(20) !== 960) {
  throw new Error("Expected a 1440 by 960 PNG.");
}

const page = `<!doctype html>
<title>ACC-001 comparison</title>
<style>
body {margin:0}
main {isolation:isolate; position:relative; width:1440px; height:960px}
iframe,img {position:absolute; inset:0; border:none; width:100%; height:100%}
img {pointer-events:none; mix-blend-mode:difference}
</style>
<main>
<iframe title="Local build" src="http://127.0.0.1:3100/"></iframe>
<img src="/reference.png" alt="">
</main>
<button onclick="document.querySelector('img').hidden ^= true">Toggle difference</button>`;

createServer((req, res) => {
  const png = req.url === "/reference.png";
  res.setHeader("Content-Type", png ? "image/png" : "text/html");
  res.setHeader("Cache-Control", "no-store");
  res.end(png ? reference : page);
}).listen(3101, "127.0.0.1", () => console.log("Compare at http://127.0.0.1:3101"));
