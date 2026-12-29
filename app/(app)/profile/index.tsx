"use client";
import { useState, useRef } from "react";
import { useAppSelector } from "@/redux/hooks";
import { api, message } from "@/api/base_url";
import Input from "@/components/Input";
import Button from "@/components/Button";
import Confirm from "@/components/Confirm";
async function update_profile(form: FormData) {
  await api.patch("/update/profile", Object.fromEntries(form));
}
export default function Profile() {
  const admin = useAppSelector((s) => s.auth.admin),
    form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [email, setEmail] = useState(admin?.email || "");
  async function save() {
    setBusy(true);
    try {
      await update_profile(new FormData(form.current!));
      location.reload();
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  return (
    <>
      <h2 className="text-2xl font-bold tracking-tight">
        Administrator profile
      </h2>
      <div className="grid items-start gap-5 xl:grid-cols-3">
        <section className="grid justify-items-center gap-3 rounded-2xl border border-line bg-panel p-7 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-primary/10 text-2xl font-bold text-primary uppercase">
            {admin?.email.slice(0, 2)}
          </span>
          <b className="break-all">{admin?.email}</b>
          <span className="text-primary">Super Administrator</span>
          <span className="mt-4 text-xs break-all text-muted">
            Account ID · {admin?.id}
          </span>
        </section>
        <form
          ref={form}
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            setOpen(true);
          }}
          className="grid justify-items-start gap-5 rounded-2xl border border-line bg-panel p-6 xl:col-span-2 [&>label]:w-full"
        >
          <h3 className="font-semibold">Change sign-in email</h3>
          <Input
            label="Email address"
            name="email"
            type="email"
            maxLength={250}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Current password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <Button disabled={email === admin?.email}>Update email</Button>
        </form>
      </div>
      {open && (
        <Confirm
          title="Change sign-in email?"
          busy={busy}
          error={error}
          close={() => setOpen(false)}
          confirm={save}
        >
          Use {email} for future sign-ins and account recovery?
        </Confirm>
      )}
    </>
  );
}
