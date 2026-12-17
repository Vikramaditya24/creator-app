"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";

type Provider = "Google" | "Apple";

function ProviderButton({ provider, onClick }: {
  provider: Provider;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="provider">
      <Image src={`/${provider.toLowerCase()}.png`} alt="" width={20} height={21} unoptimized />
      Sign in with {provider}
    </button>
  );
}

export function SignInCard() {
  const [mobile, setMobile] = useState(false);
  const [values, setValues] = useState({ tel: "", email: "" });
  const [message, setMessage] = useState("");
  const field = mobile ? "tel" : "email";
  const label = mobile ? "Mobile Number" : "Email";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Preview only. No information was sent.");
  }

  return (
    <section className="auth-card" aria-labelledby="welcome">
      <form onSubmit={submit} className="flex flex-col gap-6">
        <Image className="mx-auto h-[72px]" src="/brand.png" width={72} height={73} alt="" unoptimized />
        <header className="text-center">
          <h1 id="welcome" className="text-xl font-semibold">Welcome to Creators.app</h1>
          <p className="mt-1 font-normal text-muted">Please sign in or sign up below.</p>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <label htmlFor="contact">{label}</label>
          <button type="button" className="flex items-center gap-1.5 text-muted hover:underline"
            onClick={() => {
              setMobile(!mobile);
              setMessage("");
            }}>
            {!mobile && <Image src="/phone.png" width={16} height={17} alt="" unoptimized />}
            {mobile ? "Use Email" : "Use Mobile Number"}
          </button>
        </div>
        <input
          id="contact"
          type={field}
          autoComplete={field}
          placeholder={mobile ? "Mobile number" : "you@email.com"}
          required
          value={values[field]}
          onChange={event => {
            setValues({ ...values, [field]: event.target.value });
            setMessage("");
          }}
        />
        <button className="primary" disabled={!values[field].trim()}>
          Continue with {label}
        </button>
      </form>
      <div className="providers flex flex-col gap-3">
        {(["Google", "Apple"] as const).map(provider => (
          <ProviderButton key={provider} provider={provider}
            onClick={() => setMessage(`${provider} sign-in is unavailable in this preview.`)} />
        ))}
      </div>
      <p role="status" className="text-center text-sm font-normal empty:hidden px-4 pb-6">
        {message}
      </p>
    </section>
  );
}
