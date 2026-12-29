"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ArrowLeft, Building2 } from "lucide-react";
import { api, message } from "@/api/base_url";
import {
  type Organization,
  type Change,
  date,
  statuses,
} from "@/constraints/config";
import Button from "@/components/Button";
import Select from "@/components/Select";
import Table from "@/components/Table";
import Confirm from "@/components/Confirm";
import StatusBadge from "@/components/StatusBadge";
import ErrorMessage from "@/components/Error";
import Skeleton from "@/components/Skeleton";
import { toast } from "@/redux/provider";
async function get_details(id: string) {
  const [list, changes] = await Promise.all([
    api.get("/organization/all", {
      validateStatus: (s) => s === 200 || s === 404,
    }),
    api.get("/organization/update/all", {
      validateStatus: (s) => s === 200 || s === 404,
    }),
  ]);
  return {
    row: list.data.data?.find((r: Organization) => r.id === id),
    changes: changes.data.data.filter((c: Change) => c.organization_id === id),
  };
}
async function approve_request(id: string) {
  await api.patch(`/organization/update/profile/${id}`, {});
}
async function change_status(id: string, status: string) {
  await api.patch(`/organization/update/status/${id}`, { status });
}
const sections = [
  {
    title: "Organization profile",
    fields: ["name", "legal_name", "slug", "currency", "timezone"],
  },
  { title: "Contact information", fields: ["email", "phone", "website"] },
  {
    title: "Business registration",
    fields: ["gstin", "pan", "created_at", "updated_at"],
  },
];
function label(key: string) {
  return ["gstin", "pan"].includes(key)
    ? key.toUpperCase()
    : key.replaceAll("_", " ");
}
export default function Details() {
  const { id } = useParams<{ id: string }>();
  const [row, setRow] = useState<Organization>(),
    [requests, setRequests] = useState<Change[]>([]),
    [status, setStatus] = useState("");
  const [action, setAction] = useState(""),
    [busy, setBusy] = useState(true),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [failure, setFailure] = useState("");
  async function load() {
    setBusy(true);
    setError("");
    try {
      const result = await get_details(id);
      setRow(result.row);
      setStatus(result.row?.status || "");
      setRequests(result.changes);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  // biome-ignore lint/correctness/useExhaustiveDependencies: Reload on route ID change.
  useEffect(() => {
    load();
  }, [id]);
  async function confirm() {
    setSaving(true);
    try {
      if (action === "status") await change_status(id, status);
      else await approve_request(action);
      setAction("");
      toast("Organization updated");
      await load();
    } catch (err) {
      setFailure(message(err));
    } finally {
      setSaving(false);
    }
  }
  if (busy) return <Skeleton />;
  if (error)
    return (
      <>
        <ErrorMessage text={error} />
        <Button onClick={load}>Retry</Button>
      </>
    );
  if (!row)
    return (
      <Link href="/organizations">
        Organization not found. Return to directory
      </Link>
    );
  const record: Record<string, string | null> = { ...row };
  return (
    <>
      <Link
        href="/organizations"
        className="inline-flex items-center gap-2 text-primary"
      >
        <ArrowLeft size={16} />
        Organizations
      </Link>
      <div className="flex flex-wrap items-center gap-4">
        <span className="rounded-xl bg-primary/10 p-4 text-primary">
          <Building2 />
        </span>
        <h2 className="max-w-full text-2xl font-bold break-words">
          {row.name}
        </h2>
        <StatusBadge status={row.status} />
        {row.status === "active" && (
          <Link
            className="ml-auto font-semibold text-primary"
            href={`/users?organization=${id}`}
          >
            Create administrator →
          </Link>
        )}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        {sections.map((s) => (
          <section
            key={s.title}
            className="rounded-xl border border-line bg-panel p-5"
          >
            <h3 className="mb-4 font-semibold">{s.title}</h3>
            {s.fields.map((key) => (
              <div
                key={key}
                className="flex justify-between gap-4 border-t border-line py-3 text-[13px]"
              >
                <span className="shrink-0 text-muted capitalize">
                  {label(key)}
                </span>
                <span className="text-right break-all">
                  {key.endsWith("_at")
                    ? date(record[key] || "")
                    : record[key] || "—"}
                </span>
              </div>
            ))}
          </section>
        ))}
      </div>
      <section className="flex flex-wrap items-end gap-4 rounded-xl border border-line bg-panel p-5">
        <div className="mr-auto">
          <h3 className="font-semibold">Account access</h3>
          <p className="mt-1 text-muted">
            Status affects every member of this organization.
          </p>
        </div>
        <Select
          label="Organization status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Button
          disabled={row.status === status}
          onClick={() => {
            setFailure("");
            setAction("status");
          }}
        >
          Change status
        </Button>
      </section>
      <section className="space-y-4">
        <h3 className="font-semibold">Profile change requests</h3>
        {!requests.length && (
          <p className="text-muted">
            No changes submitted by this organization.
          </p>
        )}
        {requests.map((c) => (
          <div
            className="overflow-hidden rounded-xl border border-line bg-panel"
            key={c.id}
          >
            <div className="flex flex-wrap items-center gap-3 p-4">
              <StatusBadge status={c.status} />
              {date(c.created_at)}
              {c.status === "pending" && (
                <Button
                  className="ml-auto"
                  onClick={() => {
                    setFailure("");
                    setAction(c.id);
                  }}
                >
                  Approve changes
                </Button>
              )}
            </div>
            <Table columns={["Field", "Current value", "Requested value"]}>
              {Object.entries(c.requested_data)
                .filter(([key]) => sections.some((s) => s.fields.includes(key)))
                .map(([key, value]) => (
                  <tr key={key}>
                    <td className="capitalize">{label(key)}</td>
                    <td>{record[key] || "—"}</td>
                    <td>{value ?? "Unchanged"}</td>
                  </tr>
                ))}
            </Table>
          </div>
        ))}
      </section>
      {action && (
        <Confirm
          title={
            action === "status"
              ? "Change organization status?"
              : "Approve profile changes?"
          }
          busy={saving}
          error={failure}
          close={() => setAction("")}
          confirm={confirm}
        >
          {action === "status"
            ? `Set ${row.name} to ${status}. ${status === "active" ? "Eligible members regain access." : "All members will lose access, including those already signed in."}`
            : `Apply this request to ${row.name}? The submitted values will replace the current profile fields.`}
        </Confirm>
      )}
    </>
  );
}
