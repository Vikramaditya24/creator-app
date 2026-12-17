import test from "node:test";
import assert from "node:assert/strict";
import {schedule,requests} from "../components/requests.ts";

const [priya,rohan]=requests;
const accept={status:"accepted"};
const decline={status:"declined",message:"Sorry",sendLink:true,reason:"Other"};

test("accepting in reverse order inserts each call once by date",()=>{
  const result=schedule({[rohan.name]:accept,[priya.name]:accept});
  assert.equal(result.pending.length,0);
  assert.deepEqual(result.upcoming.map(row=>row[1]),["5","7","8","9","10"]);
  assert.match(result.upcoming[2][3],/4:00.*4:30 PM.*1,500/);
  assert.equal(schedule({}).upcoming.length,3);
});

test("decline and undo preserve another accepted call",()=>{
  const decisions={[rohan.name]:accept,[priya.name]:decline};
  assert.equal(schedule(decisions).pending.length,0);
  const restored=schedule({...decisions,[priya.name]:undefined});
  assert.deepEqual(restored.pending,[priya]);
  assert.equal(restored.upcoming.length,4);
  assert.equal(restored.upcoming[2][2],rohan.name);
});
