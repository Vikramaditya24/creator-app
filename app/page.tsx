import { WorkspaceProvider } from "../components/workspace-provider";
import { SignInCard } from "../components/sign-in-card";

export default function Home() {
  return (
    <main className="relative isolate min-h-dvh w-full">
      <div className="landing" aria-hidden="true">
        <div className="nav">Nav 1　　Nav 2　　Nav 3　　Nav 4</div>
        <p>Placeholder eyebrow text</p>
        <div className="hero-title">
          <span>Local</span>
          <span>creator services</span>
        </div>
        <div className="hero-media" />
      </div>
      <WorkspaceProvider scope="creator"><SignInCard /></WorkspaceProvider>
    </main>
  );
}
