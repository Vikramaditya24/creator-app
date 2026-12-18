import { CallIcon } from "./call-icon";
import { useEffect, useRef, useState } from "react";
import { callPhase, countdown, startAt, opensAt, callDescription, timeLabel, minute, type Call, type CallPhase } from "./call-model";
import "./call-controls.css";

export function CallStatus({call,now,join}:{call:Call;now:number;join:()=>void}) {
  const phase=callPhase(call,now);
  if(phase==="waiting") return <span className="call-countdown">◷ Starts in {countdown(startAt(call)-now)}</span>;
  if(phase==="ended") return null;
  return <div className="call-status">
    <span className={"call-chip "+phase}>{phase==="live"?"● Live":"◷ Starts in "+countdown(startAt(call)-now)}</span>
    <button className={"action "+(phase==="live"?"danger":"dark")} onClick={join}><CallIcon kind="video"/>{phase==="live"?"Join now":"Join"}</button>
  </div>;
}

export function NextCall({call,now,join}:{call?:Call;now:number;join:()=>void}) {
  if(!call) return <article className="dark rounded-[14px] p-5 text-xs"><b>No upcoming calls</b></article>;
  const phase=callPhase(call,now);
  const live=phase==="live";
  const first=call[2].split(" ")[0];
  return <article className="dark rounded-[14px] p-5 text-xs text-[#cbcbd3]">
    <div className="flex items-center justify-between"><span className="pill">{live?"Live now":"Next call"}</span>{live?"Started "+countdown(Math.floor((now-startAt(call))/minute)*minute)+" ago":"in "+countdown(startAt(call)-now)}</div>
    <div className="flex items-center my-3.5 gap-3"><span className="monogram">{first[0]}</span>
      <div><b className="text-white text-[15px]">{call[2]}</b><p className="mt-1">{call[0]==="TODAY"?"Today":call[0]+" "+call[1]} · {timeLabel(call)} · {callDescription(call)}</p></div>
    </div>
    <button disabled={phase==="waiting"} className={"call-join "+phase} onClick={join}>{live?"Join now":phase==="soon"?"Join call":"Opens at "+opensAt(call)}</button>
    <p className="mt-3.5 text-[11px] text-[#9292a1]">{live?first+" is waiting for you.":phase==="soon"?"Check your camera and mic in the lobby before "+first+" joins.":"You can join 10 minutes before the call."}</p>
  </article>;
}

export function CallMenu({name,details,cancel}:{name:string;details:()=>void;cancel:()=>void}) {
  const [open,setOpen]=useState(false);
  const ref=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open)return;
    function outside(e:PointerEvent){if(!ref.current?.contains(e.target as Node))setOpen(false)}
    function escape(e:KeyboardEvent){if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}}
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)};
  },[open]);
  return <div ref={ref} className="call-menu">
    <button ref={trigger} className="w-9" aria-expanded={open} aria-label={"More options for "+name} onClick={()=>setOpen(!open)}>•••</button>
    {open&&<div className="call-popover" aria-label={"Actions for "+name}>
      <button onClick={()=>{setOpen(false);details()}}>View details</button>
      <button className="text-red-600" onClick={()=>{setOpen(false);cancel()}}>Cancel call</button>
    </div>}
  </div>;
}

export type CallPanel = {kind:"details"|"cancel"|"join";call:Call}|{kind:"all"|"past";calls:Call[]};

export function CallDialog({panel,close,confirm,join,now}:{panel:CallPanel;close:()=>void;confirm:(names:string[])=>void;join:(call:Call)=>void;now:number}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=ref.current!;el.showModal();return()=>el.close()},[]);
  const call="call" in panel?panel.call:undefined;
  const title=panel.kind==="all"?"Cancel all upcoming calls?":panel.kind==="past"?"Past calls":panel.kind==="cancel"?"Cancel "+call![2]+"'s call?":panel.kind==="join"?"Call lobby":call![2];
  const joinable=call&&(callPhase(call,now)==="soon"||callPhase(call,now)==="live");
  return <dialog ref={ref} className="call-dialog" aria-labelledby="call-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="call-dialog-body">
      <button className="call-close" aria-label="Close" onClick={close}>×</button>
      <h3 id="call-title">{title}</h3>
      {call&&<p className="mt-2 text-sm text-gray-600">{call[2]} · {call[0]} {call[1]} · {call[3]}</p>}
      {panel.kind==="past"&&<div className="my-4 grid gap-3">{panel.calls.length?panel.calls.map(c=><p key={c[2]}>{c[2]} · {c[3]}</p>):<p>No past calls yet.</p>}</div>}
      {(panel.kind==="cancel"||panel.kind==="all")&&<p className="my-5 text-sm">This removes {panel.kind==="all"?"all upcoming calls":"this call"} from the demo schedule. No actual cancellation or refund is sent.</p>}
      {panel.kind==="join"&&<div className="call-preview"><span className="monogram">{call![2][0]}</span><p>Demo lobby</p><small>No camera, microphone or live connection is used.</small></div>}
      <footer className="flex justify-end gap-2 mt-5">
        <button className="action" onClick={close}>{panel.kind==="join"?"Leave lobby":"Close"}</button>
        {(panel.kind==="cancel"||panel.kind==="all")&&<button className="action danger" onClick={()=>confirm(panel.kind==="all"?panel.calls.map(c=>c[2]):[call![2]])}>Confirm cancellation</button>}
        {panel.kind==="details"&&joinable&&<button className="action dark" onClick={()=>join(call!)}>Join call</button>}
      </footer>
    </div>
  </dialog>;
}

export function CallReminder({call,phase,now,dismiss,snooze,join}:{call:Call;phase:CallPhase;now:number;dismiss:()=>void;snooze:()=>void;join:()=>void}) {
  const live=phase==="live";
  const first=call[2].split(" ")[0];
  return <section className="call-reminder" aria-label="Call notification">
    <button className="call-close" aria-label="Dismiss call notification" onClick={dismiss}>×</button>
    <div className="flex gap-3"><span className="call-initial">{first[0]}</span><div className="pr-5" role="status">
      <small className={live?"live-label":""}>{live?"● LIVE NOW":"STARTS IN "+countdown(startAt(call)-now).toUpperCase()}</small>
      <h3>{live?first+" is waiting — your call has started":"Your call with "+first+" is coming up"}</h3>
      <p>{call[2]} · {callDescription(call)}</p>
    </div></div>
    <div className="grid grid-cols-2 gap-2 mt-3">
      <button className="action" onClick={live?dismiss:snooze}>{live?"Dismiss":"Remind me in 5 min"}</button>
      <button className={"action "+(live?"danger":"dark")} onClick={join}><CallIcon kind="video"/>{live?"Join now":"Open lobby"}</button>
    </div>
  </section>;
}
