# CRM Control Center

A standalone Next.js App Router application for CRM 2.0 super administrators. It does not use an organization login or require database credentials.

## Local development

Use Node.js and npm. The tested environment uses Node 26. Run the following in this directory on a fresh checkout.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost on port 3002](http://localhost:3002). Start CRM 2.0 separately. Its health check is [on port 5000](http://localhost:5000/api/health). Sign in with an existing platform administrator email and password.

Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000` in `.env.local`. Use the Express origin without an API path. If CRM moves back to 3000, update the value and restart Next.js. Rebuild production after changing public variables. The optional server-only `CRM_API_URL` takes precedence at runtime and is used by the isolated tests. Neither URL should contain a secret.

## Request flow and security

- Browser calls use the Axios instance in `api/base_url.ts`. Its relative URL is intentional. The route handler at `app/api/admin/[...path]/route.ts` forwards an allowlist of methods and paths to the configured Express origin under `/api/admin`.
- The handler checks the custom request header, browser fetch origin and write origin. It does not forward browser-supplied authorization headers, arbitrary destinations or the employee session. It sends a Bearer token from the admin cookie to Express.
- Express sets `super_admin_token`. The handler maps it to `__Host-crm-control` for one day. OTP verification places the ten-minute recovery token in `__Host-crm-recovery` and strips it from JSON. Both cookies use Secure, HttpOnly, SameSite Strict, no Domain and path /. Use HTTPS outside localhost. Ports share localhost cookies. Use a dedicated trusted admin hostname in production and preserve the original host and scheme at the reverse proxy.
- The root navigator, protected layout and authentication layout validate the role using `GET /api/admin/me`. Express checks the database account and session version. Logout and password changes revoke all sessions. A 401 on a protected request sends the browser to login.
- No Express CORS change is required for this route handler. A browser calling Express directly would require port 3002 in FRONTEND_URL. The custom control header is only for Next.js. Rate limits on Express may be shared across clients behind a proxy.
- Real password recovery requires working mail delivery on the backend. Never put database credentials, signing keys or mail credentials in this app.

## Structure

- `app/index.tsx` chooses the initial route. The auth group has login and reset. The protected group has dashboard, organizations, organizations/[id], users, profile and settings.
- Each page exports its index from page.tsx. Keep page-specific async functions at the top of index.tsx. For example, `await api.get("/organization/all")` returns the organization list in `response.data.data`. Keep page data in local React state.
- `components/` contains the shared workspace, navigation, forms, dialogs, table and loading states. The login illustration lives in `public/control.svg`.
- `redux/store.ts` combines admin identity, theme and navigation. The provider initializes appearance from cookies read by the root layout to avoid a theme flash. Redux stores no credentials.
- `constraints/colors.ts` registers light and dark variables through a Tailwind plugin. `app/globals.css` maps them to utilities such as bg-surface, text-foreground and border-border. The root dark class selects the other palette.
- To add a module, confirm a protected super admin endpoint first. Add the specific method and path to the proxy, create its protected folder with index.tsx and page.tsx, and add a link to `constraints/navigation.ts`. Use `export { default } from "./index";` in page.tsx.

## What the API supports

All paths below are relative to `/api/admin`.

| Area | Endpoints |
| --- | --- |
| Session | POST /login, GET /me, POST /logout |
| Profile and password | PATCH /update/profile, PATCH /otp/password |
| Recovery | POST /password-reset/send-otp, POST /password-reset/verify-otp, PATCH /password-reset |
| Organizations | GET /organization/all, POST /organization/create, PATCH /organization/update/status/:id |
| Change review | GET /organization/update/all, PATCH /organization/update/profile/:requestId |
| Organization admin | POST /user/create/:organizationId |

The full, unpaginated organization list powers local filters, pagination, details, counts and monthly registrations. Revisit these calculations if Express adds pagination. The profile update endpoint accepts a pending request ID. It cannot directly edit or reject a profile. Status changes support active, inactive and suspended. The API does not expose platform user or branch lists, user edits, audit logs, notification settings, or a profile photo. The user creation endpoint expects the initial password in a field named password_hash and hashes it on the server. It grants organization access only. The new user must verify their email in the employee application.

## Verification

```sh
npm run typecheck
npm run lint
npm run build
npm test
npm start
```

The browser test requires a production build, Chromium, PostgreSQL tools (initdb and pg_ctl), OpenSSL and the CRM source with its installed dependencies. Set CHROMIUM or CRM_SOURCE to override /usr/bin/chromium or $HOME/crm2.0. Run as an unprivileged user. The suite uses temporary loopback ports 15491 and 15492, a temporary backend copy, a private PostgreSQL socket, generated signing key and local OTP capture. It creates disposable test accounts and organizations and removes its temporary cluster on exit. It never uses the live CRM database or sends email. Run only one test suite at a time. Development and production both use port 3002, so run one at a time.
