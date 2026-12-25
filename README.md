# PayOpps frontend

The web app for PayOpps, a subscription management platform: plans, recurring payments and webhooks. So far it covers accounts: signing up, signing in, verifying an email address and resetting a password. After signing in, people reach a dashboard that shows sample data until the backend is ready.

| Part | Status |
| --- | --- |
| Sign-in, with an optional emailed code | Done |
| Sign-up and email verification | Done |
| Password reset | Done |
| Dashboard: KPIs, revenue chart, payments, clients, webhooks | Design done, with sample data. Creating a client works until you reload |
| Separate pages for clients, payments, webhooks, plans and subscriptions | Not started |
| Backend | Not in this repo. A built-in mock stands in for it |

Built with React, TypeScript and Vite. The reasons behind the main choices are in [DECISIONS.md](DECISIONS.md).

## Run it

```sh
npm install
cp .env.example .env.development.local   # turns the mock on for development
npm run dev
```

`npm run build` type-checks and writes `dist/`. Vite 6 supports Node 18, 20 and 22+.

| Variable | Purpose |
| --- | --- |
| `VITE_USE_MOCK` | `true` uses the mock. Anything else uses the real backend. |
| `VITE_API_BASE_URL` | Prefix for every request. Default `/api`. |

Keep the mock setting in `.env.development.local`, as above. `npm run build` ignores that file, so production builds use the real backend.

Brand name, headline, tagline and an optional image to replace the animated dunes are in `src/config.ts`.

## Structure

```
src/
  app/                 App and AppRoutes join the features together.
                       AppLayout is the sidebar and top bar for signed-in pages
  features/
    auth/              Sign-in, sign-up, verification, password reset
      api/             types.ts (interface), http.ts (real), mock.ts, index.ts (picks one)
      components/      Used only by auth, including the RequireAuth guard
      lib/  pages/  state/
      routes.tsx       The feature's routes
      index.ts         The only file other code imports from
    dashboard/         Signed-in home page
      data.ts          Sample data. Every number on the page comes from here
      components/  pages/
  shared/
    api/               HTTP client, session handling, errors, mock switch
    components/  lib/  styles/
    paths.ts           Every URL in the app
  config.ts            Brand name and panel text
```

`@/` means `src/`. Three rules keep features separate as the app grows:

1. `shared` never imports from `features` or `app`.
2. Features never import from `app`.
3. Features import each other only through `index.ts`: `@/features/auth`, not `@/features/auth/state/...`.

### Add a feature

For example, billing:

1. Add its URL to `src/shared/paths.ts`: `billing: '/billing'`.
2. Create `src/features/billing/` with `pages/` and, if it calls a backend, `api/`:

   ```ts
   // api/types.ts
   export interface BillingApi {
     listInvoices(): Promise<Invoice[]>
   }

   // api/http.ts: this feature's endpoint paths live here
   import { authedRequest } from '@/shared/api'

   const ENDPOINTS = { invoices: '/billing/invoices' } as const

   export const httpApi: BillingApi = {
     listInvoices: () => authedRequest(ENDPOINTS.invoices, { method: 'GET' }),
   }

   // api/index.ts: write mock.ts the same way, against BillingApi
   export const billingApi: BillingApi = USE_MOCK ? mockApi : httpApi
   ```

3. Export its routes from `routes.tsx`, and re-export them from `index.ts`:

   ```tsx
   export const billingRoutes = <Route path={paths.billing} element={<BillingPage />} />
   ```

4. Add them in `src/app/AppRoutes.tsx`, inside `RequireAuth` if they need a signed-in user:

   ```tsx
   <Route element={<RequireAuth />}>
     <Route element={<AppLayout />}>
       {dashboardRoutes}
       {billingRoutes}
     </Route>
   </Route>
   ```

`AppLayout` provides the sidebar and top bar; add the new page to its `NAV` list. Text typed in the top bar reaches pages through `SearchContext`. Pages inside `RequireAuth` get the user from `useUser()`. Tokens, refresh, timeouts and errors are already handled by `authedRequest`.

## Pages

| URL | Page | Opens only if |
| --- | --- | --- |
| `/login` | Sign in | |
| `/login/otp` | Enter the sign-in code | Sign-in asked for a code |
| `/register` | Create an account. `/signup` redirects here | |
| `/verify-email` | Enter the code sent by email | Coming from sign-up, or from signing in unverified |
| `/verify-email/done` | Confirmation | The email was just verified |
| `/forgot-password` | Ask for a reset code | |
| `/forgot-password/code` | Enter the reset code | A code was just requested |
| `/reset-password` | Choose a new password | The reset code was accepted |
| `/reset-password/done` | Confirmation | The password was just changed |
| `/` | Dashboard | Signed in |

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

**Auth only** (`src/features/auth/components/`):

| Name | What it does |
| --- | --- |
| `AuthLayout` | The two columns: animated panel and form |
| `ScenePanel`, `dunes.ts` | The left panel, and the WebGL scene drawn in it |
| `RequireAuth` | Route guard. Restores the session after a reload, or redirects to sign-in |
| `OtpInput` | Six-digit code boxes with paste, arrow keys, SMS autofill and auto-submit |
| `ResendCode` | Resend button with a 30-second wait |
| `StrengthMeter` | Password strength bars |

**Dashboard only** (`src/features/dashboard/components/`):

| Name | What it does |
| --- | --- |
| `Card` | Panel with an icon, title and optional controls |
| `RevenueCard`, `BalanceCard` | KPIs, the failed-payment notice and the balance |
| `RevenueHistory` | Stacked bars by plan with a tooltip, year filter and table view |
| `PaymentsCard`, `ClientsCard`, `WebhooksCard` | The lists |
| `CreateClientDialog` | Form that adds a client to the page |
| `CountUp` | Number that rolls to its new value |

If a second feature needs a component that belongs to one feature, move it to `shared` instead of importing it across features.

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

Plain CSS. Colours are variables at the top of `src/shared/styles/base.css`; shared components are styled in `components.css` beside it. A feature's own styles live in its folder, like `src/features/auth/auth.css`. Class names are global, so check that a new one isn't already taken.

## Mock accounts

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

1. Set `VITE_USE_MOCK=false`.
2. Replace the placeholder paths in `ENDPOINTS` at the top of `src/features/auth/api/http.ts`. No other file contains auth endpoint paths.
3. Run the backend on `http://localhost:3000`. Vite proxies `/api` there in development, **keeping the `/api` prefix**. Change this in `vite.config.ts`.

If your responses differ from those below, adapt them in `http.ts`; the pages only see the `AuthApi` interface in `src/features/auth/api/types.ts`.

| `ENDPOINTS` key | Request body | Success response |
| --- | --- | --- |
| `login` | `email, password` | `{ status: "authenticated", accessToken, user }`, `{ status: "otp_required", challengeId }` or `{ status: "unverified", challengeId }` |
| `loginOtpVerify` | `challengeId, code` | `{ accessToken, user }` |
| `register` | `name, email, password` | `{ challengeId }` |
| `emailVerify` | `challengeId, code` | empty |
| `passwordForgot` | `email` | `{ challengeId }` |
| `passwordCodeVerify` | `challengeId, code` | `{ resetToken }` |
| `passwordReset` | `resetToken, password` | empty |
| `loginOtpResend`, `emailResend`, `passwordCodeResend` | `challengeId` | `{ challengeId }`, new or unchanged |
| `refresh` | none (cookie) | `{ accessToken }` |
| `me` (GET) | none | `{ id, email, name }` |
| `logout` | none | empty |

Errors use a 4xx status with `{ message?, errors?: { fieldName: "text" } }`. Field names match the request body, and those messages appear under the matching input. For 429, send `Retry-After`; the submit button counts it down.

### What the backend must handle

- **Refresh token:** set it as an `httpOnly`, `Secure`, `SameSite` cookie, and protect the refresh endpoint against CSRF. The access token is held in memory only.
- **Forgot password:** return the same status, body and timing for unknown emails. The UI hides any difference, but the network response is still visible to the visitor.
- **Codes and passwords:** enforce expiry, attempt limits and password rules on the server. The strength meter is only a guide.
- **Another origin:** if the API is on a different origin in production, allow credentials in CORS for this site's exact origin.

Hosting needs a fallback to `index.html` for unknown paths, so that a reload on `/register` works.

## Things to know before changing the code

- **Calling your own endpoints:** use `authedRequest` from `@/shared/api`. It adds the access token and refreshes it on a 401; parallel requests share one refresh.
- **Data between steps:** email, challenge and reset token live in `src/features/auth/state/AuthProvider.tsx`. Clear them on the destination page, never next to `navigate()`. Otherwise the old page renders once without its data and its guard redirects.
- **The left panel:** `AuthLayout` stays mounted across routes. Moving `ScenePanel` into a page would restart the animation on every navigation.
