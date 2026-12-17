import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const html = readFileSync(".next/server/app/index.html", "utf8")
  .split("<main")[1].split("</main>")[0].replaceAll("<!-- -->", "");

test("ACC-001 includes the sign-in controls in reference order", () => {
  let offset = -1;
  for (const copy of [
    "Welcome to Creators.app", "Please sign in or sign up below.",
    "Use Mobile Number", "you@email.com", "Continue with Email",
    "Sign in with Google", "Sign in with Apple",
  ]) {
    const next = html.indexOf(copy);
    assert.ok(next > offset, copy);
    offset = next;
  }
  assert.match(html, /<label for="contact">Email<\/label>/);
  assert.match(html, /<input id="contact" type="email"[^>]*required/);
  assert.match(html, /<button class="primary" disabled/);
});

test("local icons and Geist are present in the production build", () => {
  for (const [asset, width, height] of [
    ["brand", 72, 73], ["phone", 16, 17], ["google", 20, 21], ["apple", 20, 21],
  ]) {
    assert.ok(html.includes(`src="/${asset}.png"`));
    const png = readFileSync(`public/${asset}.png`);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height]);
  }
  assert.ok(readdirSync(".next/static/media").some(file => file.endsWith(".woff2")));
});
