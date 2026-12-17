export type Call = string[];
export type CallPhase = "waiting" | "soon" | "live" | "ended";
export const minute = 60_000;

export function previewTime(preview?:string) {
  return (preview === "soon" ? -8 : preview === "reminder" ? -10 : preview === "started" ? 2 : preview === "transition" ? -10.25 : -135) * minute;
}

// The sample week starts on October 5, 4 PM. No wall-clock calendar is required.
export function startAt(call:Call) {
  const match=call[3].match(/^(\d+):(\d+)\s*(AM|PM)?\s*[-–]\s*\d+:\d+\s*(AM|PM)/);
  if(!match) return Infinity;
  const [,hour,min,meridiem,endMeridiem]=match;
  const hours=Number(hour)%12 + ((meridiem||endMeridiem)==="PM"?12:0);
  return ((Number(call[1])-5)*1440 + hours*60 + Number(min)-16*60)*minute;
}

export function callPhase(call:Call,now:number):CallPhase {
  const start=startAt(call);
  const duration=Number(call[3].match(/(\d+) min/)?.[1]||30)*minute;
  if(now>=start+duration) return "ended";
  if(now>=start) return "live";
  return now>=start-10*minute?"soon":"waiting";
}

export function countdown(delta:number) {
  const mins=Math.max(0,Math.ceil(delta/minute));
  if(mins<60) return mins+" min";
  const hours=Math.floor(mins/60);
  return hours+"h"+(mins%60?" "+mins%60+"m":"");
}

export function timeLabel(call:Call) {
  const match=call[3].match(/^(\d+:\d+)\s*(AM|PM)?\s*[-–]\s*\d+:\d+\s*(AM|PM)/);
  return match?match[1]+" "+(match[2]||match[3]):call[3].split(" · ")[0];
}

export function opensAt(call:Call) {
  const mins=((startAt(call)/minute+16*60-10)%1440+1440)%1440;
  const hour=Math.floor(mins/60);
  return (hour%12||12)+":"+String(mins%60).padStart(2,"0")+(hour>=12?" PM":" AM");
}

export function callDescription(call:Call) {
  return call[3].split(" · ").slice(1,3).join(" · ");
}

export function activeCalls(calls:Call[],cancelled:string[],now:number) {
  return calls.filter(c=>!cancelled.includes(c[2]) && callPhase(c,now)!=="ended");
}

export function notificationKey(call:Call,phase:CallPhase) {
  return call[2]+":"+phase;
}

export function shouldRemind(phase:CallPhase,dismissed:boolean,snoozeUntil:number,now:number) {
  return (phase==="soon"||phase==="live") && !dismissed && (phase==="live"||now>=snoozeUntil);
}
