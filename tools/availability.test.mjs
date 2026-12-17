import test from "node:test";
import assert from "node:assert/strict";
import {initialSettings, copyHours, sameHours, validInterval, sortedHours, rangeDays, addException, unchanged, intervalLabel} from "../components/availability-model.ts";

test("copy replaces hours, enables days, and skips identical schedules",()=>{
  const original=initialSettings.week;
  const changed=copyHours(original,0,[1,2,6]);
  assert.ok(sameHours(changed[0],changed[1]));
  assert.ok(sameHours(changed[0],changed[6]));
  assert.equal(changed[6].enabled,true);
  assert.notEqual(changed[0].hours,changed[1].hours);
  assert.equal(changed[1].hours.length,2);
  assert.deepEqual(copyHours(changed,0,[1,2,6]),changed);
  assert.equal(original[6].enabled,false);
});

test("interval validation rejects overlap, reversed and malformed ranges",()=>{
  const h=initialSettings.week[0].hours;
  assert.equal(validInterval(h,{start:"12:00",end:"14:00"}),false);
  assert.equal(validInterval(h,{start:"19:00",end:"18:00"}),false);
  assert.equal(validInterval(h,{start:"24:00",end:"25:00"}),false);
  assert.equal(validInterval(h,{start:"19:00",end:"21:00"}),true);
  assert.equal(validInterval(h,h[0],0),true);
  assert.deepEqual(sortedHours([...h].reverse()),h);
  assert.equal(intervalLabel(h[0]),"10:00 AM – 1:00 PM");
});

test("unavailable dates count inclusive days and reject overlapping ranges",()=>{
  const existing=initialSettings.exceptions;
  assert.equal(rangeDays("2026-10-20","2026-10-22"),3);
  assert.equal(addException(existing,{start:"2026-10-18",end:"2026-10-20",note:"Overlap"}),existing);
  const added=addException(existing,{start:"2026-10-20",end:"2026-10-22",note:"Goa shoot"});
  assert.equal(added.length,2);
  assert.equal(existing.length,1);
  assert.equal(unchanged(initialSettings,{...initialSettings,exceptions:added}),false);
});
