import { SignInCard } from "../components/sign-in-card";

export default function Home() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden p-4">
      <div className="landing" aria-hidden="true">
        <div className="nav">Nav 1　　Nav 2　　Nav 3　　Nav 4</div>
        <p>Placeholder eyebrow text</p>
        <div className="hero-title">
          <span>Local</span>
          <span>creator services</span>
        </div>
        <div className="hero-media" />
      </div>
      <SignInCard />
    </main>
  );
}
