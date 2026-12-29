import { type NextRequest, NextResponse } from "next/server";
import { backend, session_cookie, reset_cookie } from "@/api/session";

const routes = [
  "POST login",
  "POST logout",
  "GET me",
  "PATCH update/profile",
  "PATCH otp/password",
  "POST password-reset/send-otp",
  "POST password-reset/verify-otp",
  "PATCH password-reset",
  "GET organization/all",
  "POST organization/create",
  "GET organization/update/all",
];
const options = {
  secure: true,
  httpOnly: true,
  sameSite: "strict" as const,
  path: "/",
};
async function proxy(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join("/");
  const key = `${req.method} ${path}`;
  if (
    !routes.includes(key) &&
    !/^(PATCH organization\/update\/(profile|status)|POST user\/create)\/[a-f0-9-]{36}$/i.test(
      key,
    )
  )
    return new Response(null, { status: 404 });
  const origin = req.headers.get("origin");
  if (
    req.headers.get("x-control-center") !== "admin" ||
    (req.headers.get("sec-fetch-site") &&
      req.headers.get("sec-fetch-site") !== "same-origin") ||
    (req.method !== "GET" &&
      origin !== `${req.nextUrl.protocol}//${req.headers.get("host")}`)
  )
    return new Response(null, { status: 403 });
  const token = req.cookies.get(session_cookie)?.value;
  const isPublic = path === "login" || path.startsWith("password-reset");
  if (!isPublic && !token)
    return NextResponse.json({ message: "Please sign in." }, { status: 401 });
  try {
    let body = req.method === "GET" ? undefined : (await req.text()) || "{}";
    if (path === "password-reset") {
      const { password } = JSON.parse(body || "{}");
      body = JSON.stringify({
        password,
        reset_token: req.cookies.get(reset_cookie)?.value,
      });
    }
    const result = await fetch(`${backend}/${path}`, {
      method: req.method,
      body,
      headers: {
        "Content-Type": "application/json",
        ...(!isPublic && token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(27000),
    });
    const data = await result.json();
    const recovery = data.reset_token;
    delete data.reset_token;
    const response = NextResponse.json(data, {
      status: result.status,
      headers: { "Cache-Control": "private, no-store" },
    });
    if (result.ok && path === "login") {
      const cookie = result.headers
        .getSetCookie()
        .find((c) => c.startsWith("super_admin_token="));
      const value = cookie?.split(";")[0].slice("super_admin_token=".length);
      if (!value) throw Error("Missing session");
      response.cookies.set(session_cookie, value, {
        ...options,
        maxAge: 86400,
      });
    }
    if (result.ok && path === "password-reset/verify-otp" && recovery)
      response.cookies.set(reset_cookie, recovery, { ...options, maxAge: 600 });
    if (
      result.ok &&
      ["password-reset", "login", "logout", "password-reset/send-otp"].includes(
        path,
      )
    )
      response.cookies.set(reset_cookie, "", { ...options, maxAge: 0 });
    if (
      (result.ok &&
        ["logout", "otp/password", "password-reset"].includes(path)) ||
      (!isPublic && result.status === 401)
    )
      response.cookies.set(session_cookie, "", { ...options, maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json({ message: "CRM unavailable." }, { status: 502 });
  }
}
export { proxy as GET, proxy as POST, proxy as PATCH };
