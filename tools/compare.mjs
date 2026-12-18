import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const [file,route="/",origin="http://127.0.0.1:3100"]=process.argv.slice(2);
if(!file)throw new Error("Usage: npm run compare -- reference.png [route] [local origin]");
const reference=readFileSync(file);
if(reference.length<24||reference.toString("ascii",1,4)!=="PNG")throw new Error("Supply a native-size Figma PNG export.");
const width=reference.readUInt32BE(16),height=reference.readUInt32BE(20);
const base=new URL(origin),app=new URL(route,base);
if(!["localhost","127.0.0.1","[::1]"].includes(base.hostname)||app.origin!==base.origin)throw new Error("Supply a local application origin and route.");
const escaped=app.href.replaceAll("&","&amp;").replaceAll('"',"&quot;");
const page=`<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Figma comparison</title>
<style>
body{margin:0;background:#e8e8e8;font:14px system-ui,sans-serif}
header{position:sticky;top:0;z-index:2;padding:12px;display:flex;gap:16px;align-items:center;background:white;border-bottom:1px solid #ddd}
main{isolation:isolate;position:relative;width:${width}px;height:${height}px;background:white}
iframe,img{position:absolute;inset:0;border:none;width:100%;height:100%}
img{pointer-events:none;mix-blend-mode:difference}
main[data-mode=app] img{display:none}
main[data-mode=reference] img{mix-blend-mode:normal}
main[data-mode=overlay] img{mix-blend-mode:normal;opacity:.5}
</style>
<header><strong>${width} × ${height}</strong><label>View <select id="mode"><option value="difference">Difference</option><option value="overlay">50% overlay</option><option value="app">Implementation</option><option value="reference">Figma reference</option></select></label><span>Black = matching pixels in difference mode. Use browser zoom 100%.</span></header>
<main data-mode="difference"><iframe title="Local app" src="${escaped}"></iframe><img src="/reference.png" alt=""></main>
<script>document.querySelector('#mode').addEventListener('change',e=>document.querySelector('main').dataset.mode=e.target.value)</script>`;

createServer((req,res)=>{
 const png=req.url==="/reference.png";
 res.setHeader("Content-Type",png?"image/png":"text/html; charset=utf-8");
 res.setHeader("Cache-Control","no-store");
 res.end(png?reference:page);
}).listen(3101,"127.0.0.1",()=>console.log("Compare at http://127.0.0.1:3101"));
