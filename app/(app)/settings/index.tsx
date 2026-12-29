"use client";
import { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { useAppSelector } from "@/redux/hooks";
import { setDark } from "@/redux/slices/themeSlice";
import { collapse } from "@/redux/slices/navigationSlice";
import { api, message } from "@/api/base_url";
import { password_rule, password_hint } from "@/constraints/config";
import Input from "@/components/Input";
import Button from "@/components/Button";
import Confirm from "@/components/Confirm";
import ErrorMessage from "@/components/Error";
async function change_password(form: FormData) {
  await api.patch("/otp/password", {
    old_password: form.get("old_password"),
    new_password: form.get("new_password"),
  });
}
export default function Settings() {
  const dispatch = useDispatch(),
    dark = useAppSelector((s) => s.theme.dark),
    compact = useAppSelector((s) => s.navigation.collapsed);
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function save() {
    setBusy(true);
    try {
      await change_password(new FormData(form.current!));
      location.replace("/login");
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  return (
    <>
      <h2 className="text-2xl font-bold tracking-tight">Account settings</h2>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="space-y-5 rounded-2xl border border-line bg-panel p-6">
          <h3 className="font-semibold">Appearance</h3>
          <p className="text-muted">Preferences are saved in this browser.</p>
          {["Theme", "Sidebar"].map((title, i) => (
            <div
              key={title}
              className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5"
            >
              {title}
              <div className="flex gap-1 rounded-xl bg-soft p-1">
                {(i ? ["Expanded", "Collapsed"] : ["Light", "Dark"]).map(
                  (option, j) => (
                    <Button
                      key={option}
                      aria-pressed={(i ? compact : dark) === Boolean(j)}
                      variant={
                        (i ? compact : dark) === Boolean(j)
                          ? "primary"
                          : "secondary"
                      }
                      onClick={() =>
                        dispatch(i ? collapse(Boolean(j)) : setDark(Boolean(j)))
                      }
                    >
                      {option}
                    </Button>
                  ),
                )}
              </div>
            </div>
          ))}
        </section>
        <form
          ref={form}
          className="grid gap-5 rounded-2xl border border-line bg-panel p-6"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            if (data.get("new_password") !== data.get("confirm"))
              return setError("Passwords do not match.");
            setError("");
            setOpen(true);
          }}
        >
          <h3 className="font-semibold">Password and security</h3>
          <Input
            type="password"
            name="old_password"
            label="Current password"
            autoComplete="current-password"
            required
          />
          <Input
            type="password"
            name="new_password"
            label="New password"
            pattern={password_rule}
            autoComplete="new-password"
            required
          />
          <p className="text-xs text-muted">{password_hint}</p>
          <Input
            type="password"
            label="Confirm new password"
            name="confirm"
            autoComplete="new-password"
            required
          />
          {!open && <ErrorMessage text={error} />}
          <Button className="justify-self-start">Update password</Button>
        </form>
      </div>
      {open && (
        <Confirm
          title="Change your password?"
          busy={busy}
          error={error}
          close={() => setOpen(false)}
          confirm={save}
        >
          All sessions will end. Sign in again with your new password.
        </Confirm>
      )}
    </>
  );
}
