import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const origin=process.env.CREATORS_TEST_ORIGIN||"http://localhost:3000";
const url=new URL("/api/workspace?scope=sample",origin);
const initial=await fetch(url);
assert.equal(initial.status,200);
const cookieHeader=initial.headers.get("set-cookie");
assert.match(cookieHeader,/HttpOnly/i);
assert.match(cookieHeader,/SameSite=strict/i);
if(url.protocol==="https:")assert.match(cookieHeader,/;\s*Secure\b/i);
const cookie=cookieHeader.split(";")[0];
const {workspace}=await initial.json();
const headers={cookie,"Content-Type":"application/json",origin:url.origin};
const request=(method,body,extra={})=>fetch(url,{method,headers:{...headers,...extra},...(body===undefined?{}:{body:JSON.stringify(body)})});
try{
  workspace.decisions["Priya Sharma"]={status:"accepted"};
  workspace.settings.videoPrice=1900;
  workspace.cancelled=["Kabir Singh"];
  assert.equal((await request("PUT",workspace)).status,200);
  assert.deepEqual((await (await request("GET")).json()).workspace,workspace);
  assert.equal((await request("PUT",{...workspace,settings:{...workspace.settings,videoPrice:-1}})).status,422);
  assert.equal((await request("PUT",workspace,{"sec-fetch-site":"cross-site",origin:"https://example.invalid"})).status,403);
  assert.equal((await request("PUT",workspace,{origin:"https://example.invalid"})).status,403);
  assert.equal((await fetch(url,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(workspace)})).status,403);
  const stranger=await fetch(url);
  assert.deepEqual((await stranger.json()).workspace.decisions,{});
  const creator=new URL("/api/workspace?scope=creator",origin);
  const creatorRequest=(method,body)=>fetch(creator,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})});
  const profileWorkspace=(await (await creatorRequest("GET")).json()).workspace;
  assert.deepEqual(profileWorkspace.decisions,{});
  profileWorkspace.stage="preview";
  profileWorkspace.profile={first:"Demo",last:"Creator",username:"demo.creator",photo:"data:image/png;base64,"+readFileSync("public/brand.png").toString("base64")};
  profileWorkspace.theme={accent:"#ff5000",font:"Figtree"};
  try {
    assert.equal((await creatorRequest("PUT",profileWorkspace)).status,200);
    assert.deepEqual((await (await creatorRequest("GET")).json()).workspace,profileWorkspace);
    assert.equal((await creatorRequest("PUT",{...profileWorkspace,profile:{...profileWorkspace.profile,photo:"https://example.invalid/photo.png"}})).status,422);
  }finally{await creatorRequest("DELETE")}
  assert.equal((await request("DELETE")).status,200);
  assert.deepEqual((await (await request("GET")).json()).workspace.decisions,{});
  console.log("Workspace HTTP checks passed: persistence, invalid data, cross-origin, session isolation, scope isolation, profile/photo/theme and reset.");
}finally{await request("DELETE")}

