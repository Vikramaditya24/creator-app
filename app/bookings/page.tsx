import { Bookings } from "../../components/bookings";

export const metadata = { title: "Bookings | Creators.app" };

export default async function Page({searchParams}:{searchParams:Promise<{intro?:string;call?:string}>}) {
  const params=await searchParams;
  return <main><Bookings intro={params.intro === "1"} callPreview={params.call}/></main>;
}
