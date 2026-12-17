export const requests = [
  {message:"Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",name:"Priya Sharma",bio:"@priya.wellness · First-time booking",price:"1,500",hours:22,date:"Thu, Oct 8 · 4:00 – 4:30 PM",kind:"Video · 30 min",conflict:true},
  {message:"Quick fitness Q&A, following up on your last reel.",name:"Rohan Mehta",bio:"@rohan.lifts · Booked 2 calls before",price:"800",hours:40,date:"Fri, Oct 9 · 11:00 – 11:15 AM",kind:"Voice · 15 min",conflict:false}
];
const upcoming = [
  ["TODAY","5","Kabir Singh","4:00 – 4:30 PM · Video · 30 min · ₹1,500"],
  ["WED","7","Ananya Rao","6:00 – 6:15 PM · Voice · 15 min · ₹800"],
  ["SAT","10","Meera Iyer","2:00 – 2:30 PM · Video · 30 min · ₹1,500"]
];
export type Fan = typeof requests[number];
export type Decision = {status:"accepted"} | {
  status:"declined"; reason:string; message:string; sendLink:boolean;
};

export function schedule(decisions:Partial<Record<string,Decision>>) {
  const pending = requests.filter(r=>!decisions[r.name]);
  const calls = requests.filter(r=>decisions[r.name]?.status==="accepted").map(r=>{
    const [date,time] = r.date.split(" · ");
    return [date.slice(0,3).toUpperCase(),date.split(" ").at(-1)!,r.name,time+" · "+r.kind+" · ₹"+r.price];
  });
  // The demo schedule covers a single week in October.
  return {pending,upcoming:[...upcoming,...calls].sort((a,b)=>Number(a[1])-Number(b[1]))};
}
