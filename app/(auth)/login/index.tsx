"use client";
import { useState } from "react";
import { Mail, LockKeyhole, ArrowRight } from "lucide-react";
import Link from "next/link";
import { api, message } from "@/api/base_url";
import Button from "@/components/Button";
import Input from "@/components/Input";
import ErrorMessage from "@/components/Error";
async function login_admin(body: FormData) {
  await api.post("/login", Object.fromEntries(body));
  const { data } = await api.get("/me");
  if (data.data?.type !== "super_admin") throw Error();
}
export default function Login() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login_admin(new FormData(e.currentTarget));
      location.replace("/dashboard");
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-2 mb-3 text-muted">
          Sign in to your super administrator account.
        </p>
      </div>
      <Input
        icon={<Mail size={18} />}
        label="Email address"
        name="email"
        type="email"
        autoComplete="username"
        placeholder="admin@company.com"
        maxLength={250}
        required
      />
      <Input
        icon={<LockKeyhole size={18} />}
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        required
      />
      <Link
        className="-mt-2 justify-self-end text-[13px] font-semibold text-primary hover:underline"
        href="/reset"
      >
        Forgot password?
      </Link>
      <ErrorMessage text={error} />
      <Button loading={busy} className="min-h-12">
        Sign in <ArrowRight size={17} />
      </Button>
    </form>
  );
}
