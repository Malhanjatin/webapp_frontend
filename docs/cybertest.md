# PayOpps frontend: security test report

| | |
| --- | --- |
| **Date** | 27 December 2026 |
| **Tested** | The web app in this repository, before (`26d69e8`) and after the fixes (`6953bea`) |
| **Branch** | `security/frontend-hardening` |
| **Method** | Code review of 20 points, attack attempts on real builds and in Chrome, automated tests |
| **Not tested** | The backend's own security, a live server, and a successful sign-in on the real backend |

## Result

**We found 7 problems and fixed all 7 in the code.** One was high risk: a production build could be published with the fake sign-in turned on. We found no exposed secrets or user data.

Three things are still needed before going live:

1. **The host must send the security headers.** They are written and tested, but no host is chosen yet.
2. **The backend needs the changes [listed below](#what-the-backend-must-change).**
3. **Someone with an account must test sign-in, reload and sign-out on the real backend.**

## Problems found

| # | Problem | Risk | What an attacker or mistake could do | Status |
| --- | --- | --- | --- | --- |
| 1 | A production build accepted the mock API | High | Publish a site where almost any password "signs in". It would show only sample data | Fixed in `7a01341` |
| 2 | A production build accepted an `http://` API address | High | Let others on the same network read passwords and tokens | Fixed in `3c1cd56` |
| 3 | Signing out or changing user didn't reach other open tabs | Medium | Leave the last person's data on screen, or show person A while acting as person B | Fixed in `51ed92b` |
| 4 | Screens without a backend were open to everyone | Medium | Collect real passwords and emails in forms that can't work | Fixed in `7ce2253` |
| 5 | No security headers | Medium | Load the sign-in page in a hidden frame. Injected scripts would meet no second barrier | Fixed in `1bb2a4e`. **The host must still send them** |
| 6 | The password stayed in the field after a failed sign-in | Low | Reveal it at an unlocked screen with "show password" | Fixed in `dc3ec11` |
| 7 | Nothing guaranteed that source maps stay private | Low | Publish our full source by changing one setting. None were published | Fixed in `52e285b` |

While fixing problem 3 we found and closed a related gap: a token request started by one person could have been shared with the next person who signed in.

`.env.production` was also not ignored by Git, so its contents could have been committed by accident. It is ignored now (`e6bd87b`).

## Attacks we tried

"Before" is the app before the fixes. "Not tried" means the protection didn't exist yet, so we tested only the fixed version.

| Attack | Before | After |
| --- | --- | --- |
| Build with the mock turned on | **Worked** | Build stops, in every build mode |
| Put the mock in the build without using its setting | Not tried | Build stops |
| Build with an `http://` API address | **Worked** | Build stops |
| Hide the address type: `//host`, `/\host`, capital letters, no `https` | Not tried | Build stops |
| Build with source maps: normal, inline or hidden | Not tried | Build stops |
| Keep using a second tab after signing out in the first | Not tried | The second tab signs out by itself |
| Press Back after signing out | Not tried | No account data appears |
| Have an old request finish after another person signs in | Not tried | The request is dropped and never repeated as the new person |
| Open the address of an unfinished screen directly | **Worked** | Leads to sign in |
| Send people to another site after sign-in, through the link | Blocked | Blocked |
| Send HTML with a script inside an error message | Blocked: shown as text | Blocked: shown as text |
| Open the dashboard without signing in | Blocked | Blocked |
| Make a failed token refresh repeat forever | Blocked: one attempt | Blocked: one attempt |
| Find the token or password in storage, the address or the console | Nothing found | Nothing found |
| Run an injected script in the page | Not tried | Blocked by the headers |
| Send data from the page to another site | Not tried | Blocked by the headers |
| Show the sign-in page inside another site | Not tried | Blocked by the headers |

## All 20 checks

| # | Check | Before | Now |
| --- | --- | --- | --- |
| 1 | Mock API can't reach production | Fail | Pass |
| 2 | Tokens only in memory | Pass | Pass |
| 3 | One refresh at a time, no loop | Pass | Pass |
| 4 | Sign-out clears everything, in all tabs | Partial | Pass |
| 5 | The frontend doesn't rely on the user's role | Pass | Pass |
| 6 | No raw HTML or `eval` with outside data | Pass | Pass, and lint now blocks it |
| 7 | Links built from data are safe | Pass: there are none | Pass: there are none |
| 8 | Redirects after sign-in stay in the app | Pass | Pass |
| 9 | Emails and codes never in the address | Pass | Pass |
| 10 | Server messages shown as plain text | Pass | Pass |
| 11 | Password fields named correctly and emptied | Partial | Pass |
| 12 | Unfinished screens off by default | Fail | Pass |
| 13 | Sample data is labelled | Pass on the dashboard | Same. The website's pictures of the dashboard have no label |
| 14 | No secrets in frontend settings | Pass | Pass |
| 15 | Production API must use https | Fail | Pass |
| 16 | Security headers | Missing | Ready. The host must send them |
| 17 | No public source maps | Pass, not guaranteed | Pass |
| 18 | Nothing loads from outside | Pass | Pass |
| 19 | No known problems in packages | Pass | Pass for visitors. One in a test tool, see below |
| 20 | No secrets in Git history | None found in 261 file versions | Not repeated |

## Test results

| | Before | After |
| --- | --- | --- |
| Build | Passes, 343 kB of JavaScript | Passes, 334 kB |
| Lint | Didn't exist | Passes |
| Automated tests | Didn't exist | 56 of 56 pass |
| Known package problems that reach visitors | 0 | 0 |
| Known package problems in developer tools | 0 | 2 high, both from one cause |

These results were confirmed on a fresh copy of the repository.

We also ran 238 checks in Chrome with temporary scripts, which are not in the repository. All passed in the final run:

| Area | Checks |
| --- | --- |
| Public website | 94 |
| Sign-in, codes, sign-up and password reset, with the mock | 50 |
| Dashboard | 29 |
| Sessions, errors and time limits, against a stand-in backend | 20 |
| Two tabs, and switched-off screens | 20 |
| The finished build with the security headers | 20 |
| Real backend, without an account | 5 |

On the real backend, a wrong password was refused, a visitor without a session was sent to sign in, and the sign-out request was accepted.

## What the backend must change

We read parts of the backend's code to answer these questions. This was not a full review of it.

| When | Change | Why |
| --- | --- | --- |
| Before hosting behind a proxy or load balancer | Set Express's `trust proxy` to match the hosting | Otherwise all visitors seem to share one IP address, and one attacker can block sign-in for everyone |
| Before production | Refuse an `http://` value for `FRONTEND_URL` | Otherwise a page loaded without encryption may call the API |
| Before production | Keep the website and the API on the same main domain | Otherwise browsers won't send the session cookie |
| Before switching on a screen | Add its endpoints, with rate limits and expiring codes | The frontend's checks can be skipped |
| Before switching on password reset | Answer the same way for unknown emails | Otherwise anyone can find out who has an account |

## Risks that remain

- **Injected scripts:** the headers make them much harder to run, but one that did run could act as the user while the page is open.
- **Google and Apple sign-in** won't tell other tabs about a new user. Fix this before switching them on.
- **Test tool:** `jsdom` uses a version of `parse5` that harmful HTML can make hang. It only reads our own pages during tests. The fix needs Node 22.
- **Other browsers:** the security checks ran in Chrome only.
- **Git history:** we searched for common kinds of secrets. One in an unusual form could be missed.

## Repeat the tests

```sh
npm ci
npm run lint
npm test
npm run build
npm audit --omit=dev
```

To check the real backend, start it, run `npm run dev` with `VITE_USE_MOCK=false` in `.env.development.local`, and then:

1. Sign in with a test account. The dashboard should open.
2. Reload. You should stay signed in.
3. Open the dashboard in a second tab, then sign out in the first. Both tabs should show sign in.

How each protection works, and how to set up the host, is in [SECURITY.md](SECURITY.md).
