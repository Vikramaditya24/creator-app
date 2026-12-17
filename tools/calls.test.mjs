import test from "node:test";
import assert from "node:assert/strict";
import {schedule} from "../components/requests.ts";
import {activeCalls, callPhase, countdown, minute, notificationKey, opensAt, previewTime, shouldRemind, startAt, callDescription, timeLabel} from "../components/call-model.ts";

const calls=schedule({}).upcoming;
const [kabir,ananya,meera]=calls;

test("join opens exactly ten minutes early, becomes live at start and ends at duration",()=>{
  assert.equal(startAt(kabir),0);
  assert.equal(callPhase(kabir,-10*minute-1),"waiting");
  assert.equal(callPhase(kabir,-10*minute),"soon");
  assert.equal(callPhase(kabir,-1),"soon");
  assert.equal(callPhase(kabir,0),"live");
  assert.equal(callPhase(kabir,30*minute-1),"live");
  assert.equal(callPhase(kabir,30*minute),"ended");
  assert.equal(opensAt(kabir),"3:50 PM");
  assert.equal(timeLabel(kabir),"4:00 PM");
  assert.equal(countdown(-previewTime()),"2h 15m");
  assert.equal(countdown(-previewTime("soon")),"8 min");
  assert.equal(callDescription(kabir),"Video · 30 min");
});

test("later and accepted calls use their own start times; cancellation and expiry remove them",()=>{
  assert.equal(startAt(ananya),(2*1440+120)*minute);
  assert.equal(opensAt(ananya),"5:50 PM");
  assert.equal(activeCalls(calls,["Kabir Singh"],previewTime())[0],ananya);
  assert.deepEqual(activeCalls(calls,[],30*minute),[ananya,meera]);
  const accepted=schedule({"Rohan Mehta":{status:"accepted"}}).upcoming.find(c=>c[2]==="Rohan Mehta");
  assert.equal(opensAt(accepted),"10:50 AM");
});

test("snoozing waits five minutes and never suppresses the live reminder",()=>{
  const now=-10*minute;
  const until=now+5*minute;
  assert.equal(shouldRemind("waiting",false,-Infinity,now-1),false);
  assert.equal(shouldRemind("soon",false,-Infinity,now),true);
  assert.equal(shouldRemind("soon",false,until,until-1),false);
  assert.equal(shouldRemind("soon",false,until,until),true);
  assert.equal(shouldRemind("soon",true,until,until),false);
  assert.equal(shouldRemind("live",false,10*minute,0),true);
  assert.notEqual(notificationKey(kabir,"soon"),notificationKey(kabir,"live"));
});
