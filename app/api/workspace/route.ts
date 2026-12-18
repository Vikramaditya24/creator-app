import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { freshWorkspace, MAX_BODY, validWorkspace, type Scope } from "../../../lib/workspace-model";
import { workspaceStore } from "../../../lib/workspace-store";
import { allowsWorkspaceWrite, workspaceCookieIsSecure } from "../../../lib/workspace-origin";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const cookie="creators_preview";
function response(body:unknown,status=200){return NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}})}
function scopeOf(req:NextRequest):Scope|null {
  const scope=req.nextUrl.searchParams.get("scope");
  return scope==="creator"||scope==="sample"?scope:null;
}
function idOf(req:NextRequest){
  const id=req.cookies.get(cookie)?.value;
  return id&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)?id:null;
}
function configuredOrigin(){return process.env.CREATORS_PUBLIC_ORIGIN||process.env.RENDER_EXTERNAL_URL}
function sameOrigin(req:NextRequest){
  // Render terminates TLS before forwarding to Next.js; its public URL is canonical.
  return allowsWorkspaceWrite(req.headers,req.nextUrl.href,configuredOrigin());
}
export async function GET(req:NextRequest) {
  const scope=scopeOf(req);
  if(!scope)return response({error:"Invalid scope"},400);
  const current=idOf(req),id=current||randomUUID();
  try{
    const res=response({workspace:workspaceStore().get(id,scope)||freshWorkspace()});
    if(!current)res.cookies.set(cookie,id,{httpOnly:true,sameSite:"strict",secure:workspaceCookieIsSecure(req.nextUrl.href,configuredOrigin()),path:"/",maxAge:60*60*24*30});
    return res;
  }catch{return response({error:"Workspace unavailable. Try again."},503)}
}
export async function PUT(req:NextRequest) {
  const scope=scopeOf(req),id=idOf(req);
  if(!scope)return response({error:"Invalid scope"},400);
  if(!id||!sameOrigin(req))return response({error:"Workspace session required"},403);
  if(!req.headers.get("content-type")?.startsWith("application/json"))return response({error:"Expected JSON"},415);
  if(Number(req.headers.get("content-length"))>MAX_BODY)return response({error:"Workspace too large"},413);
  try{
    const reader=req.body?.getReader();
    if(!reader)return response({error:"Missing workspace"},400);
    const chunks:Uint8Array[]=[];let length=0;
    while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>MAX_BODY){await reader.cancel();return response({error:"Workspace too large"},413)}chunks.push(value)}
    let value:unknown;
    try{value=JSON.parse(Buffer.concat(chunks).toString("utf8"))}catch{return response({error:"Invalid JSON"},400)}
    if(!validWorkspace(value))return response({error:"Invalid workspace data"},422);
    workspaceStore().put(id,scope,value);
    return response({saved:true});
  }catch{return response({error:"Unable to save. Try again."},503)}
}
export async function DELETE(req:NextRequest){
  const scope=scopeOf(req),id=idOf(req);
  if(!scope)return response({error:"Invalid scope"},400);
  if(!id||!sameOrigin(req))return response({error:"Workspace session required"},403);
  try{workspaceStore().delete(id,scope);return response({saved:true})}catch{return response({error:"Unable to reset. Try again."},503)}
}

