import { useEffect, useRef, useState } from "react";
import { demo, insertDigits, strong } from "./auth";

export function Warning({ children }: { children: string }) {
  return <p id="warning" role="alert" className="warning">
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="#353241">
      <path d="M7 2Q8 1 9 2L15 13Q15 14 14 14H2Q1 14 1 13Z M8 5v5m0 1v1"/>
    </svg>{children}
  </p>;
}

function Back({ onClick }: { onClick: () => void }) {
  return <button type="button" className="back" onClick={onClick} aria-label="Back">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M7 3 2 8l5 5M2 8h12"/>
    </svg>
  </button>;
}

function Heading({ title, children }: { title: string; children: React.ReactNode }) {
  return <header>
    <h1 id="welcome" className="text-lg font-medium">{title}</h1>
    <p className="mt-2 font-normal text-muted">{children}</p>
  </header>;
}

export type EmailStep = "login" | "register" | "reset" | "inbox";

const copy = {
  login: ["Enter your password", "Welcome back! Enter your password to continue.", "Log In"],
  register: ["Create a password", "You're creating a new Creators.app account.", "Create Account"],
  reset: ["Reset your password", "We'll send a reset link to the email above.", "Send Reset Link"],
  inbox: ["Check your inbox", "", "Back to Log In"],
};

type Actions = { back: () => void; done: () => void };

export function EmailForm({ step, email, go, back, done }: Actions & {
  step: EmailStep; email: string; go: (step: EmailStep) => void;
}) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [failed, setFailed] = useState(false);
  const login = step === "login";
  const needsPassword = login || step === "register";
  const [title, description, action] = copy[step];
  const weak = step === "register" && !!password && !strong(password);
  const error = weak ? "Password must be 8+ characters and include a letter, a number, and a symbol."
    : failed ? "Incorrect password. Try again or reset it." : "";

  return <form className="flow" onSubmit={event => {
    event.preventDefault();
    if (step === "reset") return go("inbox");
    if (step === "inbox") return go("login");
    if (login && password !== demo.password) return setFailed(true);
    if (password && !weak) done();
  }}>
    <Back onClick={needsPassword ? back : () => go(step === "reset" ? "login" : "reset")} />
    <div className="identity">
      <span className="truncate font-normal">{email}</span>
      <button type="button" onClick={back}>Edit</button>
    </div>
    <Heading title={title}>{description || "We've sent a password reset link to " + email + "."}</Heading>
    {needsPassword && <div className="grid gap-2">
      <div className="relative">
        <input type={show ? "text" : "password"} required aria-label={title}
          aria-invalid={!!error} aria-describedby={error ? "warning" : login ? undefined : "hint"}
          autoComplete={login ? "current-password" : "new-password"} placeholder={title}
          value={password} onChange={e => { setFailed(false); setPassword(e.target.value); }} />
        <button type="button" className="eye" aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow(!show)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
            <path d="M1 10Q10 -2 19 10Q10 22 1 10Z" /><circle cx="10" cy="10" r="3.2"/>
            {show && <path d="M2 2l16 16"/>}
          </svg>
        </button>
      </div>
      {error ? <Warning>{error}</Warning> : !login &&
        <p id="hint" className="note text-muted">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
      {login && <button type="button" className="justify-self-end hover:underline"
        onClick={() => go("reset")}>Forgot password?</button>}
    </div>}
    <button className="primary" disabled={needsPassword && (!password || weak)}>{action}</button>
    {step === "inbox" && <p className="note text-muted">Didn't get it?{" "}
      <button type="button" className="hover:underline" onClick={() => go("reset")}>Resend link</button>
    </p>}
  </form>;
}

export function CodeForm({ phone, back, done }: Actions & { phone: string }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const [sent, setSent] = useState(0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const end = Date.now() + 30000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [sent]);

  function edit(i: number, text: string) {
    setError(false);
    if (!text) return setDigits(digits.map((d, j) => i === j ? "" : d));
    const { next, focus } = insertDigits(digits, i, text);
    setDigits(next);
    refs.current[focus]?.select();
  }

  return <form className="flow" onSubmit={e => {
    e.preventDefault();
    if (digits.join("") === demo.code) done();
    else { setError(true); refs.current[0]?.select(); }
  }}>
    <Back onClick={back} />
    <Heading title="Enter verification code">We sent a 6-digit code to {phone}.</Heading>
    <div className="digits" role="group" aria-label="Verification code">
      {digits.map((digit, i) => <input key={i} ref={el => { refs.current[i] = el; }}
        aria-label={"Digit " + (i + 1)} aria-invalid={error} aria-describedby={error ? "warning" : undefined}
        inputMode="numeric" autoComplete={i ? "off" : "one-time-code"} value={digit}
        onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()}
        onChange={e => edit(i, e.target.value)}
        onPaste={e => { e.preventDefault(); edit(i, e.clipboardData.getData("text")); }}
        onKeyDown={e => {
          if (e.key === "Backspace" && !digit && i) {
            e.preventDefault();
            edit(i - 1, "");
            refs.current[i - 1]?.focus();
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            refs.current[i + (e.key === "ArrowLeft" ? -1 : 1)]?.select();
          }
        }} />)}
    </div>
    {error && <Warning>That code didn't match. Try again.</Warning>}
    <p className="note text-center">Didn't get a code?{" "}
      <button type="button" className="enabled:underline" disabled={seconds > 0}
        onClick={() => {
          setSent(n => n + 1);
          setSeconds(30);
          setDigits(Array(6).fill(""));
          setError(false);
          refs.current[0]?.focus();
        }}>{seconds ? "Resend in 00:" + String(seconds).padStart(2, "0") : "Resend"}</button>
    </p>
    <button className="primary" disabled={digits.includes("")}>Verify</button>
  </form>;
}
