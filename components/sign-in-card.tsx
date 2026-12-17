"use client";

import "./auth.css";
import Image from "next/image";
import { emailPath, phoneNumber } from "./auth";
import { EmailForm, CodeForm, Warning, type EmailStep } from "./auth-steps";
import { useState, useRef, useEffect, type FormEvent } from "react";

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
  const [error, setError] = useState("");
  const [step, setStep] = useState<"contact" | EmailStep | "code" | "done">("contact");
  const card = useRef<HTMLElement>(null);
  const previous = useRef(step);
  useEffect(() => {
    if (previous.current !== step) {
      previous.current = step;
      card.current?.focus();
    }
  }, [step]);

  function back() {
    setStep("contact");
    setMessage("");
    setError("");
  }

  const field = mobile ? "tel" : "email";
  const label = mobile ? "Mobile number" : "Email";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (mobile) {
      if (!phoneNumber(values.tel)) return setError("Please enter a valid mobile number.");
      setStep("code");
    } else {
      const next = emailPath(values.email);
      if (!next) return setError("Please enter a valid email address.");
      setStep(next);
    }
  }

  if (step !== "contact") {
    const actions = { back, done: () => setStep("done") };
    return <section className="auth-card secondary" ref={card} tabIndex={-1} aria-labelledby="welcome">
      {step === "done" ? (
        <div className="flow">
          <h1 id="welcome" className="text-lg font-medium">Demo complete</h1>
          <p className="font-normal text-muted">No account was created or signed in. Your details were not saved.</p>
          <button className="primary" onClick={() => {
            setValues({ tel: "", email: "" });
            setMobile(false);
            back();
          }}>Start over</button>
        </div>
      ) : step === "code" ? (
        <CodeForm phone={phoneNumber(values.tel)!} {...actions} />
      ) : (
        <EmailForm key={step} step={step} email={values.email.trim()} go={setStep} {...actions} />
      )}
    </section>;
  }

  return (
    <section ref={card} tabIndex={-1} className="auth-card" aria-labelledby="welcome">
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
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
              setError("");
              setMessage("");
            }}>
            {mobile ? <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M2 3.5h12v9H2zM2 4l6 5 6-5M2 12l4-4m4 0 4 4"/>
            </svg> : <Image src="/phone.png" width={16} height={17} alt="" unoptimized />}
            {mobile ? "Use Email" : "Use Mobile Number"}
          </button>
        </div>
        <input
          id="contact"
          type={field}
          autoComplete={field}
          aria-invalid={!!error}
          aria-describedby={error ? "warning" : undefined}
          placeholder={mobile ? "+91 98765 43210" : "you@email.com"}
          required
          value={values[field]}
          onChange={event => {
            setError("");
            setValues({ ...values, [field]: event.target.value });
            setMessage("");
          }}
        />
        {error && <Warning>{error}</Warning>}
        <button className="primary" disabled={!values[field].trim()}>
          {mobile ? "Send Code" : "Continue with Email"}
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
