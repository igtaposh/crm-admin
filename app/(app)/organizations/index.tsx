"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Plus, RefreshCw } from "lucide-react";
import { api, message } from "@/api/base_url";
import {
  date,
  newest,
  statuses,
  type Organization,
  type Change,
} from "@/constraints/config";
import Input from "@/components/Input";
import Button from "@/components/Button";
import Searchbox from "@/components/Searchbox";
import Select from "@/components/Select";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import Table from "@/components/Table";
import Drawer from "@/components/Drawer";
import Skeleton from "@/components/Skeleton";
import ErrorMessage from "@/components/Error";
import { toast } from "@/redux/provider";
async function get_organizations() {
  const response = await api.get("/organization/all", {
    validateStatus: (s) => s === 200 || s === 404,
  });
  if (response.data.message === "No organization found.") return [];
  return response.data.data.sort(newest);
}
async function get_requests() {
  const response = await api.get("/organization/update/all", {
    validateStatus: (s) => s === 200 || s === 404,
  });
  return response.data.data.filter((r: Change) => r.status === "pending");
}
async function create_organization(form: FormData) {
  const body = Object.fromEntries(form);
  for (const key in body) body[key] = String(body[key]).trim();
  const res = await api.post("/organization/create", body);
  return res.data.data;
}
export default function Organizations() {
  const params = useSearchParams(),
    router = useRouter();
  const [rows, setRows] = useState<Organization[]>([]),
    [requests, setRequests] = useState<Change[]>([]);
  const [query, setQuery] = useState(params.get("q") || ""),
    [status, setStatus] = useState(params.get("status") || ""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [pending, setPending] = useState(false);
  const [page, setPage] = useState(1),
    [open, setOpen] = useState(params.has("create")),
    [busy, setBusy] = useState(true),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [formError, setFormError] = useState("");
  async function load() {
    setBusy(true);
    setError("");
    try {
      const [list, changes] = await Promise.all([
        get_organizations(),
        get_requests(),
      ]);
      setRows(list);
      setRequests(changes);
      setPage(1);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  // biome-ignore lint/correctness/useExhaustiveDependencies: Initial read only.
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    setQuery(params.get("q") || "");
    setStatus(params.get("status") || "");
    setPage(1);
    setFrom("");
    setTo("");
    setPending(false);
    setOpen(params.has("create"));
  }, [params]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const row = await create_organization(new FormData(e.currentTarget));
      toast("Organization created");
      router.replace(`/organizations/${row.id}`);
    } catch (err) {
      setFormError(message(err));
      setSaving(false);
    }
  }
  const filtered = rows.filter((r) => {
    const day = new Date(r.created_at).toLocaleDateString("sv-SE");
    return (
      (!status || r.status === status) &&
      (!from || day >= from) &&
      (!to || day <= to) &&
      (!pending || requests.some((c) => c.organization_id === r.id)) &&
      [r.name, r.slug, r.email, r.phone, r.gstin, r.website, r.legal_name]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Organization directory
          </h2>
          <p className="mt-1 text-muted">
            Manage accounts and review profile changes.
          </p>
        </div>
        <Button
          onClick={() => {
            setFormError("");
            setOpen(true);
          }}
        >
          <Plus size={16} />
          New organization
        </Button>
      </div>
      <section className="overflow-hidden rounded-2xl border border-line bg-panel shadow-xs">
        <div className="flex flex-wrap gap-5 border-b border-line px-5">
          {["All organizations", "Pending changes"].map((t, i) => (
            <button
              type="button"
              key={t}
              onClick={() => {
                setPending(Boolean(i));
                setPage(1);
              }}
              className={`border-b-2 py-4 text-[13px] font-semibold transition-colors ${pending === Boolean(i) ? "border-primary text-primary" : "border-transparent text-muted"}`}
            >
              {t} · {i ? requests.length : rows.length}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3 p-5">
          <div className="min-w-44 flex-1">
            <Searchbox
              placeholder="Search name, email, GSTIN…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Input
            label="Registered from"
            type="date"
            value={from}
            max={to}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
          />
          <Input
            label="Through"
            type="date"
            min={from}
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
          />
          <Button
            variant="outline"
            aria-label="Refresh organizations"
            onClick={load}
          >
            <RefreshCw size={17} />
          </Button>
        </div>
        {busy ? (
          <Skeleton />
        ) : error ? (
          <ErrorMessage text={error} />
        ) : filtered.length === 0 ? (
          <p className="p-12 text-center text-muted">
            No matching organizations.
          </p>
        ) : (
          <Table
            columns={[
              "Organization",
              "Contact",
              "Status",
              "Registered",
              "Actions",
              "Website",
              "GSTIN",
              "Currency",
              "Timezone",
            ]}
          >
            {filtered.slice((page - 1) * 12, page * 12).map((r) => (
              <tr key={r.id}>
                <td>
                  <Link
                    href={`/organizations/${r.id}`}
                    className="font-semibold hover:text-primary"
                  >
                    {r.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted">{r.slug}</p>
                </td>
                <td>
                  {r.email || "—"}
                  <p className="text-xs text-muted">{r.phone}</p>
                </td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>{date(r.created_at)}</td>
                <td>
                  <Link
                    className="font-semibold text-primary"
                    href={`/organizations/${r.id}`}
                  >
                    {requests.some((c) => c.organization_id === r.id)
                      ? "Review changes"
                      : "Manage"}
                  </Link>
                </td>
                <td>{r.website || "—"}</td>
                <td>{r.gstin || "—"}</td>
                <td>{r.currency}</td>
                <td>{r.timezone}</td>
              </tr>
            ))}
          </Table>
        )}
        <div className="border-t border-line p-4">
          <Pagination page={page} total={filtered.length} change={setPage} />
        </div>
      </section>
      {open && (
        <Drawer
          title="New organization"
          close={() => {
            if (!saving) {
              setOpen(false);
              if (params.has("create")) router.replace("/organizations");
            }
          }}
        >
          <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Organization name"
              name="name"
              maxLength={200}
              required
            />
            <Input label="Legal name" name="legal_name" maxLength={250} />
            <Input label="Email" type="email" name="email" maxLength={255} />
            <Input
              label="Phone"
              name="phone"
              type="tel"
              pattern="[6-9][0-9]{9}"
              title="10 digits starting with 6–9"
            />
            <div className="sm:col-span-2">
              <Input
                label="Website"
                placeholder="company.com"
                name="website"
                maxLength={255}
              />
            </div>
            <Input
              label="GSTIN"
              name="gstin"
              maxLength={15}
              pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]"
            />
            <Input
              label="PAN"
              name="pan"
              maxLength={10}
              pattern="[A-Z]{5}[0-9]{4}[A-Z]"
            />
            <Input
              label="Currency"
              name="currency"
              defaultValue="INR"
              pattern="[A-Z]{3}"
              required
            />
            <Input
              label="Timezone"
              name="timezone"
              defaultValue="Asia/Kolkata"
              maxLength={60}
              required
            />
            <div className="space-y-4 sm:col-span-2">
              <ErrorMessage text={formError} />
              <p className="text-xs text-muted">
                This creates an active organization. An administrator can be
                assigned separately.
              </p>
              <Button loading={saving}>Create organization</Button>
            </div>
          </form>
        </Drawer>
      )}
    </>
  );
}
