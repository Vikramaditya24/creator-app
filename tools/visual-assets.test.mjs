import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";

test("reference call icons are present at the captured asset sizes",()=>{
  for(const [name,width,height] of [["video",15,13],["voice",14,14],["sparkle",18,17]]){
    const bytes=readFileSync("public/bookings/"+name+".png");
    assert.equal(bytes.toString("ascii",1,4),"PNG");
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[width,height]);
    assert.equal(bytes[25],6,"RGBA icon supports transparent backgrounds");
  }
});
test("decline note styling is scoped to its dialog rather than auth hints",()=>{
  const css=readFileSync("components/request-dialog.css","utf8");
  assert.doesNotMatch(css,/^\.note(?:\s|:)/m);
  assert.match(css,/\.fan-dialog \.note textarea/);
});
