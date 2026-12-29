"use client";
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { UserRoundPlus, ShieldCheck } from "lucide-react";
import { api, message } from "@/api/base_url";
import type { Organization } from "@/constraints/config";
import Input from "@/components/Input";
import Button from "@/components/Button";
import Select from "@/components/Select";
import Confirm from "@/components/Confirm";
import ErrorMessage from "@/components/Error";
import Skeleton from "@/components/Skeleton";
async function get_organizations() {
  const res = await api.get("/organization/all", {
    validateStatus: (s) => s === 200 || s === 404,
  });
  if (res.data.message === "No organization found.") return [];
  return res.data.data.filter((r: Organization) => r.status === "active");
}
async function create_admin(id: string, form: FormData) {
  const res = await api.post(`/user/create/${id}`, Object.fromEntries(form));
  return res.data.data;
}
export default function Users() {
  const params = useSearchParams(),
    form = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [rows, setRows] = useState<Organization[]>([]),
    [id, setId] = useState(params.get("organization") || ""),
    [loading, setLoading] = useState(true);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [open, setOpen] = useState(false),
    [done, setDone] = useState("");
  useEffect(() => {
    get_organizations()
      .then(setRows)
      .catch((err) => setError(message(err)))
      .finally(() => setLoading(false));
  }, []);
  async function save() {
    setBusy(true);
    try {
      const user = await create_admin(id, new FormData(form.current!));
      setDone(
        user.email +
          " was created as an organization admin. Email verification is required before sign-in.",
      );
      form.current?.reset();
      setId("");
      setOpen(false);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <Skeleton />;
  return (
    <>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Organization administrators
        </h2>
        <p className="mt-1 text-muted">
          Create an administrator for an active organization.
        </p>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-3">
        <form
          ref={form}
          className="grid gap-5 rounded-2xl border border-line bg-panel p-6 sm:grid-cols-2 xl:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            setEmail(String(new FormData(e.currentTarget).get("email")));
            setDone("");
            setError("");
            setOpen(true);
          }}
        >
          <div className="space-y-4 sm:col-span-2">
            <h3 className="flex items-center gap-2 font-semibold">
              <UserRoundPlus size={19} className="text-primary" />
              New administrator
            </h3>
            {done && (
              <p
                role="status"
                className="rounded-lg bg-success/10 p-3 text-ink"
              >
                {done}
              </p>
            )}
            {!open && <ErrorMessage text={error} />}
            <Select
              label="Organization"
              required
              value={id}
              onChange={(e) => setId(e.target.value)}
            >
              <option value="">
                {rows.length
                  ? "Select an organization"
                  : "No active organizations"}
              </option>
              {rows.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
          </div>
          <Input label="Full name" name="name" maxLength={150} required />
          <Input
            label="Work email"
            type="email"
            name="email"
            required
            maxLength={255}
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            pattern="[6-9][0-9]{9}"
            title="10 digits starting with 6–9"
          />
          <Input label="Designation" name="designation" maxLength={100} />
          <div className="space-y-3 sm:col-span-2">
            <Input
              label="Initial password"
              name="password_hash"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
            <p className="text-xs text-muted">
              At least 8 characters with an uppercase letter, number and symbol.
              Maximum 72 bytes.
            </p>
            <Button disabled={!rows.some((r) => r.id === id)}>
              Create administrator
            </Button>
          </div>
        </form>
        <aside className="space-y-3 rounded-2xl border border-line bg-panel p-6">
          <ShieldCheck className="text-primary" />
          <h3 className="font-semibold">Organization access only</h3>
          <p className="leading-6 text-muted">
            This role manages users, branches and organization details within
            one account. It does not grant access to the Control Center.
          </p>
          <p className="border-t border-line pt-4 text-xs leading-5 text-muted">
            The platform API supports account creation only. Existing users are
            managed inside their organization.
          </p>
        </aside>
      </div>
      {open && (
        <Confirm
          busy={busy}
          error={error}
          title="Create organization administrator?"
          close={() => {
            setOpen(false);
            setError("");
          }}
          confirm={save}
        >
          Grant {email} administrator access to{" "}
          {rows.find((r) => r.id === id)?.name}?
        </Confirm>
      )}
    </>
  );
}
