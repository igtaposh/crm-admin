import { cookies } from "next/headers";
import { cache } from "react";
import type { Admin } from "@/redux/slices/authSlice";
export const backend = `${(
  process.env.CRM_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  ""
).replace(/\/$/, "")}/api/admin`;
export const session_cookie = "__Host-crm-control";
export const reset_cookie = "__Host-crm-recovery";
export const session = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(session_cookie)?.value;
  if (!token) return null;
  const res = await fetch(`${backend}/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw Error("Session validation unavailable");
  const { data } = await res.json();
  if (data?.type !== "super_admin" || !data.id || !data.email) return null;
  return { id: data.id, email: data.email, type: data.type };
});
