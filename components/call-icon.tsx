import type { CSSProperties } from "react";

/** Small call-type marks extracted from the supplied booking reference. */
export function CallIcon({kind,style}:{kind:"video"|"voice"|"sparkle";style?:CSSProperties}) {
  return <img src={"/bookings/"+kind+".png"} alt="" aria-hidden="true" className={"call-icon icon-"+kind} style={style}/>;
}
