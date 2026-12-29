"use client";
import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  PauseCircle,
  ShieldBan,
  ArrowRight,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
} from "recharts";
import Link from "next/link";
import { api, message } from "@/api/base_url";
import {
  type Organization,
  statuses,
  date,
  newest,
} from "@/constraints/config";
import { useAppSelector } from "@/redux/hooks";
import Table from "@/components/Table";
import Skeleton from "@/components/Skeleton";
import ErrorMessage from "@/components/Error";
import StatusBadge from "@/components/StatusBadge";
async function get_organizations() {
  const res = await api.get("/organization/all", {
    validateStatus: (s) => s === 200 || s === 404,
  });
  if (res.status === 404 && res.data.message === "No organization found.")
    return [];
  if (!Array.isArray(res.data.data)) throw Error();
  return res.data.data.sort(newest);
}
export default function Dashboard() {
  const [rows, setRows] = useState<Organization[]>([]),
    [busy, setBusy] = useState(true),
    [error, setError] = useState(""),
    [months, setMonths] = useState(6);
  const admin = useAppSelector((s) => s.auth.admin);
  async function load() {
    setBusy(true);
    setError("");
    try {
      setRows(await get_organizations());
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
  const colors = ["var(--primary)", "var(--text_secondary)", "var(--warning)"];
  const groups = statuses.map((name, i) => ({
    name,
    value: rows.filter((r) => r.status === name).length,
    fill: colors[i],
  }));
  const today = new Date();
  const trend = Array.from({ length: months }, (_, i) => {
    const month = new Date(
      today.getFullYear(),
      today.getMonth() - months + i + 1,
      1,
    );
    const next = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    return {
      month: month.toLocaleString("en", { month: "short" }),
      registrations: rows.filter(
        (r) => new Date(r.created_at) >= month && new Date(r.created_at) < next,
      ).length,
    };
  });
  const icons = [Building2, CheckCircle2, PauseCircle, ShieldBan];
  const styles = [
    "bg-primary/10 text-primary",
    "bg-success/10 text-success",
    "bg-muted/10 text-muted",
    "bg-warning/10 text-amber-600 dark:text-warning",
  ];
  const panel = "rounded-2xl border border-border bg-surface shadow-xs";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 [&>div]:min-w-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight break-all">
            Welcome back, {admin?.email.split("@")[0]}
          </h2>
          <p className="mt-1 text-muted">
            Platform overview · {date(today.toISOString())}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Refresh dashboard"
            className="rounded-lg border border-line bg-panel px-3 hover:text-primary"
            onClick={load}
          >
            <RefreshCw size={16} />
          </button>
          <Link
            className="flex items-center gap-2 rounded-lg bg-primary-hover px-4 py-3 text-[13px] font-semibold text-white dark:text-sidebar"
            href="/organizations?create=1"
          >
            <Plus size={17} />
            New organization
          </Link>
        </div>
      </div>
      {busy ? (
        <Skeleton />
      ) : error ? (
        <ErrorMessage text={error} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              { name: "Total organizations", value: rows.length },
              ...groups,
            ].map(({ name, value }, i) => {
              const Icon = icons[i];
              return (
                <Link
                  href={i ? `/organizations?status=${name}` : "/organizations"}
                  key={name}
                  className={`${panel} flex flex-wrap-reverse items-center justify-between gap-2 p-4 transition hover:-translate-y-0.5 hover:shadow-sm md:p-5`}
                >
                  <div>
                    <p className="text-[13px] font-medium text-muted first-letter:uppercase">
                      {name}
                    </p>
                    <strong className="mt-2 block text-3xl tracking-tight">
                      {value}
                    </strong>
                  </div>
                  <span className={`rounded-xl p-3 ${styles[i]}`}>
                    <Icon size={22} />
                  </span>
                </Link>
              );
            })}
          </div>
          {rows.length > 0 ? (
            <div className="grid gap-5 xl:grid-cols-5">
              <section className={`${panel} min-w-0 p-5 xl:col-span-3`}>
                <div className="mb-7 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">Organization registrations</h3>
                  <select
                    className="rounded-lg border border-line bg-soft p-2 text-xs"
                    aria-label="Registration period"
                    value={months}
                    onChange={(e) => setMonths(Number(e.target.value))}
                  >
                    <option value={6}>Last 6 months</option>
                    <option value={12}>Last 12 months</option>
                  </select>
                </div>
                <ResponsiveContainer width="100%" height={224}>
                  <AreaChart data={trend} margin={{ right: 12, top: 8 }}>
                    <defs>
                      <linearGradient id="wash" x1="0" x2="0" y1="0" y2="1">
                        <stop stopColor="var(--primary)" stopOpacity={0.32} />
                        <stop
                          offset="100%"
                          stopColor="var(--primary)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--border)"
                      strokeDasharray="4 4"
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--text_secondary)", fontSize: 11 }}
                    />
                    <YAxis
                      width={30}
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "var(--text_secondary)", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--surface)",
                        borderColor: "var(--border)",
                        borderRadius: 12,
                      }}
                    />
                    <Area
                      dataKey="registrations"
                      name="Registrations"
                      type="monotone"
                      stroke="var(--primary)"
                      strokeWidth={3}
                      fill="url(#wash)"
                      dot={{ r: 3, fill: "var(--primary)" }}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </section>
              <section className={`${panel} min-w-0 p-5 xl:col-span-2`}>
                <h3 className="font-semibold">Organization status</h3>
                <div className="relative my-3">
                  <ResponsiveContainer width="100%" height={190}>
                    <PieChart>
                      <Pie
                        data={groups}
                        dataKey="value"
                        innerRadius={66}
                        outerRadius={86}
                        stroke="var(--surface)"
                        strokeWidth={3}
                        isAnimationActive={false}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 grid content-center text-center">
                    <b className="text-3xl">{rows.length}</b>
                    <span className="text-xs text-muted">Organizations</span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-around gap-2">
                  {groups.map((g) => (
                    <span
                      key={g.name}
                      className="flex items-center gap-1.5 text-xs capitalize"
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ background: g.fill }}
                      />
                      {g.name} <b>{g.value}</b>
                    </span>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className={`${panel} p-10 text-center text-muted`}>
              No organizations yet. Create the first organization to see
              registration trends.
            </div>
          )}
          <section className={`${panel} overflow-hidden`}>
            <div className="flex items-center justify-between p-5">
              <h3 className="font-semibold">Recent organizations</h3>
              <Link
                href="/organizations"
                className="flex items-center gap-2 text-xs font-semibold text-primary"
              >
                View all <ArrowRight size={15} />
              </Link>
            </div>
            {rows.length > 0 && (
              <Table
                columns={[
                  "Organization",
                  "Email",
                  "Phone",
                  "Registered",
                  "Status",
                  "Details",
                ]}
              >
                {rows.slice(0, 5).map((r) => (
                  <tr key={r.id}>
                    <td className="font-semibold">{r.name}</td>
                    <td>{r.email || "—"}</td>
                    <td>{r.phone || "—"}</td>
                    <td>{date(r.created_at)}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>
                      <Link
                        className="font-semibold text-primary"
                        href={`/organizations/${r.id}`}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </Table>
            )}
          </section>
        </>
      )}
    </>
  );
}
