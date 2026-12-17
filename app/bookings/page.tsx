import { WorkspaceProvider } from "../../components/workspace-provider";
import { Bookings } from "../../components/bookings";

export const metadata = { title: "Bookings | Creators.app" };

export default async function Page({searchParams}:{searchParams:Promise<{intro?:string;call?:string}>}) {
  const params=await searchParams;
  return <main><WorkspaceProvider scope="sample" volatile={!!params.call||params.intro==="1"}><Bookings intro={params.intro === "1"} callPreview={params.call}/></WorkspaceProvider></main>;
}
