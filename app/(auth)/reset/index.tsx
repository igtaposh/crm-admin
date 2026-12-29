"use client";
import { useState } from "react";
import Link from "next/link";
import { api, message } from "@/api/base_url";
import { password_rule, password_hint } from "@/constraints/config";
import Input from "@/components/Input";
import Button from "@/components/Button";
import ErrorMessage from "@/components/Error";
async function send_otp(email: string) {
  await api.post("/password-reset/send-otp", { email });
}
async function verify_otp(email: string, otp: string) {
  await api.post("/password-reset/verify-otp", { email, otp });
}
async function reset_password(password: string) {
  await api.patch("/password-reset", { password });
}
export default function Reset() {
  const [step, setStep] = useState(0),
    [email, setEmail] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget),
      password = String(form.get("password"));
    if (step === 2 && password !== form.get("confirm"))
      return setError("Passwords do not match.");
    setBusy(true);
    setError("");
    try {
      if (step === 0) await send_otp(email);
      if (step === 1) await verify_otp(email, String(form.get("otp")));
      if (step === 2) {
        await reset_password(password);
        location.replace("/login");
        return;
      }
      setStep(step + 1);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      key={step}
      className="grid gap-5 motion-safe:animate-appear"
      onSubmit={submit}
    >
      <h1 className="text-3xl font-bold tracking-tight">
        {["Reset password", "Check your inbox", "Choose a password"][step]}
      </h1>
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-line"}`}
          />
        ))}
      </div>
      {step === 0 && (
        <Input
          label="Registered email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      )}
      {step === 1 && (
        <>
          <p className="text-muted">
            If an account exists for {email}, a code has been sent. It expires
            in 10 minutes.
          </p>
          <Input
            label="Six-digit code"
            name="otp"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            autoComplete="one-time-code"
            required
          />
        </>
      )}
      {step === 2 && (
        <>
          <p className="text-muted">{password_hint}</p>
          <Input
            type="password"
            label="New password"
            autoComplete="new-password"
            name="password"
            pattern={password_rule}
            required
          />
          <Input
            type="password"
            label="Confirm password"
            autoComplete="new-password"
            name="confirm"
            required
          />
        </>
      )}
      <ErrorMessage text={error} />
      <Button loading={busy}>
        {["Send code", "Verify code", "Reset password"][step]}
      </Button>
      {step > 0 && (
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => {
            setError("");
            setStep(0);
          }}
        >
          Request a new code
        </Button>
      )}
      <Link className="text-center font-semibold text-primary" href="/login">
        Back to sign in
      </Link>
    </form>
  );
}
