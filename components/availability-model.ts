export const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"] as const;
export type Interval = { start:string; end:string };
export type Day = { enabled:boolean; hours:Interval[] };
export type Exception = { start:string; end:string; note:string };
export type AvailabilitySettings = {
  week:Day[]; exceptions:Exception[]; timezone:string; breakMinutes:number; noticeHours:number; horizonDays:number;
  videoPrice:number; voicePrice:number;
};

const hours=(...pairs:string[][])=>pairs.map(([start,end])=>({start,end}));
export const recommended = {breakMinutes:15, noticeHours:24, horizonDays:30};
export const initialSettings:AvailabilitySettings = {
  week:[
    {enabled:true,hours:hours(["10:00","13:00"],["15:00","18:00"])},
    {enabled:true,hours:hours(["10:00","13:00"],["14:00","18:00"])},
    {enabled:true,hours:hours(["10:00","18:00"])},
    {enabled:true,hours:hours(["11:00","13:00"],["14:00","18:00"])},
    {enabled:true,hours:hours(["10:00","16:00"])},
    {enabled:true,hours:hours(["11:00","14:00"])},
    {enabled:false,hours:hours(["10:00","18:00"])},
  ],
  exceptions:[{start:"2026-10-15",end:"2026-10-18",note:"Travelling"}],
  timezone:"Asia/Kolkata", ...recommended, videoPrice:1500, voicePrice:800
};
export const unchanged=(a:AvailabilitySettings,b:AvailabilitySettings)=>JSON.stringify(a)===JSON.stringify(b);
export const sameHours=(a:Day,b:Day)=>a.enabled===b.enabled && JSON.stringify(a.hours)===JSON.stringify(b.hours);
export function copyHours(week:Day[],source:number,targets:number[]) {
  if(!week[source]?.enabled) return week;
  return week.map((day,i)=>i!==source && targets.includes(i) && !sameHours(day,week[source])
    ? {enabled:true,hours:week[source].hours.map(h=>({...h}))} : day);
}
export function validInterval(hours:Interval[],proposed:Interval,skip=-1) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(proposed.start) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(proposed.end) &&
    proposed.start<proposed.end &&
    hours.every((h,i)=>i===skip || proposed.end<=h.start || proposed.start>=h.end);
}
export const sortedHours=(hours:Interval[])=>[...hours].sort((a,b)=>a.start.localeCompare(b.start));
export function timeLabel(value:string) {
  const [h,m]=value.split(":").map(Number);
  return (h%12||12)+":"+String(m).padStart(2,"0")+" "+(h<12?"AM":"PM");
}
export function intervalLabel(h:Interval) {
  const a=timeLabel(h.start), b=timeLabel(h.end);
  return (a.slice(-2)===b.slice(-2)?a.slice(0,-3):a)+" – "+b;
}
export const dateKey=(date:Date)=>date.toISOString().slice(0,10);
export const rangeDays=(start:string,end:string)=>Math.round((Date.parse(end)-Date.parse(start))/86400000)+1;
export const dateLabel=(key:string,opts:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat("en-US",{...opts,timeZone:"UTC"}).format(new Date(key+"T00:00:00Z"));
export const overlaps=(a:Exception,b:Exception)=>a.start<=b.end && b.start<=a.end;
export function addException(existing:Exception[],exception:Exception) {
  if(!exception.start || !exception.end || exception.start>exception.end || existing.some(e=>overlaps(e,exception))) return existing;
  return [...existing,exception].sort((a,b)=>a.start.localeCompare(b.start));
}
