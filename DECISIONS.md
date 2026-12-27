# Frontend decisions

Why the frontend is built the way it is, what each choice costs, and when to reconsider it. For how to run and extend the app, see the [README](README.md).

To add an entry, copy the format and take the next number. If a decision changes, don't rewrite it: mark it "Replaced by #N", so the history stays readable.

## Summary

| # | Decision |
| --- | --- |
| 1 | [One folder per feature](#1-one-folder-per-feature) |
| 2 | [One list of URLs, and routes owned by features](#2-one-list-of-urls-and-routes-owned-by-features) |
| 3 | [Each API is an interface with a real and a mock version](#3-each-api-is-an-interface-with-a-real-and-a-mock-version) |
| 4 | [One shared HTTP client](#4-one-shared-http-client) |
| 5 | [Access token in memory, refresh token in a cookie](#5-access-token-in-memory-refresh-token-in-a-cookie) |
| 6 | [Data between steps stays in memory, never in the URL](#6-data-between-steps-stays-in-memory-never-in-the-url) |
| 7 | [Password reset never reveals whether an account exists](#7-password-reset-never-reveals-whether-an-account-exists) |
| 8 | [Few dependencies](#8-few-dependencies) |
| 9 | [The panel is drawn in code](#9-the-panel-is-drawn-in-code) |
| 10 | [Vite 6 and TypeScript 5.9](#10-vite-6-and-typescript-59) |
| 11 | [The dashboard runs on one file of sample data](#11-the-dashboard-runs-on-one-file-of-sample-data) (replaced by #13) |
| 12 | [The backend runs Google and Apple sign-in](#12-the-backend-runs-google-and-apple-sign-in) |
| 13 | [Each subject is its own feature, and a script enforces it](#13-each-subject-is-its-own-feature-and-a-script-enforces-it) |
| 14 | [The public website is part of this app](#14-the-public-website-is-part-of-this-app) |
| 15 | [Screens without a backend are switched off](#15-screens-without-a-backend-are-switched-off) |
| 16 | [Unsafe builds fail](#16-unsafe-builds-fail) |
| 17 | [All tabs share one session](#17-all-tabs-share-one-session) |
| 18 | [Tests run the real app, and lint guards the risky parts](#18-tests-run-the-real-app-and-lint-guards-the-risky-parts) |

Things we haven't decided yet are [at the end](#open-questions).

## 1. One folder per feature

**Decision:** Code is grouped by what it does for the user (`features/auth`, `features/dashboard`), not by file type. `shared` holds what several features use, and `app` joins them together. Features import each other only through their `index.ts`.

**Why:** More services will follow auth. With one big `components` or `pages` folder, every new service would mix its files with the others. This way, a feature can be understood, changed or removed in one place.

**Cost:** You have to decide whether something is shared or belongs to one feature. Start it in the feature, and move it to `shared` when a second one needs it.

**Update:** The import rules are now enforced; see [#13](#13-each-subject-is-its-own-feature-and-a-script-enforces-it).

## 2. One list of URLs, and routes owned by features

**Decision:** Every URL is in `src/config/paths.ts`. Each feature lists its own routes in `routes.tsx`, and `src/app/AppRoutes.tsx` combines them. Signed-in pages sit inside the `RequireAuth` guard.

**Why:** Changing a URL is a one-line edit, and TypeScript catches links to paths that don't exist. Protection is applied in one visible place, so a page can't forget to check.

**Cost:** Adding a page touches `paths.ts` as well as the feature.

**Reconsider when:** The download gets slow. All pages load up front today; loading each feature on demand would fix that.

## 3. Each API is an interface with a real and a mock version

**Decision:** Pages call an interface such as `AuthApi`. `http.ts` talks to the backend and `mock.ts` imitates it in the browser. `VITE_USE_MOCK` picks one. Endpoint paths appear only in the feature's `api/endpoints.ts`.

**Why:** The frontend can be built and demonstrated before the backend exists. When the backend arrives, differences are handled in one file and the pages don't change.

**Cost:** Two versions to keep in step. TypeScript checks that their shapes match, not that they behave alike.

**Note:** Login, refresh, logout and current user match the real backend. The other paths are placeholders until those endpoints exist.

## 4. One shared HTTP client

**Decision:** All requests go through `src/shared/api`: `authedRequest` for signed-in calls, `request` for the rest. Every failure becomes an `ApiError` with a `kind`, such as `network`, `timeout` or `rate_limit`.

**Why:** Timeouts, rate limits and expired tokens are easy to get wrong, so they are solved once. If several requests find the token expired at the same moment, they share one refresh; separate refreshes could invalidate each other and sign the user out.

**Cost:** The client doesn't cache or refetch data.

**Reconsider when:** Several pages show the same server data. A library such as TanStack Query could sit on top of the client.

## 5. Access token in memory, refresh token in a cookie

**Decision:** The short-lived access token is a JavaScript variable, never `localStorage`. The refresh token is an `httpOnly` cookie that JavaScript can't read.

**Why:** If a malicious script ever runs on the page, it can't collect a stored token to use later. The script could still act while the page is open, so this limits the damage; it doesn't prevent the attack.

**Cost:** Every reload needs a request to get a new access token. The backend must set the cookie correctly and protect the refresh endpoint against CSRF.

## 6. Data between steps stays in memory, never in the URL

**Decision:** The email, code request ID and reset token pass between steps in React context. A step opened without its data redirects to the start.

**Why:** URLs end up in browser history, server logs and shared links. A reset token must not.

**Cost:** Reloading partway through a flow starts it again.

**Watch out:** Clear this data on the page you arrive at, never in the same step as `navigate()`. The old page renders once more before it goes away. Without its data, its guard sends the user back to sign-in, even though the code was right.

## 7. Password reset never reveals whether an account exists

**Decision:** The code page always says "If an account exists for…". Even if the backend refuses an unknown email, the UI moves on as usual, and the code then fails like any wrong code.

**Why:** Otherwise anyone could use the form to find out who has an account.

**Cost:** Someone who mistypes their email isn't told. The backend must also respond identically, because its raw response is visible in the browser's network tools.

**Exception:** Sign-up does say when an email is already registered. That was chosen for clarity, and it means sign-up can reveal an account.

## 8. Few dependencies

**Decision:** React, React Router and two fonts (Inter, and Instrument Serif for large headings and numbers) are the only runtime dependencies. There is no UI kit, form library or animation library; styles are plain CSS.

**Why:** This was a requirement from the start. It keeps the download small and leaves the design fully under our control.

**Cost:** We maintain our own form logic (`useForm`) and components, including their accessibility. CSS class names are global and can clash.

**Reconsider when:** The dashboard needs complex controls such as date pickers, data tables or menus. Accessible versions of those take a lot of work to build well.

## 9. The panel is drawn in code

**Decision:** The dunes on the left are a WebGL shader (`dunes.ts`), not an image or video. It is limited to 30 frames a second, pauses when the tab is hidden, stays still for people who prefer reduced motion, and falls back to a CSS gradient.

**Why:** It stays sharp at any size, moves gently and needs no image download. The panel stays mounted across auth pages, so the animation never restarts.

**Cost:** Shader code is hard to edit without experience. For a simpler route, set `panelImage` in `src/config/site.ts` to use a picture instead.

**Before launch:** The scene closely follows Apple's macOS Mojave wallpaper. Confirm we may use it, or replace it.

## 10. Vite 6 and TypeScript 5.9

**Decision:** We are on Vite 6 and TypeScript 5.9, although newer major versions exist.

**Why:** The project was started on Node 21, which newer Vite versions don't support. TypeScript 5.9 was the cautious choice over the recent version 7.

**Cost:** Installing on Node 21 shows a version warning, because Vite 6 officially supports 18, 20 and 22+.

**Reconsider when:** Everyone is on Node 22 or later. Then upgrade both.

## 11. The dashboard runs on one file of sample data

**Replaced by [#13](#13-each-subject-is-its-own-feature-and-a-script-enforces-it).** The numbers are still sample data, but each feature now holds its own.

**Decision:** The dashboard is static. All its numbers come from `src/features/dashboard/data.ts`, and most are calculated from the list of clients. It has no `api/` folder yet, and the page is labelled "Sample data".

**Why:** Auth is the current focus, and it needs a real page to land on. Calculating the numbers from one list keeps them consistent: creating a client updates the revenue, chart and payments together.

**Cost:** Nothing is saved, so a reload resets it. The balance and webhook figures are fixed values.

**Reconsider when:** The backend has client and payment endpoints. Then add `api/` as described in decision 3 and delete the sample data.

## 12. The backend runs Google and Apple sign-in

**Decision:** The buttons send the browser to our backend, which talks to Google or Apple and sends the user back with the usual refresh cookie. We don't load Google's or Apple's own JavaScript.

**Why:** Every way of signing in ends with the same session, so the rest of the app doesn't care which one was used. Secrets stay on the server, no tokens pass through the URL, and no outside scripts run on the login page.

**Cost:** The user leaves the page briefly instead of seeing a popup, and nothing works until the backend part exists. Google's one-tap prompt isn't available this way.

**Reconsider when:** We want one-tap sign-in, or a native mobile app.

## 13. Each subject is its own feature, and a script enforces it

**Decision:** Clients, payments, plans, revenue and webhooks are separate features, each with its own `api/`, components and styles. `dashboard` only arranges their cards. All features use the same folder names. `scripts/check-structure.mjs` checks the import rules and folder names, and runs before every build.

**Why:** The dashboard had grown into one folder holding five subjects, one data file and a stylesheet of over 1,000 lines. Now each subject can get its own pages and backend connection without touching the others. Rules that only exist in a document get forgotten, so a script checks them. It is a short script instead of ESLint because it adds no dependency.

**Cost:** More, smaller files, and a change that spans subjects touches several folders. The script checks structure only, not code quality.

**Reconsider when:** Several people work on the code. Add ESLint then for general mistakes; it can take over the import rules too.

**Update:** ESLint was added in [#18](#18-tests-run-the-real-app-and-lint-guards-the-risky-parts), for general mistakes and security. The script still checks the imports.

## 14. The public website is part of this app

**Decision:** The website at `/` is the `landing` feature. The dashboard moved to `/dashboard`. The same sections also appear below the forms on `/login` and `/register`, but not on the later steps such as codes. The product pictures are the real dashboard cards with sample data, not screenshots.

**Why:** The website, sign-in and dashboard share one design and one set of components. The pictures can't go out of date, and stay sharp at any size.

**Cost:** Visitors download the dashboard's code too, and search engines have to run JavaScript to see the page.

**Reconsider when:** Search traffic or loading speed starts to matter. Then load each feature on demand, or move the website to a tool that produces ready-made HTML.

## 15. Screens without a backend are switched off

**Decision:** Sign-up, email verification, sign-in codes, password reset, Google and Apple are off in `src/config/screens.ts`. Links to them disappear and their addresses lead to sign-in. "Get Started" opens sign-in for now. The code stays.

**Why:** A form that can't work still collects real passwords and emails. One file means a screen can't be half on, with a button but no page.

**Cost:** "Get Started" and "Start for Free" lead visitors without an account to a sign-in form they can't use yet.

**Reconsider when:** The backend has the endpoints of a screen. Then set its switch to `true`.

## 16. Unsafe builds fail

**Decision:** `npm run build` stops if the mock is on, the API address isn't https, or source maps would be published. The security headers are defined in `scripts/securityHeaders.ts`; `npm run preview` sends them, and a host has to be set up to do the same.

**Why:** These mistakes look fine on screen, so nobody would notice them after release. The headers are not in a `<meta>` tag because browsers ignore the rule against framing there.

**Cost:** Adding any outside service means changing the policy first. The headers have to be copied to the host by hand.

**Reconsider when:** A host is chosen. Then generate its header file from `securityHeaders.ts` during the build.

## 17. All tabs share one session

**Decision:** Tabs tell each other about sign-in and sign-out through the browser's `BroadcastChannel`. The message says only what happened; each tab then asks the backend who is signed in. Requests that started in an earlier session are dropped.

**Why:** The refresh cookie is shared by all tabs, but each tab remembers its own user. Without this, a tab could show one person while acting as another.

**Cost:** Signing in in one tab reloads the data of the others. Very old browsers don't have the channel; there, a tab notices at its next request.

## 18. Tests run the real app, and lint guards the risky parts

**Decision:** Vitest and React Testing Library open the whole app against a fake backend and use it like a visitor would. ESLint checks hooks and blocks raw HTML, `eval` and browser storage. `check-structure.mjs` keeps checking the import rules.

**Why:** Session problems appear between the parts: page, request code and cookie. Testing one function at a time would miss them.

**Cost:** The fake backend has to follow the real one. Vitest 4 and jsdom 26 are the newest that run on Node 21; jsdom has a known problem that affects only tests, described in [docs/SECURITY.md](docs/SECURITY.md#risks-that-remain).

**Reconsider when:** Everyone is on Node 22 or later. Then update jsdom, Vitest and ESLint together with Vite.

## Open questions

- **Pricing:** The Free and Pro prices, limits and features on the website are placeholders.
- **Dashboard:** Which figures matter most to customers? The current set is a first proposal.
- **Sign-up:** The backend lets only the main admin create users (`POST /users`), so the public sign-up page can't work with it. The page is off for now ([#15](#15-screens-without-a-backend-are-switched-off)). Either remove it and let the admin add users from the dashboard, or add a public sign-up endpoint.
- **Backend:** Login, refresh, logout and current user are connected. The rest still needs endpoints; see the README.
- **Return to the page you wanted:** Signing in always leads to `/dashboard`, even if you first opened another protected page. This matters once there are more pages.
- **Browser tests:** The tests in the repo run without a real browser. The flows were also checked in Chrome with temporary scripts. Firefox, real phones and screen readers haven't been tested, and Safari only in part.
- **Hosting:** Not chosen. It must serve `index.html` for unknown paths and send the [security headers](docs/SECURITY.md#set-up-hosting).
