import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {freshWorkspace,validWorkspace} from "../lib/workspace-model.ts";
import {WorkspaceStore} from "../lib/workspace-store.ts";

test("workspace accepts defaults and real demo decisions, rejects invalid state",()=>{
  const value=freshWorkspace();
  assert.equal(validWorkspace(value),true);
  value.decisions["Priya Sharma"]={status:"accepted"};
  value.cancelled=["Priya Sharma","Kabir Singh"];
  assert.equal(validWorkspace(value),true);
  assert.equal(validWorkspace({...value,cancelled:["Unknown"]}),false);
  assert.equal(validWorkspace({...value,stage:"dashboard"}),false);
  assert.equal(validWorkspace({...value,profile:{first:"A",last:"B",username:"admin",photo:"data:image/png;base64,AAAA"}}),false);
  assert.equal(validWorkspace({...value,theme:{accent:"#fff",font:"Geist"}}),false);
  assert.equal(validWorkspace({...value,settings:{...value.settings,videoPrice:-100}}),false);
  assert.equal(validWorkspace({...value,settings:{...value.settings,week:[{enabled:true,hours:[]}]}}),false);
  const invalid=structuredClone(value);
  invalid.settings.week[0].hours.push({start:"11:00",end:"12:00"});
  assert.equal(validWorkspace(invalid),false);
  const nonDate=structuredClone(value);
  nonDate.settings.exceptions[0].start="2026-02-30";
  assert.equal(validWorkspace(nonDate),false);
});

test("SQLite persists workspaces across connections and isolates browser and sample scope",()=>{
  const dir=mkdtempSync(join(tmpdir(),"creators-workspace-"));
  const db=join(dir,"test.sqlite");
  let store=new WorkspaceStore(db);
  try{
    const value=freshWorkspace();
    value.settings.videoPrice=2000;
    value.decisions["Rohan Mehta"]={status:"accepted"};
    store.put("browser-a","creator",value);
    store.close();
    store=new WorkspaceStore(db);
    assert.deepEqual(store.get("browser-a","creator"),value);
    assert.equal(store.get("browser-b","creator"),null);
    assert.equal(store.get("browser-a","sample"),null);
    store.put("browser-a","sample",freshWorkspace());
    store.delete("browser-a","creator");
    assert.equal(store.get("browser-a","creator"),null);
    assert.deepEqual(store.get("browser-a","sample"),freshWorkspace());
  }finally{store.close();rmSync(dir,{recursive:true,force:true})}
});
