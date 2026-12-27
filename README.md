# PayOpps frontend

The web app for PayOpps, a subscription management platform: plans, recurring payments and webhooks. So far it covers signing in. Sign-up, email verification and password reset are built but switched off until the backend supports them. After signing in, people reach a dashboard that shows sample data until the backend is ready.

| Part | Status |
| --- | --- |
| Sign-in | Done, connected to the backend |
| Emailed sign-in codes | Built, switched off. Needs the backend |
| Sign-in with Google and Apple | Buttons built, switched off. Needs the backend |
| Sign-up and email verification | Built, switched off. Needs the backend |
| Password reset | Built, switched off. Needs the backend |
| Public website: features, pricing, how it works | Done. Prices and plan limits are placeholders |
| Dashboard: KPIs, revenue chart, payments, clients, webhooks | Design done, with sample data. Creating a client works until you reload |
| Separate pages for clients, payments, webhooks, plans and subscriptions | Not started |
| Backend | Not in this repo. A built-in mock can stand in for it during development |

Built with React, TypeScript and Vite. The reasons behind the main choices are in [DECISIONS.md](DECISIONS.md), and what protects it is in [docs/SECURITY.md](docs/SECURITY.md).

## Run it

```sh
npm install
cp .env.example .env.development.local   # turns the mock on for development
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Tests in `src/test/`. They run the real pages against a fake backend, and real builds |
| `npm run lint` | Finds common mistakes and unsafe code |
| `npm run build` | Checks the structure, types and security settings, then writes `dist/` |
| `npm run preview` | Serves `dist/` with the security headers |

Use Node 20 or 22+. Node 21 works, but shows warnings. If installing a new version of Vitest fails with `edgesOut`, add `--legacy-peer-deps`: it is a bug in npm.

| Variable | Purpose |
| --- | --- |
| `VITE_USE_MOCK` | `true` uses the mock. Anything else uses the real backend. |
| `VITE_API_BASE_URL` | Prefix for every request. Default `/v1`. A build accepts only `https://` addresses or a path. |

Both are visible to every visitor, so never put a secret in a `VITE_` variable.

Keep the mock setting in `.env.development.local`, as above. `npm run build` ignores that file, and fails if the mock is turned on in any other way.

Brand name, headline, tagline and an optional image to replace the animated dunes are in `src/config/site.ts`.

## Structure

```
src/
  main.tsx             Starts the app
  config/              Settings: env.ts (.env values), paths.ts (every URL), screens.ts (which screens are on), site.ts (brand text)
  app/                 Joins the features together
    AppRoutes.tsx      All routes, and which ones need a signed-in user
    ErrorBoundary.tsx  Message shown if a page crashes
    layout/            AppLayout: sidebar, top bar and menu for signed-in pages
                       EntryLayout: the website around sign-in and sign-up
  features/            One folder per subject
    auth/              Sign-in, sign-up, verification, password reset
    clients/           Client list, creating a client
    dashboard/         First page after signing in. Arranges cards from the other features
    landing/           The public website at /
    payments/          Payments, balance
    plans/             Plans and prices
    revenue/           Recurring revenue, revenue history
    webhooks/          Endpoints, deliveries
  shared/              Used by several features, and knows nothing about them
    api/               client.ts (requests), session.ts (tokens), errors.ts
    components/  contexts/  hooks/  utils/
    styles/            One file per component, listed in index.css
  test/                Tests, and the fake backend they use
scripts/
  check-structure.mjs  Enforces the rules below
  secureBuild.ts       Stops an unsafe build
  securityHeaders.ts   Headers the host must send
```

Every feature uses the same folder names, and has only the ones it needs:

| In a feature | Holds |
| --- | --- |
| `api/` | Everything about its data: types, endpoints, requests, mock or sample data |
| `components/` | Its own components |
| `contexts/`, `hooks/` | Its state |
| `pages/` | One file per page |
| `styles/` | Its CSS, imported by the component that uses it |
| `utils/` | Plain functions |
| `routes.tsx` | Its routes, if it has pages |
| `index.ts` | What other code may use. Everything else is private to the feature |

`@/` means `src/`. These rules keep the parts separate:

1. `config` imports nothing else, and `shared` imports only `config`.
2. Features never import from `app`.
3. Features import each other only through `index.ts`: `@/features/auth`, not `@/features/auth/hooks/...`.
4. Features never import each other in a circle.
5. A feature holds only the folders and files in the table above.

`npm run check` tests them, and `npm run build` runs it first, so a build fails if a rule is broken.

### Add a feature

For example, invoices:

1. Add its URL to `src/config/paths.ts`: `invoices: '/invoices'`.
2. Create `src/features/invoices/` with `pages/` and `api/`:

   ```ts
   // api/types.ts
   export interface InvoicesApi {
     list(): Promise<Invoice[]>
   }

   // api/endpoints.ts
   export const ENDPOINTS = { list: '/invoices' } as const

   // api/http.ts
   import { authedRequest } from '@/shared/api'

   export const httpApi: InvoicesApi = {
     list: () => authedRequest(ENDPOINTS.list, { method: 'GET' }),
   }

   // api/index.ts: write mock.ts the same way, against InvoicesApi
   export const invoicesApi: InvoicesApi = env.useMock ? mockApi : httpApi
   ```

3. Export its routes from `routes.tsx`, and re-export them from `index.ts`:

   ```tsx
   export const invoicesRoutes = <Route path={paths.invoices} element={<InvoicesPage />} />
   ```

4. Add them in `src/app/AppRoutes.tsx`, inside `RequireAuth` if they need a signed-in user:

   ```tsx
   <Route element={<RequireAuth />}>
     <Route element={<AppLayout />}>
       {dashboardRoutes}
       {invoicesRoutes}
     </Route>
   </Route>
   ```

5. Add the page to the menu in `src/app/layout/navigation.tsx`. Menu items are section links on the dashboard today, so the first separate page also needs `Sidebar.tsx` to use `NavLink`.

Text typed in the top bar reaches pages through `SearchContext`. Pages inside `RequireAuth` get the user from `useUser()`. Tokens, refresh, timeouts and errors are already handled by `authedRequest`.

### Replace sample data

Only `auth` talks to the backend. `clients`, `payments`, `plans`, `revenue` and `webhooks` show the fixed values in their `api/sampleData.ts`, whatever `VITE_USE_MOCK` says. When the backend has the endpoints for one of them:

1. Add `endpoints.ts`, `http.ts` and `mock.ts` to its `api/`, as in step 2 above, and delete `sampleData.ts`.
2. Load the data in a hook. For clients that is `useClients`, which the dashboard already uses.
3. Show a loading and an error state in its components. Sample data never needed them.

## Pages

| URL | Page | Opens only if |
| --- | --- | --- |
| `/login` | Sign in, with the whole website below it | |
| `/login/otp` | Enter the sign-in code | Sign-in asked for a code |
| `/register` | Create an account, with the whole website below it. `/signup` redirects here | |
| `/verify-email` | Enter the code sent by email | Coming from sign-up, or from signing in unverified |
| `/verify-email/done` | Confirmation | The email was just verified |
| `/forgot-password` | Ask for a reset code | |
| `/forgot-password/code` | Enter the reset code | A code was just requested |
| `/reset-password` | Choose a new password | The reset code was accepted |
| `/reset-password/done` | Confirmation | The password was just changed |
| `/` | Public website | |
| `/product`, `/features`, `/pricing`, `/how-it-works` | Public website, opened at that section | |
| `/dashboard` | Dashboard | Signed in |

The addresses from `/login/otp` to `/reset-password/done` in this table lead to `/login` while their screen is off, which is the default. `src/config/screens.ts` is the only place that switches them; links and buttons follow it. Switch one on only when the backend has its endpoints.

Opening a page without what it needs redirects to the start of that flow. The steps keep their data in memory, so a reload partway through starts the flow again.

## Components

**Shared** (`src/shared/`): use these in any feature.

| Name | What it does |
| --- | --- |
| `Page` | Small label, title, subtitle and content. Sets the tab title, focuses the first field and plays the entrance animation |
| `Field`, `PasswordField` | Label, icon, input and error message. `PasswordField` adds the show/hide button |
| `SubmitRow` | Form error message and submit button, with loading and "Try again in 12s" states |
| `GlowArea` | The light that follows focus. Mark a control with `data-glow` to light all of it |
| `useForm` | Validation, submitting, server errors, focus on the first invalid field, and the glow's colour |
| `useCountdown` | Seconds left until a time, used for resend and rate limits |
| `Logo` | Logo and brand name. `animated` for the main one on a page |
| `Card` | Panel with an icon, title and optional controls |
| `Dialog` | Modal window with a title and close button |
| `Toast` | Short message at the bottom of the screen |
| `CountUp` | Number that rolls to its new value |

**Auth only** (`src/features/auth/components/`):

| Name | What it does |
| --- | --- |
| `AuthLayout` | The two columns: animated panel and form |
| `ScenePanel`, `dunes.ts` | The left panel, and the WebGL scene drawn in it |
| `RequireAuth` | Route guard. Restores the session after a reload, or redirects to sign-in |
| `OtpPage`, `DonePage` | The code step and the confirmation, set up differently by each flow's page |
| `OtpInput` | Six-digit code boxes with paste, arrow keys, SMS autofill and auto-submit |
| `ResendCode` | Resend button with a 30-second wait |
| `StrengthMeter` | Password strength bars |
| `SocialSignIn` | "Continue with Google" and "Continue with Apple" |

**Other features:**

| Feature | Name | What it does |
| --- | --- | --- |
| `clients` | `ClientsCard` | Client list with plan and status |
| | `CreateClientDialog` | Form that adds a client |
| | `useClients` | The client list and how to add to it |
| `payments` | `PaymentsCard`, `BalanceCard` | This month's payments, and the balance |
| `revenue` | `RevenueCard` | KPIs and the failed-payment notice |
| | `RevenueHistory` | Stacked bars by plan with a tooltip, year filter and table view |
| `webhooks` | `WebhooksCard` | Endpoints and recent deliveries |
| `landing` | `Hero`, `Problem`, `Showcase`, `Pricing`, `Steps`, `Closing` | The sections of the website, in order. Each holds its own text |
| | `DashboardPreview` | Picture of the dashboard, made of its real cards |
| `dashboard` | `DashboardHero`, `Highlights` | The headline above the frame, and the serif numbers under the cards |

If a second feature needs a component that belongs to one feature, move it to `shared` instead of importing it across features.

### Change the website

Each section's text is at the top of its file in `src/features/landing/components/`. Before launch, replace the placeholder prices, limits and plan features in `Pricing.tsx`, and add addresses to the links marked "Soon" in `SiteFooter.tsx`. "Get Started" buttons and the email box in the footer open sign-up when it is on, and sign-in otherwise. The address is filled in; it isn't a newsletter.

### Build a form

```tsx
const form = useForm({
  initial: { name: '' },
  validate: ({ name }) => ({ name: name ? undefined : 'Enter a name.' }),
  action: ({ name }) => projectsApi.create({ name }),
  onSuccess: () => navigate(paths.home),
})

return (
  <Page eyebrow="Projects" title="New project" subtitle="You can rename it later.">
    <form {...form.formProps}>
      <Field {...form.field('name')} label="Name" icon={<UserIcon />} autoComplete="off" initialFocus />
      <SubmitRow {...form.submitProps}>Create</SubmitRow>
    </form>
  </Page>
)
```

Errors the server returns for `name` appear under the field with no extra code.

### Styles

Plain CSS. Colours are variables in `src/shared/styles/tokens.css`. Each shared component has its own file beside it, listed in `index.css`. A feature's own styles live in its `styles/` folder. Class names are global, so check that a new one isn't already taken.

## Mock accounts

Codes, sign-up and password reset also need their screens switched on in `src/config/screens.ts`. Don't commit that change; a test checks that they are off.

Any valid email and password signs in, except:

| Input | Result |
| --- | --- |
| Password `wrongpass` | Sign-in fails |
| `otp@x.com` | Sign-in asks for a code |
| `new@x.com` | Sign-in asks to verify the email first |
| `taken@x.com` | Sign-up fails: the email is in use |
| Code `123456` | The only valid code, everywhere |

The mock keeps everything in memory, so a reload signs you out.

## Connect a backend

The backend runs at `http://localhost:8001/v1`. In development the browser calls `/v1/...` on the Vite server, and `vite.config.ts` passes it on to port 8001 with the prefix unchanged. This keeps cookies on one origin.

Set `VITE_USE_MOCK=false` in `.env.development.local` to use it, or `true` to go back to the mock. Restart `npm run dev` if the change doesn't show.

These endpoints exist in the backend:

| Endpoint | Send | Success |
| --- | --- | --- |
| `POST /auth/login` | `email, password` | 200: `accessToken, expiresIn, user`, plus the refresh cookie |
| `POST /auth/refresh` | refresh cookie | 200: same as login, plus a new refresh cookie |
| `POST /auth/logout` | refresh cookie | 204 |
| `GET /auth/me` | access token | 200: `{ user }` |
| `POST /users` | main admin's access token, `name, email, password` | 201: user |

**Sign-up is off because it can't work with the real backend.** Only the main admin can create users, and the public `/register` page has no admin token. Never put one in the frontend: anyone could read it. What to do with the page is an open question in [DECISIONS.md](DECISIONS.md).

Email verification, password reset, login codes, and Google and Apple sign-in have no confirmed endpoints yet. Their paths are placeholders, and their screens are off.

All auth paths are in `src/features/auth/api/endpoints.ts`; no other file contains them.

If your responses differ from those below, adapt them in `src/features/auth/api/http.ts`; the pages only see the `AuthApi` interface in `src/features/auth/api/types.ts`.

| `ENDPOINTS` key | Request body | Success response |
| --- | --- | --- |
| `login` | `email, password` | `{ accessToken, user }`, `{ status: "otp_required", challengeId }` or `{ status: "unverified", challengeId }` |
| `loginOtpVerify` | `challengeId, code` | `{ accessToken, user }` |
| `register` | `name, email, password` | `{ challengeId }` |
| `emailVerify` | `challengeId, code` | empty |
| `passwordForgot` | `email` | `{ challengeId }` |
| `passwordCodeVerify` | `challengeId, code` | `{ resetToken }` |
| `passwordReset` | `resetToken, password` | empty |
| `loginOtpResend`, `emailResend`, `passwordCodeResend` | `challengeId` | `{ challengeId }`, new or unchanged |
| `refresh` | none (cookie) | `{ accessToken }` |
| `me` (GET) | none | `{ user: { id, email, name } }` |
| `logout` | none | empty |

`google` and `apple` work differently: see [below](#google-and-apple-sign-in).

Errors use a 4xx status with `{ error: { code, message, requestId } }`. When `code` is `validation_error`, the message lists fields as `email: text; password: text`, and each part appears under the matching input. For 429, send `Retry-After`; the submit button counts it down.

### Google and Apple sign-in

The buttons open `/v1/auth/oauth/google` or `/v1/auth/oauth/apple` as a normal page load. The backend does the rest:

1. Redirect to the provider's sign-in page.
2. Handle the provider's callback on the backend. Check `state`, exchange the code, and find or create the user. Link to an existing account only if the provider says the email is verified.
3. Set the same refresh cookie as a normal sign-in and redirect to `/dashboard`. The app restores the session from the cookie, so no token belongs in the URL.
4. If anything fails or the user cancels, redirect to `/login?error=social`. The page shows a message.

The client IDs and secrets stay on the backend; the frontend needs none. You create them in the Google Cloud console and in an Apple Developer account, which is a paid membership. Apple sends the user's name only the first time, so save it then. Apple also requires HTTPS on a real domain, so its sign-in can't be tested on `localhost`.

### What the backend must handle

What has to change in the backend before going live is listed in [docs/SECURITY.md](docs/SECURITY.md#what-the-backend-must-do). In general:

- **Refresh token:** set it as an `httpOnly`, `Secure`, `SameSite` cookie, and protect the refresh endpoint against CSRF. The access token is held in memory only.
- **Forgot password:** return the same status, body and timing for unknown emails. The UI hides any difference, but the network response is still visible to the visitor.
- **Codes and passwords:** enforce expiry, attempt limits and password rules on the server. The strength meter is only a guide.
- **Another origin:** if the API is on a different origin in production, allow credentials in CORS for this site's exact origin.

Hosting needs a fallback to `index.html` for unknown paths, so that a reload on `/dashboard` works. It also has to send the [security headers](docs/SECURITY.md#set-up-hosting).

## Things to know before changing the code

- **Calling your own endpoints:** use `authedRequest` from `@/shared/api`. It adds the access token and refreshes it on a 401; parallel requests share one refresh.
- **After signing in or out:** call `signedIn` or `signedOut` from `useAuth`, not `setUser`. They also tell the other open tabs.
- **Data between steps:** email, challenge and reset token live in `src/features/auth/contexts/AuthProvider.tsx`. Clear them on the destination page, never next to `navigate()`. Otherwise the old page renders once without its data and its guard redirects.
- **The left panel:** `AuthLayout` stays mounted across routes. Moving `ScenePanel` into a page would restart the animation on every navigation.
