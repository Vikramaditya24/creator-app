import { initialSettings, validInterval, type AvailabilitySettings } from "../components/availability-model.ts";
import { usernameError, type Profile } from "../components/profile.ts";
import { requests, schedule, type Decision } from "../components/requests.ts";

export type Stage = "contact" | "profile" | "preview" | "intro" | "dashboard";
export type Theme = {accent:string; font:string};
export type Workspace = {
  stage:Stage;
  profile:Profile|null;
  theme:Theme;
  settings:AvailabilitySettings;
  decisions:Partial<Record<string,Decision>>;
  cancelled:string[];
};
export type Scope = "creator"|"sample";
export function freshWorkspace():Workspace {
  return {stage:"contact",profile:null,theme:{accent:"#5b32ff",font:"Geist"},settings:structuredClone(initialSettings),decisions:{},cancelled:[]};
}
export const MAX_BODY = 2_000_000;
const object=(x:unknown):x is Record<string,unknown> => !!x&&typeof x==="object"&&!Array.isArray(x);
const text=(x:unknown,max:number):x is string => typeof x==="string"&&x.length<=max;
const oneOf=(x:unknown,values:readonly unknown[])=>values.includes(x);
const date=(x:unknown):x is string => typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
function profileValid(p:unknown):p is Profile {
  return object(p)&&text(p.first,60)&&!!p.first.trim()&&text(p.last,60)&&!!p.last.trim()&&
    text(p.username,30)&&!usernameError(p.username)&&text(p.photo,1_800_000)&&
    /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(p.photo);
}
function settingsValid(s:unknown):s is AvailabilitySettings {
  if(!object(s)||!Array.isArray(s.week)||s.week.length!==7||!Array.isArray(s.exceptions)||s.exceptions.length>100) return false;
  for(const day of s.week){
    if(!object(day)||typeof day.enabled!=="boolean"||!Array.isArray(day.hours)||day.hours.length>48) return false;
    if(day.enabled&&!day.hours.length) return false;
    const intervals=day.hours;
    if(!intervals.every(h=>object(h)&&typeof h.start==="string"&&typeof h.end==="string"))return false;
    if(!intervals.every((h,i)=>validInterval(intervals,h,i)))return false;
  }
  const ranges=s.exceptions;
  if(!ranges.every(e=>object(e)&&date(e.start)&&date(e.end)&&e.start<=e.end&&text(e.note,500)))return false;
  if(ranges.some((a,i)=>ranges.some((b,j)=>i!==j&&a.start<=b.end&&b.start<=a.end)))return false;
  return oneOf(s.timezone,["Asia/Kolkata","UTC","America/New_York","Europe/London"])&&
    oneOf(s.breakMinutes,[0,5,10,15,30])&&oneOf(s.noticeHours,[1,2,12,24,48])&&
    oneOf(s.horizonDays,[7,14,30,60,90])&&[s.videoPrice,s.voicePrice].every(v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=1_000_000);
}
export function validWorkspace(value:unknown):value is Workspace {
  if(!object(value)||!oneOf(value.stage,["contact","profile","preview","intro","dashboard"])||
    !(value.profile===null||profileValid(value.profile))||
    (oneOf(value.stage,["preview","intro","dashboard"])&&!value.profile)||
    !object(value.theme)||!oneOf(value.theme.accent,["#5b32ff","#000000","#ff5000","#ec2518"])||
    !oneOf(value.theme.font,["Geist","Figtree","DM Sans","Urbanist"])||
    !settingsValid(value.settings)||!object(value.decisions)||!Array.isArray(value.cancelled))return false;
  const decisions=value.decisions;
  for(const [name,d] of Object.entries(decisions)){
    if(!requests.some(r=>r.name===name)||!object(d))return false;
    if(d.status==="accepted")continue;
    if(d.status!=="declined"||!text(d.reason,100)||!text(d.message,300)||typeof d.sendLink!=="boolean")return false;
  }
  const names=new Set(schedule(decisions as Workspace["decisions"]).upcoming.map(c=>c[2]));
  return value.cancelled.length<=names.size&&new Set(value.cancelled).size===value.cancelled.length&&value.cancelled.every(n=>names.has(n));
}
