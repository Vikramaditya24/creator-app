import { useState, useEffect, useRef, useImperativeHandle, type Ref, type ReactNode } from "react";
import { days, sameHours, copyHours, validInterval, sortedHours, intervalLabel, timeLabel, dateKey, dateLabel, rangeDays, overlaps, addException, recommended, unchanged, type AvailabilitySettings, type Exception, type Interval } from "./availability-model";
import "./availability.css";

export type AvailabilityHandle = { leave:(action:()=>void)=>void };
type Props={saved:AvailabilitySettings; update:(settings:AvailabilitySettings)=>Promise<boolean>; back:()=>void; username:string; controller:Ref<AvailabilityHandle>};

function Modal({title,close,children,className=""}:{title:string;close:()=>void;children:ReactNode;className?:string}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[]);
  return <dialog ref={ref} aria-label={title} className={"availability-modal "+className}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}><div>{children}</div></dialog>;
}

function DateDialog({exceptions,close,apply}:{exceptions:Exception[];close:()=>void;apply:(exception:Exception)=>void}){
  const [month,setMonth]=useState(new Date(Date.UTC(2026,9,1)));
  const [start,setStart]=useState("");
  const [end,setEnd]=useState("");
  const [note,setNote]=useState("");
  const first=(month.getUTCDay()+6)%7;
  const count=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,0)).getUTCDate();
  const selection={start,end:end||start,note};
  const conflict=!!start && exceptions.some(e=>overlaps(e,selection));
  const booked=[
    {name:"Ananya Rao",date:"2026-10-21",copy:"Wed, Oct 21 · 6:00 PM · Voice"},
    {name:"Mamaearth",date:"2026-10-22",copy:"Thu, Oct 22 · 2:00 PM · Video"}
  ].filter(c=>c.date>=selection.start && c.date<=selection.end);
  function choose(key:string){
    if(!start||end){setStart(key);setEnd("")}
    else if(key<start){setEnd(start);setStart(key)}
    else setEnd(key);
  }
  function step(by:number){setMonth(new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+by,1)))}
  return <Modal title="Add unavailable days" close={close} className="calendar-modal">
    <button className="av-close" aria-label="Close" onClick={close}>×</button>
    <h2>Add unavailable days</h2><p>Pick the days you’re not available. No one can book you on these days.</p>
    <div className="calendar">
      <header><button onClick={()=>step(-1)} aria-label="Previous month">‹</button><b>{dateLabel(dateKey(month),{month:"long",year:"numeric"})}</b><button onClick={()=>step(1)} aria-label="Next month">›</button></header>
      <div className="calendar-grid">
        {days.map(d=><small key={d}>{d.slice(0,2)}</small>)}
        {Array.from({length:first},(_,i)=><span key={"empty"+i}/>)}
        {Array.from({length:count},(_,i)=>{
          const key=dateKey(new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth(),i+1)));
          const blocked=key<"2026-10-12"||exceptions.some(e=>key>=e.start&&key<=e.end);
          const selected=!!start&&key>=start&&key<=selection.end;
          return <button key={key} disabled={blocked} aria-label={dateLabel(key,{weekday:"long",month:"long",day:"numeric",year:"numeric"})} aria-pressed={selected}
            className={selected?(key===start||key===selection.end?"endpoint":"between"):""} onClick={()=>choose(key)}>{i+1}</button>;
        })}
      </div>
      <small>{exceptions.length?"Already unavailable dates are greyed out.":"Pick a start and end date."}</small>
    </div>
    {start && <div className="av-hint">▦　{dateLabel(start,{weekday:"short",month:"short",day:"numeric"})}{selection.end!==start&&" – "+dateLabel(selection.end,{weekday:"short",month:"short",day:"numeric"})} · {rangeDays(start,selection.end)} days unavailable</div>}
    <label className="date-note">Note for yourself (optional)<input value={note} placeholder="e.g. Travelling" onChange={e=>setNote(e.target.value)}/></label>
    {conflict && <p role="alert">This date range overlaps an existing unavailable period.</p>}
    {!!booked.length && <div className="calendar-warning"><b>⚠　{booked.length} booked {booked.length===1?"call falls":"calls fall"} on these days</b>{booked.map(c=><p key={c.name}><strong>{c.name}</strong>　{c.copy}</p>)}These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</div>}
    <footer><button className="action" onClick={close}>Cancel</button><button className="action dark" disabled={!start||conflict} onClick={()=>apply(selection)}>Add unavailable days</button></footer>
  </Modal>;
}

export function Availability({saved,update,back,username,controller}:Props){
  const [draft,setDraft]=useState(saved);
  const [tab,setTab]=useState<"Availability"|"Pricing">("Availability");
  const [editor,setEditor]=useState<{day:number;index:number;value:Interval}>();
  const [copy,setCopy]=useState<{day:number;targets:number[]}>();
  const [calendar,setCalendar]=useState(false);
  const [guard,setGuard]=useState<{action:()=>void;switchTab:boolean}>();
  const [saving,setSaving]=useState(false);
  const [toast,setToast]=useState("");
  const [error,setError]=useState("");
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const toastTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const dirty=!unchanged(saved,draft);
  function change(patch:Partial<AvailabilitySettings>){setDraft(old=>({...old,...patch}));setError("")}
  function showToast(message:string){setToast(message);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(""),4000)}
  useEffect(()=>()=>{clearTimeout(timer.current);clearTimeout(toastTimer.current)},[]);
  useEffect(()=>{
    if(!dirty&&!editor)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""};
    window.addEventListener("beforeunload",warn);return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty,editor]);
    useEffect(()=>{
    if(!copy)return;
    const outside=(e:PointerEvent)=>{if(e.target instanceof Element&&!e.target.closest(".copy-wrap"))setCopy(undefined)};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setCopy(undefined)};
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)};
  },[copy]);
  function copyTargets(i:number){
    const eligible=days.flatMap((_,j)=>j!==i&&draft.week[j].enabled&&!sameHours(draft.week[j],draft.week[i])?[j]:[]);
    const weekdays=eligible.filter(j=>j<5);
    return weekdays.length?weekdays:eligible;
  }
  function navigate(action:()=>void,switchTab=false){
    if(saving)return;
    setCopy(undefined);
    if(dirty||editor)setGuard({action,switchTab});else action();
  }
  useImperativeHandle(controller,()=>({leave:action=>navigate(action)}));
  function save(after?:()=>void){
    if(saving)return;
    if(editor){setError("Confirm or cancel the open hours editor before saving.");setGuard(undefined);return}
    if(draft.videoPrice<0||draft.voicePrice<0||draft.videoPrice>1000000||draft.voicePrice>1000000||!Number.isFinite(draft.videoPrice)||!Number.isFinite(draft.voicePrice)){setError("Enter a valid price.");setGuard(undefined);return}
    setGuard(undefined);setSaving(true);setError("");
    timer.current=setTimeout(async()=>{const saved=await update(draft);setSaving(false);if(!saved){setError("Unable to save. Please try again.");return}showToast("Availability saved · Your booked calls stay as they are");after?.()},450);
  }
  function updateDay(i:number,day:AvailabilitySettings["week"][number]){change({week:draft.week.map((d,j)=>i===j?day:d)})}
  function edit(i:number,index:number){
    setCopy(undefined);
    const day=draft.week[i];const end=day.hours.at(-1)?.end??"10:00";
    let start=Number(end.slice(0,2))*60+Number(end.slice(3))+60;
    const format=(min:number)=>String(Math.floor(min/60)).padStart(2,"0")+":"+String(min%60).padStart(2,"0");
    start=Math.min(start,21*60);setEditor({day:i,index,value:day.hours[index]??{start:format(start),end:format(start+120)}});
  }
  function confirm(){
    if(!editor)return;
    const {day,index,value}=editor;const row=draft.week[day];
    if(!validInterval(row.hours,value,index))return;
    updateDay(day,{...row,hours:sortedHours([...row.hours.filter((_,i)=>i!==index),value])});setEditor(undefined);
  }
  const canConfirm=editor&&validInterval(draft.week[editor.day].hours,editor.value,editor.index);
  const timeOptions=Array.from({length:48},(_,i)=>String(Math.floor(i/2)).padStart(2,"0")+":"+(i%2?"30":"00"));
  return <div className="availability">
    <button className="av-back" onClick={()=>navigate(back)}>←　Bookings</button>
    <div className="av-heading"><div><h1>{tab}</h1><p>Set when people can book you, and what your calls cost.</p></div>
      <div className="av-toolbar"><label className="timezone"><span>◎</span><select aria-label="Time zone" value={draft.timezone} disabled={saving} onChange={e=>change({timezone:e.target.value})}><option value="Asia/Kolkata">Asia/Kolkata (IST)</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></label>
        <button className="action dark av-save" disabled={saving||(!dirty&&!editor)} onClick={()=>save()}>{saving?"Saving…":"Save "+tab.toLowerCase()}</button></div></div>
    <nav className="av-tabs" aria-label="Availability and pricing">{(["Availability","Pricing"] as const).map(t=><button key={t} aria-current={tab===t?"page":undefined} disabled={saving} onClick={()=>{if(t!==tab)navigate(()=>setTab(t),true)}}>{t}</button>)}</nav>
    {error&&<p role="alert" className="av-error">{error}</p>}
    <fieldset disabled={saving} className="av-content">
    {tab==="Pricing"?<section className="av-card pricing"><h2>Call pricing</h2><p>Set what fans pay for a video or voice call.</p>
      <label>Video call · 30 min <span>₹ <input type="number" min="0" value={draft.videoPrice} onChange={e=>change({videoPrice:Number(e.target.value)})}/></span></label>
      <label>Voice call · 15 min <span>₹ <input type="number" min="0" value={draft.voicePrice} onChange={e=>change({voicePrice:Number(e.target.value)})}/></span></label>
    </section>:<div className="av-columns">
      <section className="av-card weekly"><h2>Weekly hours</h2><p>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
      <div className="av-days">
        {days.map((label,i)=>{const day=draft.week[i];return <div className={"av-day "+(!day.enabled?"off":"")} key={label}>
          <label><input type="checkbox" checked={day.enabled} onChange={e=>{setEditor(undefined);setCopy(undefined);updateDay(i,{...day,enabled:e.target.checked,hours:day.hours.length?day.hours:[{start:"10:00",end:"18:00"}]})}}/>{label}</label>
          <div className="av-times">{day.enabled?<>{day.hours.map((h,index)=><button className="time-chip" key={index} onClick={()=>edit(i,index)} aria-label={"Edit "+label+" "+intervalLabel(h)}>{intervalLabel(h)}</button>)}
            {editor?.day===i?<div className="interval-editor">
              {(["start","end"] as const).map((key,j)=><span key={key}>{j===1&&" – "}<select aria-label={label+" "+key} value={editor.value[key]} onChange={e=>setEditor({...editor,value:{...editor.value,[key]:e.target.value}})}>
              {timeOptions.map(t=>{
                const occupied=day.hours.some((h,k)=>k!==editor.index&&(key==="start"?t>=h.start&&t<h.end:t>h.start&&t<=h.end));
                return <option key={t} value={t} disabled={occupied}>{timeLabel(t)}{occupied?" · In use":""}</option>;
              })}</select></span>)}
              <button className="action dark" aria-label="Confirm hours" disabled={!canConfirm} onClick={confirm}>✓</button>
              <button className="action" aria-label="Cancel editing hours" onClick={()=>setEditor(undefined)}>×</button>
              {editor.index>=0&&<button className="action" aria-label="Remove interval" onClick={()=>{const hours=day.hours.filter((_,j)=>j!==editor.index);updateDay(i,{...day,hours,enabled:!!hours.length});setEditor(undefined)}}>−</button>}
              {!canConfirm&&<small role="alert">Choose non-overlapping hours.</small>}
            </div>:<button className="time-chip plus" aria-label={"Add hours for "+label} onClick={()=>edit(i,-1)}>+</button>}
          </>:<span>Unavailable</span>}</div>
          <div className="copy-wrap"><button className="copy-button" disabled={!day.enabled} onClick={()=>{setEditor(undefined);setCopy(copy?.day===i?undefined:{day:i,targets:copyTargets(i)})}}>Copy</button>
            {copy?.day===i&&<div className="copy-popover" role="dialog" aria-label={"Copy "+label+" hours"} onKeyDown={e=>{if(e.key==="Escape")setCopy(undefined)}}><b>Copy {label}’s hours to</b><p>{day.hours.map(intervalLabel).join(", ")}</p>
              {days.some((_,j)=>j!==i&&sameHours(draft.week[j],day))&&<div className="av-hint">{days.filter((_,j)=>j!==i&&sameHours(draft.week[j],day)).map(d=>d.slice(0,3)).join(", ")} already have these hours — nothing to copy there.</div>}
              {days.map((d,j)=>{if(i===j)return null;const same=sameHours(draft.week[j],day);return <label key={d}><input type="checkbox" checked={same||copy.targets.includes(j)} disabled={same} onChange={e=>setCopy({...copy,targets:e.target.checked?[...copy.targets,j]:copy.targets.filter(n=>n!==j)})}/>{d}<small>{same?"Same hours":!draft.week[j].enabled?"Turns it on":""}</small></label>})}
              <p>Replaces the hours on the days you pick.</p><footer><button className="action" onClick={()=>setCopy(undefined)}>Cancel</button><button className="action dark" disabled={!copy.targets.length} onClick={()=>{change({week:copyHours(draft.week,i,copy.targets)});setCopy(undefined)}}>Copy to {copy.targets.length} {copy.targets.length===1?"day":"days"}</button></footer>
            </div>}</div>
        </div>})}
      </div>
      <div className="av-hint">♧　Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</div>
      </section>
      <aside className="av-aside">
        <section className="av-card"><h2>Unavailable days</h2><p>No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
          {draft.exceptions.map(e=><div className="exception" key={e.start}><div><small>{dateLabel(e.start,{month:"short"}).toUpperCase()}</small><b>{dateLabel(e.start,{day:"numeric"})}{e.end!==e.start&&"–"+dateLabel(e.end,{day:"numeric",...(e.end.slice(0,7)!==e.start.slice(0,7)?{month:"short"}:{})})}</b></div><div><b>{e.note||"Unavailable"}</b><p>Unavailable all day</p></div><button aria-label={"Remove "+(e.note||"unavailable dates")} onClick={()=>change({exceptions:draft.exceptions.filter(x=>x!==e)})}>×</button></div>)}
          <button className="action av-wide" onClick={()=>setCalendar(true)}>Add unavailable days</button>
        </section>
        <section className="av-card"><h2>Booking rules</h2><p>Recommended settings — most creators keep these.</p>
          {([["Break between calls","breakMinutes",[0,5,10,15,30]," min"],["Notice before a booking","noticeHours",[1,2,12,24,48]," hours"],["Book up to","horizonDays",[7,14,30,60,90]," days ahead"]] as const).map(([label,key,options,suffix])=><label className="rule" key={key}>{label}<select value={draft[key]} onChange={e=>change({[key]:Number(e.target.value)})}>{options.map(o=><option key={o} value={o}>{o+suffix}</option>)}</select></label>)}
          <button className="reset-rules" onClick={()=>change(recommended)}>Reset to recommended</button>
        </section>
        <section className="av-card"><h2>Barter collaborations</h2><p>Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p><b>●　Available to you — under 10,000 Instagram followers</b><p>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p></section>
      </aside>
    </div>}
    </fieldset>
    <div className="booking-link"><span>◎</span><div><small>Your booking page</small><b>creator.link/{username}</b></div><button className="action" onClick={async()=>{try{await navigator.clipboard.writeText("https://creator.link/"+username);showToast("Booking link copied")}catch{showToast("Copy unavailable in this browser")}}}>Copy</button><button className="action dark" onClick={()=>showToast("Booking page is a demo preview")}>↗　Open</button></div>
    {calendar&&<DateDialog exceptions={draft.exceptions} close={()=>setCalendar(false)} apply={a=>{change({exceptions:addException(draft.exceptions,a)});setCalendar(false)}}/>}
    {guard&&<Modal title="Save changes to availability?" close={()=>setGuard(undefined)} className="guard-modal">
      <h2>Save changes to {tab.toLowerCase()}?</h2><p>{guard.switchTab?"You changed your settings. Save them before you switch tabs, or they’ll be lost.":"You changed your weekly hours. If you leave now, these changes won’t be saved."}</p>
      <footer><button className="action" onClick={()=>{setDraft(saved);setEditor(undefined);setGuard(undefined);guard.action()}}>Discard</button><button className="action dark" onClick={()=>save(guard.action)}>{guard.switchTab?"Save "+tab.toLowerCase():"Save and leave"}</button></footer>
      <button className="keep-editing" onClick={()=>setGuard(undefined)}>{guard.switchTab?"Stay on "+tab:"Keep editing"}</button>
    </Modal>}
    {toast&&<div className="decision-toast" role="status">✓　{toast}</div>}
  </div>;
}
