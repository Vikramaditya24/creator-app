import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Profile } from "./profile";
import "./website.css";

const colors = {Purple:"#5b32ff",Charcoal:"#000000",Orange:"#ff5000",Red:"#ec2518"};
const fonts = ["Geist","Figtree","DM Sans","Urbanist"];

function Gallery({first=false}:{first?:boolean}) {
  return <div className={first?"tiles many":"tiles"} aria-hidden="true">
    {Array.from({length:first?5:3},(_,i)=><span key={i}>{i===4?"+3":"▧"}</span>)}
  </div>;
}

function Sample({data}:{data:Profile}) {
  return <div className="browser-sample">
    <div className="sample-bar"><i/><i/><i/><span>creators.app/{data.username}</span></div>
    <div className="sample-scroll" tabIndex={0} aria-label="Sample website preview">
      <div className="mini-nav"><u>Home</u> Exclusive <b>Log In</b><span>Join</span>➤</div>
      <div className="mini-columns">
        <div>
          <article className="mini-person">
            <img src="/yoga.png" alt="Yoga at sunset" className="cover"/>
            <img src={data.photo} alt="" className="portrait"/>
            <h3>{data.first} {data.last} ♡</h3>
            <p>Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time <strong>see more</strong></p>
            <div><span>Send Enquiry</span><span>Connect ﹀</span></div>
          </article>
          <article className="highlights"><b>Highlights</b>
            <div>{["Yoga","Recipes","Studio","Q&A","Travel"].map(x=><small key={x}>{x}</small>)}</div>
          </article>
        </div>
        <div className="feed">
          <div className="filters"><span>All</span><span>Members Only</span><span>Public</span></div>
          <b>Recent</b><small>◇ Pinned  1h ago</small><Gallery first/>
          <p>Sunday market haul + what’s in my studio bag this week</p>
          <small>2h ago</small>
          <p>Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the...<br/>see more</p>
          <small>5h ago</small><Gallery/><p>Studio shoot</p><small>18h ago</small>
        </div>
        <div>
          <div className="event"><small>● UPCOMING EVENT</small>
            <h3>Live Q&amp;A: Building a Slow Morning Routine</h3><span>Set Reminder</span>
          </div>
          <div className="subscriptions"><b>Subscriptions</b><small>View all ›</small></div>
          {["Community","Inner Circle"].map((name,i)=><article key={name} className="plan">
            {name}<div><b>₹{i?599:199}</b> /mo</div>
            <small>{i?"Everything + 1:1 access":"Community posts & Lives"}</small><span>Subscribe</span>
          </article>)}
        </div>
      </div>
    </div>
  </div>;
}

export function Website({data,edit,exit,theme,update}:{
  data:Profile; edit:()=>void; exit:()=>void;
  theme:{accent:string;font:string};
  update:(theme:{accent:string;font:string})=>void;
}) {
  const {accent,font} = theme;
  const [skip, setSkip] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true}); window.scrollTo(0,0);},[]);
  function finish(skipped:boolean) {
    setSkip(skipped);
    dialog.current?.showModal();
  }
  return <section className="website" style={{"--accent":accent} as CSSProperties}>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700&display=swap"/>
    <h1 tabIndex={-1} ref={title}>Here’s your website</h1>
    <p>Preview and customize the look — you can always change this later.</p>
    <div className="workspace">
      <div className="preview" style={{fontFamily:font==="Geist"?"inherit":font+", sans-serif"}}>
        <Sample data={data}/>
      </div>
      <aside>
        <div className="settings">
          <h2>Make it yours</h2>
          <p>Pick a look for your site. You can change this anytime.</p>
          <fieldset><legend>Color</legend><div className="colors">
            {Object.entries(colors).map(([name,color])=>
              <button key={name} aria-pressed={color===accent} onClick={()=>update({...theme,accent:color})}>
                <span style={{background:color}}/>{name}
              </button>)}
          </div></fieldset>
          <fieldset><legend>Font</legend><div className="fonts">
            {fonts.map(name=><button key={name} aria-pressed={font===name}
              onClick={()=>update({...theme,font:name})}><span aria-hidden="true" style={{fontFamily:name==="Geist"?"inherit":name+", sans-serif"}}>Aa</span>{name}</button>)}
          </div></fieldset>
        </div>
        <div className="benefits">
          <p><span>▧</span>Post exclusive content for your subscribers</p>
          <p><span>▤</span>Sell memberships &amp; one-off unlocks</p>
          <p><span>⚭</span>Replace every other bio link with this one</p>
        </div>
      </aside>
    </div>
    <div className="site-actions">
      <button onClick={()=>finish(false)}>Complete Building the Website</button>
      <button onClick={()=>finish(true)}>Skip to Dashboard</button>
    </div>
    <dialog ref={dialog} className="crop" aria-labelledby="finish">
      <h2 id="finish">{skip?"Website setup skipped":"Website preview complete"}</h2>
      <p>This demo stays in your browser. Nothing has been published. The dashboard isn’t connected yet.</p>
      <div className="grid gap-3">
        <button className="primary" onClick={()=>dialog.current?.close()}>Back to preview</button>
        <button onClick={edit}>Edit profile</button>
        <button onClick={exit}>Start over</button>
      </div>
    </dialog>
  </section>;
}
