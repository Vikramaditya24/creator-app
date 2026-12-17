import { Bookings } from "../../components/bookings";

export const metadata = { title: "Bookings | Creators.app" };

export default async function Page({searchParams}:{searchParams:Promise<{intro?:string}>}) {
  return <main><Bookings intro={(await searchParams).intro === "1"}/></main>;
}
