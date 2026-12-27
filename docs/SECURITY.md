# Frontend security

What protects the PayOpps frontend, which attack each part stops, where the code is and what tests it. Read this before changing sign-in, the build or hosting.

**The main rule: the browser belongs to the visitor.** Anyone can read and change this code while it runs. The frontend protects honest users from other people; only the backend can decide who may do what.

## Protections

Test files are in `src/test/`. "Lint" means `npm run lint` fails.

### Session

| Protection | Attack it stops | Code | Test |
| --- | --- | --- | --- |
| The access token is only in memory. The refresh token is an `httpOnly` cookie | An injected script collecting a stored token to use later | `src/shared/api/session.ts` | `session.test.tsx`, lint (blocks browser storage) |
| Requests that expire together share one refresh, and each request retries once | An endless loop, or a refresh token used twice, which ends the session | `src/shared/api/session.ts` | `session.test.tsx` |
| Signing out or in reaches every open tab. Messages say only what happened | A forgotten tab showing the last person's data, or showing one person while acting as another | `src/features/auth/utils/otherTabs.ts`, `contexts/AuthProvider.tsx` | `tabs.test.tsx` |
| Requests and answers from an earlier session are dropped | A late answer for one person being shown to the next, or an old request being sent as them | `src/shared/api/session.ts` | `tabs.test.tsx` |
| Signed-in pages need a user, and are removed when the user is gone | Seeing leftover data after sign-out | `src/features/auth/components/RequireAuth.tsx` | `session.test.tsx` |
| The role is not used in the frontend. The backend checks it | Changing the role in the browser to gain access | `src/features/auth/api/http.ts` | Backend's responsibility |

### Pages and forms

| Protection | Attack it stops | Code | Test |
| --- | --- | --- | --- |
| Text from the server is shown as plain text. No raw HTML or `eval` | Script injection (XSS) | Every component, `eslint.config.js` | `session.test.tsx`, lint |
| Sign-in always leads to `/dashboard`. The address is never used as a destination | A link to our real sign-in page that ends on a fake site | `src/features/auth/pages/LoginPage.tsx` | `session.test.tsx` |
| Emails, codes and reset tokens pass between pages in memory | Private data in browser history, server logs and shared links | `src/features/auth/contexts/AuthProvider.tsx`, `hooks/useSignUp.ts` | `screens.test.tsx` |
| Passwords are emptied after a failed attempt | Someone at an unlocked screen revealing a typed password | `src/shared/hooks/useForm.ts` (`secrets`) | `session.test.tsx` |
| Password fields name their purpose to password managers | Weak or reused passwords | The pages in `src/features/auth/pages/` | `session.test.tsx` (sign-in) |
| Screens without a backend are off | Collecting real passwords and emails that lead nowhere | `src/config/screens.ts` | `screens.test.tsx` |
| Password reset (off for now) answers the same for unknown emails | Finding out who has an account | `src/features/auth/api/http.ts` | None in the repo yet |

### Build and hosting

| Protection | Attack it stops | Code | Test |
| --- | --- | --- | --- |
| The build fails if the mock is on or its code is in the result | A public site that accepts almost any password | `scripts/secureBuild.ts`, `src/config/env.ts` | `build.test.ts` |
| The build fails if the API address isn't `https://` or a path such as `/v1` | Reading passwords and tokens on a shared network | `scripts/secureBuild.ts` | `build.test.ts` |
| The build fails if it would publish source maps | Studying our full source for weak spots | `scripts/secureBuild.ts` | `build.test.ts` |
| Security headers | Injected scripts, data sent to other sites, and our pages in a hidden frame | `scripts/securityHeaders.ts` | `headers.test.ts` |

## Set up hosting

No host is chosen yet, so **nothing sends these headers in production until someone sets them up.** Send them with every response:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self' data:; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
Referrer-Policy: strict-origin-when-cross-origin
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
```

1. If the API is on another address, add it after `connect-src 'self'`, for example `connect-src 'self' https://api.example.com`.
2. Serve only over https, and redirect http to it. Once https works everywhere, also send `Strict-Transport-Security: max-age=31536000`.
3. Serve `index.html` for unknown paths.
4. Check the result with `curl -I https://your-site`.

To try the headers on your computer, run `npm run build && npm run preview`. The development server doesn't send them.

A new outside service, such as analytics or a payment form, will be blocked until its address is added in `scripts/securityHeaders.ts`, here, and at the host. That is intended: it makes adding one a decision.

## What loads from outside

Nothing. There are no outside scripts, styles, fonts or images; fonts are part of the build. The packages that reach visitors are `react`, `react-dom`, `react-router-dom`, `@fontsource-variable/inter` and `@fontsource/instrument-serif`, plus what they depend on.

## Risks that remain

- **An injected script could still act while the page is open.** It couldn't take a token from storage, but it could send requests as the user. The Content-Security-Policy makes this much harder.
- **Google and Apple sign-in won't tell other tabs.** It returns through a page load, not through the code that sends the message. Fix this before switching them on in `src/config/screens.ts`.
- **A session that expires in one tab** is noticed by other tabs only at their next request.
- **The website's dashboard pictures** show made-up numbers without a "Sample data" label. The dashboard itself has one.
- **One known problem in a test tool.** `npm audit` reports `parse5`, used by `jsdom`: harmful HTML can make it hang. It only reads our own pages in tests and never reaches visitors. The fix needs Node 22. `npm audit --omit=dev` reports nothing.
- **Secrets in Git history** were searched for with common patterns, and none were found. A secret in an unusual form could be missed.

## What the backend must do

| When | Change | Why |
| --- | --- | --- |
| Before hosting behind a proxy or load balancer | Set Express's `trust proxy` to match the hosting | Otherwise every visitor seems to have the same IP address, and one attacker can use up the sign-in limit for everyone |
| Before production | Refuse an `http://` value for `FRONTEND_URL` in production | Otherwise a page loaded without encryption may call the API |
| Before production | Keep the website and the API on the same main domain, such as `app.example.com` and `api.example.com` | The refresh cookie is `SameSite=Strict`, so browsers don't send it between unrelated domains |
| Before switching on a screen | Add its endpoints with rate limits, attempt limits and expiry for codes, and the password rules | The frontend's checks can be skipped |
| Before switching on password reset | Give the same status, text and timing for unknown emails | The raw response is visible to the visitor |

## Before each release

```sh
npm run lint && npm test && npm run build
npm audit --omit=dev
```

Never use `npm audit fix --force`: it can install versions that break the app.
