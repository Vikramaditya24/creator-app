"use client";
import { schedule, type Fan, type Decision } from "./requests";
import { RequestDialog } from "./request-dialog";
import { Availability, type AvailabilityHandle } from "./availability";
import { useWorkspace } from "./workspace-provider";
import type { AvailabilitySettings } from "./availability-model";
import { activeCalls, callPhase, minute, notificationKey, previewTime, shouldRemind, type Call } from "./call-model";
import { CallIcon } from "./call-icon";
import { CallStatus, NextCall, CallMenu, CallDialog, CallReminder, type CallPanel } from "./call-controls";


import { useState, useEffect, useRef } from "react";
import type { Profile } from "./profile";
import "./bookings.css";

type Props = {intro:boolean; callPreview?:string; profile?:Profile; back?:()=>void; edit?:()=>void; exit?:()=>void};
type Notify = (action:string)=>void;
const groups = [
  ["Overview","Home","Bookings","Messages","Analytics"],
  ["Main","Brands & Work","DM Automation","Scheduling Posts"],
  ["More","Wallet & Earnings","Learn & Earn"]
];

function Sidebar({profile,back,edit,exit,open,go,notify}:Props & {open:boolean;go:()=>void;notify:Notify}) {
  const initials = profile ? (profile.first[0]+profile.last[0]).toUpperCase() : "KD";
  return <aside id="booking-navigation" className={open?"rail expanded":"rail"}>
    <strong className="flex items-center gap-2"><i className="size-6 rounded-md bg-[#18171d]"/>Creators.app</strong>
    <small>Your website</small>
    <button className="site-link" onClick={back ?? (()=>location.assign("/"))}>
      <span className="monogram">{profile?initials:"AK"}</span>
      <span className="truncate">creators.app/{profile?.username ?? "aanya"}</span>〉
    </button>
    {groups.map(([heading,...items],g)=><nav key={heading} aria-label={heading}>
      <small>{heading}</small>
      {items.map((label,i)=><button key={label} aria-current={label==="Bookings"?"page":undefined}
        onClick={label==="Bookings"?go:()=>notify(label)}>
        <img src={"/bookings/nav"+([0,4,7][g]+i)+".png"} alt=""/>{label}
        {label==="Brands & Work" && <span className="ml-auto rounded-full bg-red-500 text-white text-xs w-[18px]">3</span>}
      </button>)}
    </nav>)}
    <details className="mt-auto relative">
      <summary className="site-link cursor-pointer"><span className="monogram">{initials}</span>
        <span className="truncate">{profile?profile.first+" "+profile.last:"Karina Dang"}
          <span className="block text-[11px] text-gray-500 truncate">{profile?"@"+profile.username:"karinadang.design@gmail.com"}</span>
        </span>⌃</summary>
      <div className="absolute bottom-full grid gap-3 p-4 bg-white border border-stroke w-full rounded-xl">
        {edit && <button onClick={edit}>Edit profile</button>}
        {back && <button onClick={back}>Back to preview</button>}
        <button onClick={exit ?? (()=>location.assign("/"))}>Start over</button>
      </div>
    </details>
  </aside>;
}

function Welcome({start}:{start:()=>void}) {
  return <>
    <p>Get booked for 1:1 calls by fans and brands.</p>
    <section className="pitch">
      <div className="tracking-[2px] text-xs font-semibold text-[#adacb8]">BOOKINGS · 1:1 CALLS</div>
      <h2>Get paid for your time,<br/>and let brands come to you</h2>
      <p>Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — approve every request.</p>
      <button onClick={start}>Set up bookings　↗</button>
      <div className="text-[13px] text-[#9695a1]">Takes about 3 minutes. Nothing goes live until you share your link.</div>
    </section>
    <section className="steps">
      <header className="flex flex-wrap justify-between gap-2 text-xs">
        <b className="tracking-[1.5px]">GET STARTED · 2 STEPS + 2 S OPTIONAL</b>
        <span className="flex items-center gap-1"><i/><i/>　0 of 2 done</span>
      </header>
      <div className="grid md:grid-cols-2">
        <article><b>1</b><h3>Set your hours &amp; prices</h3>
          Pick when people can book you and what each call costs — all on one page.
          <button className="action dark block mt-6" onClick={start}><img src="/bookings/nav1.png" alt=""/>Set hours &amp; prices</button>
        </article>
        <article><b>2</b><h3>Let AI take brand calls <span className="pill">Optional</span></h3>
          Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
        </article>
      </div>
    </section>
  </>;
}

function Avatar({name}:{name:string}) {
  return name==="Meera Iyer"?<span className="booking-avatar size-6 text-center rounded-full bg-purple-100">M</span>:
    <img className="booking-avatar size-6" alt="" src={"/bookings/"+name.split(" ")[0].toLowerCase()+".png"}/>;
}

function Schedule({notify,decisions,setDecisions,upcoming,now,showCall,join,past}:{notify:Notify;decisions:Partial<Record<string,Decision>>;setDecisions:React.Dispatch<React.SetStateAction<Partial<Record<string,Decision>>>>;upcoming:Call[];now:number;showCall:(panel:CallPanel)=>void;join:(call:Call)=>void;past:Call[]}) {
  const [panel,setPanel]=useState<{fan:Fan; mode:"details"|"decline"}>();
  const [last,setLast]=useState<Fan>();
  const {pending}=schedule(decisions);
  useEffect(()=>{
    if(!last) return;
    const timer=setTimeout(()=>setLast(undefined),8000);
    return ()=>clearTimeout(timer);
  },[last]);

  function show(fan:Fan,mode:"details"|"decline"){
    notify("");
    setPanel({fan,mode});
  }
  function decide(fan:Fan,decision:Decision){
    notify("");
    setDecisions(old=>({...old,[fan.name]:decision}));
    setPanel(undefined);
    setLast(fan);
  }
  return <section className="min-w-0">
    <button className="block ml-auto mb-[21px] font-medium" onClick={()=>showCall({kind:"past",calls:past})}>Past calls 〉</button>
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h2>Needs your response <span className="pill">{pending.length}</span></h2>
      <span className="text-xs text-[#898999]">Unanswered requests expire after 48h, or 2h before the call</span>
    </div>
    {!pending.length && <p className="my-5">No pending requests</p>}
    {pending.map(r=><article className="request" key={r.name}>
      <div className="flex flex-wrap justify-between gap-1">
        <div className="flex gap-2"><Avatar name={r.name}/><div>
          <b>{r.name}</b> <span className="request-kind ml-3 text-[11px] font-medium"><CallIcon kind={r.kind.startsWith("Video")?"video":"voice"}/>{r.kind}</span>
          <p className="mt-1">{r.bio}</p>
        </div></div>
        <div className="text-right"><b>₹{r.price}</b><div className="deadline">◷　Respond in {r.hours}h</div></div>
      </div>
      <div className="mt-3 font-medium flex items-center gap-1"><img src="/bookings/nav1.png" alt=""/>{r.date}</div>
      {r.conflict && <div className="pill mt-2">◷　1 other request for this time · the first one you accept gets the slot</div>}
      {decisions["Priya Sharma"]?.status==="declined" && <p className="mt-2">“{r.message}”</p>}
      <footer className="flex items-center gap-2.5 mt-3">
        <button className="mr-auto font-medium" onClick={()=>show(r,"details")}>View details 〉</button>
        <button className="action" onClick={()=>show(r,"decline")}>Decline</button>
        <button className="action dark" onClick={()=>decide(r,{status:"accepted"})}>Accept</button>
      </footer>
    </article>)}
    <h2 className="mt-6">Upcoming <span className="pill">{upcoming.length}</span></h2>
    <div className="mt-3 border border-stroke rounded-[14px]">
      {!upcoming.length&&<p className="p-5 text-sm text-gray-500">No upcoming calls</p>}
      {upcoming.map((call,i)=>{
        const [day,date,name,info]=call;
        const phase=callPhase(call,now);
        return <article className="scheduled" key={name}>
          <div className={day==="TODAY"?"day dark":"day"}>{day}<b>{date}</b></div>
          <Avatar name={name}/><div className="mr-auto"><b>{name}</b><p className="scheduled-info"><CallIcon kind={info.includes("Voice")?"voice":"video"}/>{info}</p></div>
          {i===0||phase!=="waiting"?<CallStatus call={call} now={now} join={()=>join(call)}/>:<button className="action" onClick={()=>showCall({kind:"details",call})}>Details</button>}
          <CallMenu name={name} details={()=>showCall({kind:"details",call})} cancel={()=>showCall({kind:"cancel",call})}/>
        </article>
      })}
    </div>
    {upcoming.length>0&&<div className="flex justify-center mt-8"><button className="action danger" onClick={()=>showCall({kind:"all",calls:upcoming})}>Cancel all upcoming calls</button></div>}
    {panel && <RequestDialog {...panel} close={()=>setPanel(undefined)}
      decide={decision=>decide(panel.fan,decision)}/>}
    {last && <div role="status" className="decision-toast">
      <span>✓</span>
      {decisions[last.name]?.status==="declined"
        ? "Request declined · "+last.name.split(" ")[0]+" is refunded ₹"+last.price
        : "Request accepted · "+last.name+" added to upcoming calls"}
      <button className="font-semibold underline" onClick={()=>{
        setDecisions(old=>({...old,[last.name]:undefined}));
        setLast(undefined);
      }}>Undo</button>
    </div>}
  </section>;
}

function Dashboard({manage,...props}:Parameters<typeof Schedule>[0]&{manage:()=>void}) {
  const {notify,upcoming,now,join}=props;
  return <>
    <button className="action manage" onClick={manage}><img src="/bookings/nav1.png" alt=""/> Manage availability &amp; Pricing</button>
    <p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
    <div className="stats">
      {["live streams","video calls","audio calls","bookings"].map(label=><article key={label}>
        <div><img src="/bookings/stream.png" alt=""/>Total {label}<b>1,000</b></div>
        <p><img src="/bookings/trend.png" alt=""/><span className="text-green-600">+12</span> from last week</p>
      </article>)}
    </div>
    <div className="agenda">
      <Schedule {...props}/>
      <aside>
        <NextCall call={upcoming[0]} now={now} join={()=>join(upcoming[0])}/>
        <button className="mt-4 flex items-center text-left text-[13px] leading-[17px] font-medium w-full border border-stroke rounded-xl px-4 py-3 gap-3" onClick={()=>notify("AI agent summaries")}><CallIcon kind="sparkle"/><span>Your AI agent spoke with 2 brands — Zomato and Lenskart</span><b className="shrink-0">View all 〉</b></button>
      </aside>
    </div>
  </>;
}

export function Bookings(props:Props) {
  const {workspace,change,reset}=useWorkspace();
  const [intro,setIntro]=useState(props.intro);
  const [availability,setAvailability]=useState(false);
  const {settings,decisions,cancelled}=workspace;
  const saveSettings=(settings:AvailabilitySettings)=>change({settings},true);
  function setDecisions(value:React.SetStateAction<Partial<Record<string,Decision>>>){
    void change(current=>{
      const decisions=typeof value==="function"?value(current.decisions):value;
      const names=schedule(decisions).upcoming.map(c=>c[2]);
      return {decisions,cancelled:current.cancelled.filter(name=>names.includes(name))};
    });
  }
  function setCancelled(value:(old:string[])=>string[]){
    void change(current=>({cancelled:[...new Set(value(current.cancelled))]}));
  }
  const availabilityController=useRef<AvailabilityHandle>(null);
  const [open,setOpen]=useState(false);
  const menuButton=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open)return;
    function escape(event:KeyboardEvent){if(event.key==="Escape"){setOpen(false);menuButton.current?.focus()}}
    document.addEventListener("keydown",escape);
    return ()=>document.removeEventListener("keydown",escape);
  },[open]);
  const [notice,notify]=useState("");
  const [now,setNow]=useState(()=>previewTime(props.callPreview));
  const [callPanel,setCallPanel]=useState<CallPanel>();
  const [dismissed,setDismissed]=useState<string[]>([]);
  const [snoozeUntil,setSnoozeUntil]=useState<Record<string,number>>({});
  useEffect(()=>{
    const origin=Date.now();
    const timer=setInterval(()=>setNow(previewTime(props.callPreview)+Date.now()-origin),1000);
    return ()=>clearInterval(timer);
  },[props.callPreview]);
  const allCalls=schedule(decisions).upcoming;
  const upcoming=activeCalls(allCalls,cancelled,now);
  const past=allCalls.filter(c=>cancelled.includes(c[2])||callPhase(c,now)==="ended");
  const next=upcoming[0];
  const phase=next?callPhase(next,now):"ended";
  const reminderKey=next?notificationKey(next,phase):"";
  const reminderVisible=next&&!intro&&!callPanel&&shouldRemind(phase,dismissed.includes(reminderKey),snoozeUntil[reminderKey]??-Infinity,now);
  function join(call:Call){
    if(!call||cancelled.includes(call[2])||!["soon","live"].includes(callPhase(call,now)))return;
    setDismissed(old=>[...old,notificationKey(call,callPhase(call,now))]);
    setCallPanel({kind:"join",call});
  }
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{window.scrollTo(0,0);heading.current?.focus({preventScroll:true})},[intro]);
  function navigate(action:()=>void){if(availability)availabilityController.current?.leave(action);else action()}
  function go(){navigate(()=>{if(props.profile)void change({stage:"dashboard"});setIntro(false);setAvailability(false);setOpen(false);notify("");window.scrollTo(0,0)})}
  function manage(){if(props.profile)void change({stage:"dashboard"});setAvailability(true);setIntro(false);setOpen(false);notify("");window.scrollTo(0,0)}
  return <div className="bookings">
    <button ref={menuButton} className="menu" aria-controls="booking-navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>☰　Creators.app</button>
    {open&&<button className="rail-backdrop" aria-label="Close navigation" onClick={()=>{setOpen(false);menuButton.current?.focus()}}/>}
    <Sidebar {...props} back={props.back?()=>navigate(props.back!):availability?()=>navigate(()=>location.assign("/")):undefined} edit={props.edit?()=>navigate(props.edit!):undefined} exit={()=>navigate(props.exit??(async()=>{if(await reset())location.assign("/")}))} open={open} go={go} notify={action=>{setOpen(false);notify(action)}}/>
    <div className={intro?"desk intro":"desk"}>
      <div hidden={availability}>
        <h1 ref={heading} tabIndex={-1}>Bookings</h1>
        {intro?<Welcome start={manage}/>:<Dashboard notify={notify} manage={manage} decisions={decisions} setDecisions={setDecisions} upcoming={upcoming} now={now} showCall={setCallPanel} join={join} past={past}/>}
      </div>
      {availability&&<Availability saved={settings} update={saveSettings} back={()=>{setAvailability(false);window.scrollTo(0,0)}} username={props.profile?.username??"aisha"} controller={availabilityController}/>}
    </div>
    {reminderVisible&&<CallReminder call={next} phase={phase} now={now} dismiss={()=>setDismissed(old=>[...old,reminderKey])}
      snooze={()=>setSnoozeUntil(old=>({...old,[reminderKey]:now+5*minute}))} join={()=>join(next)}/>}
    {callPanel&&<CallDialog panel={callPanel} now={now} close={()=>setCallPanel(undefined)} join={join}
      confirm={names=>{setCancelled(old=>[...old,...names]);setCallPanel(undefined)}}/>}
    {notice && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-xl shadow-xl p-4 dark text-sm w-max max-w-[95vw]" role="status">{notice} is unavailable in this preview. <button aria-label="Dismiss" onClick={()=>notify("")}>✕</button></div>}
  </div>;
}
