import { useEffect, useRef, useState } from "react";
import type { Fan, Decision } from "./requests";
import "./request-dialog.css";

const reasons=["I’m not available then","Not something I offer","Fully booked this week","Other"];

type Props = {
  fan:Fan;
  mode:"details"|"decline";
  close:()=>void;
  decide:(decision:Decision)=>void;
};

export function RequestDialog({fan,mode,close,decide}:Props) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [decline,setDecline]=useState(mode==="decline");
  const [reason,setReason]=useState(reasons[0]);
  const [message,setMessage]=useState("");
  const [sendLink,setSendLink]=useState(true);
  const first=fan.name.split(" ")[0];
  const [handle,history]=fan.bio.split(" · ");
  const [date,time]=fan.date.split(" · ");
  const [medium,duration]=fan.kind.split(" · ");

  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    const el=dialog.current!;
    el.scrollTop=0;
    el.querySelector<HTMLElement>(decline?"textarea":"button")?.focus({preventScroll:true});
  },[decline]);

  function cancel(){
    if(decline && mode==="details") setDecline(false);
    else close();
  }

  return <dialog ref={dialog} className={"fan-dialog "+(decline?"decline":"drawer")}
    aria-labelledby="fan-title" onCancel={e=>{e.preventDefault();cancel()}}
    onClick={e=>{if(e.target===e.currentTarget) cancel()}}>
    <div className="fan-body">
      <button className="fan-close" aria-label="Close" onClick={cancel}>×</button>
      {decline ? <form onSubmit={e=>{
        e.preventDefault();
        decide({status:"declined",reason,message,sendLink});
      }}>
        <h3 id="fan-title">Decline {first}’s request?</h3>
        <p>{date} · {time.split(" – ")[0]} {time.slice(-2)} · {fan.kind} · ₹{fan.price}</p>
        <fieldset className="my-5">
          <legend className="font-semibold mb-2">Reason</legend>
          <div className="flex flex-wrap gap-2">
            {reasons.map(item=><button key={item} type="button" aria-pressed={reason===item}
              onClick={()=>setReason(item)}>{item}</button>)}
          </div>
        </fieldset>
        <label htmlFor="fan-message"><b>Message for {first}</b> <span className="text-gray-500">(optional)</span></label>
        <p className="text-[13px] my-1.5">{first} will see this. A short note on why helps.</p>
        <div className="note">
          <textarea id="fan-message" value={message} maxLength={300}
            placeholder={"e.g. “So sorry "+first+", I’m travelling that day — would love to chat another time!”"}
            onChange={e=>setMessage(e.target.value)}/>
          <output>{message.length} / 300</output>
        </div>
        <label className="flex items-start gap-3 my-5 cursor-pointer">
          <input type="checkbox" checked={sendLink} onChange={e=>setSendLink(e.target.checked)}
            className="size-5 shrink-0 accent-[#18171d]"/>
          <span><b>Send my booking link so {first} can pick another time</b>
            <span className="block text-[13px] text-gray-500">They’ll see your open times for the next 30 days.</span></span>
        </label>
        <div className="refund">{first} gets {first==="Priya"?"her":"his"} ₹{fan.price} back automatically. The slot opens up for others.</div>
        <footer><button type="button" onClick={cancel}>Cancel</button>
          <button className="danger">Decline request</button></footer>
      </form> : <>
        <header className="flex gap-4">
          <span className="fan-initial">{first[0]}</span>
          <div><h3 id="fan-title">{fan.name}</h3>
            <p>{handle}{fan.conflict && " · Fan since Aug 2026"}</p>
            <span className="pill">{history}</span> <span className="deadline">◷　Respond in {fan.hours}h</span>
          </div>
        </header>
        <dl>
          <dt>{medium==="Video"?"◫":"☏"}</dt><dd><p>Call</p><b>{medium} call · {duration}</b></dd>
          <dt><img src="/bookings/nav1.png" alt=""/></dt><dd><p>When</p><b>{fan.date} IST</b>
            {fan.conflict && <p>1 other request for this time — the first one you accept gets the slot</p>}</dd>
          <dt>▣</dt><dd><p>Payment</p><b>₹{fan.price} paid</b>
            <p>Held safely until you accept. Refunded to {first} automatically if you decline.</p></dd>
        </dl>
        <blockquote><div className="mb-1.5 text-[13px] font-medium">Message from {first}</div>“{fan.message}”</blockquote>
        <footer><button className="reject" onClick={()=>setDecline(true)}>Decline</button>
          <button className="dark" onClick={()=>decide({status:"accepted"})}>Accept</button></footer>
      </>}
    </div>
  </dialog>;
}
