import test from "node:test";
import assert from "node:assert/strict";
import { alternatives, cropGeometry, usernameError } from "../components/profile.ts";

test("taken handles and Figma suggestions", () => {
  assert.match(usernameError("AANYA"), /taken/);
  assert.deepEqual(alternatives("Aanya","Kapoor"), ["aanya.kapoor","aanya_k","itsaanya"]);
  for (const s of ["x", "a..b", ".hello", "name!", "a".repeat(31)]) assert.ok(usernameError(s));
  assert.equal(usernameError("aanya.kapoor"), "");
});
test("saved crop stays inside portrait, landscape and square photos", () => {
  for (const [w,h] of [[640,960],[900,420],[500,500]]) {
    for (const zoom of [.75,1,2,3]) for (const x of [-10,0,10]) for (const y of [-10,0,10]) {
      const g = cropGeometry(w,h,zoom,x,y);
      assert.ok(g.left>=-1e-8 && g.top>=-1e-8);
      assert.ok(g.left+g.side<=w+1e-8 && g.top+g.side<=h+1e-8);
      assert.ok(Math.abs(g.side*g.scale-280/376)<1e-8);
    }
  }
});
