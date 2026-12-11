# Changelog

## [Unreleased]

## [0.0.14] - 2026-12-11

### Changed
- Errors read as a sentence and a next step from one table keyed by the service's problem code (`KNOWN_PROBLEMS` in `src/api/errors.ts`), through `@meddleware/web-utils` 0.0.8 (`parseProblem`, `matchProblem`; FU-0279, D178). `ApiError.problem` holds the RFC 9457 problem the service answered with. The service's own words are still shown for the codes it writes for a person (a taken handle, a refused value, which limit and when). An edge's 502 or 504 now says the server could not be reached through the gateway, or took too long, and to try again.
- A test proves every documented code renders its sentence and next step and never the raw code.

## [0.0.13] - 2026-12-10

## [0.0.12] - 2026-12-05

- **Who runs the service, in the footer (workspace docs/legal L-CO-1, L-CO-2).** The app reads `operator` from `GET /api/v1/instance`
  (link-in-bio-service 0.0.17: the site template's `footer.operator`) and passes its disclosure sentence to the shell's footer
  (`AppToolShell` `disclosure`, `@meddleware/ui` 0.1.49); the footer note adds the operator's abuse address beside the report form. Until the
  instance names an operator, and on a deployment that names none, the footer shows no disclosure, never another operator's.
- `@meddleware/ui` ^0.1.49 and `@meddleware/design-tokens` ^0.1.16.

## [0.0.11] - 2026-12-03

- The refreshed lock file is written with npm 11.20 (the repositories' lock-file version): the one written with an older npm lacked optional platform entries and `npm ci` refused it in CI. No other change. (`v0.0.10` stopped at that step; nothing was published under it.)

## [0.0.10] - 2026-12-03 (not published)

- Dependencies refreshed (`npm audit fix`, lock file only): two advisories published on 2026-12-03 in development-only packages (`cross-spawn`, `ws`) failed the audit gate of the release. (`v0.0.9` was tagged first and stopped at that gate; nothing was published under it: its changes are released here.)

## [0.0.9] - 2026-12-03 (not published)

- The console shows the access gate's own "Sign out" link when the operator signed in through the gate (`via` is `access`), with `returnTo` set to the console's page (`/admin/`), so signing back in does not land on the sign-out address and out again.

## [0.0.8] - 2026-11-28

- **The operator console signs in and out through the platform's identity provider (ADR-0016 stage 6).** `GET /api/v1/admin/me` says `via`. When it is `oidc` the console shows a "Sign out" button that posts to `/auth/logout` (with the request header) and follows the provider's logout address in the answer (only an `https` address or a same-site path is followed; a failure says so and goes nowhere). A 401 from a service that signs operators in itself names where a sign-in starts (`signIn`, accepted only as a same-site `/auth/` path); the console then offers a "Sign in" link instead of asking for a reload. Behind Cloudflare Access nothing changes. The HTTP layer accepts `/auth/logout` as its one path outside `/api/`.

## [0.0.7] - 2026-11-27


- Documentation pass (workspace documentation standard): every file has a header and line-level comments, every declaration a doc comment; `CONTRIBUTING.md` is new. The files synced from `@meddleware/frontend-config` now carry that package's commented templates (`npx mw-sync --write`). The npm-publish workflow's "not configured" warning had a garbled word and now reads "npm publishing is not configured". `public/robots.txt` gains comments. The built bundle is unchanged apart from one header comment in `index.html` and the comments in `robots.txt`.
- CI: `HOME=/root` is set on the browser-test command only, not the whole job, so the runner no longer warns that it cannot read
  `/root/.docker/config.json`.
- `overrides.chrome-launcher: ^1.2.3`: Lighthouse CI (`@lhci/cli` 0.16.1, the newest) still asks for chrome-launcher 0.13, which pulls
  the deprecated `rimraf` 3, `glob` 7 and `inflight`; 1.2.3 drops them and Lighthouse CI runs unchanged (checked locally). Remove the
  override when `@lhci/cli` moves to chrome-launcher 1.

## [0.0.6] - 2026-11-19

- Shared packages for the storage rule (D134): nothing is stored before the visitor acts (`@meddleware/ui` remembers the colour
  mode only when asked, `wallet-adapter` keeps a chosen network for the tab only, the docs theme stores no colour mode, expired upload
  records are swept); `e2e/storage.spec.ts` checks it on every build.

## 0.0.5 — 2026-11-19

- The Sui full node is configurable at every level (FU-0144 OQ1): the app applies the instance's `suiRpcUrl`
  (link-in-bio-service 0.0.7 `SUI_RPC_URL`) to the wallet adapter (`@meddleware/wallet-adapter` 0.0.24 `setRpcUrl`), before
  selecting the network; the image builds on static-server 0.1.13, whose `CSP_CONNECT_SRC_EXTRA` adds the same origin to
  `connect-src` at start-up (checked; an invalid value stops the server). The smoke test checks both.

## 0.0.4 — 2026-11-19

- The crypto checkout knows the instance's network (`@meddleware/chain-payments-kit` 0.0.3, `network` prop): a checkout
  for another network says "This checkout is for Sui testnet; this app is on Sui mainnet." and never asks the wallet
  (FU-0144), with a browser test on a mainnet instance in all five browsers.
- CI runs the browser tests one project per job in Playwright's image, with the runner's fonts (D129).

## 0.0.3 — 2026-11-18

- Refunds on request, for link-in-bio-service 0.0.5 (D126): Billing shows what may come back now, as the service works it out
  (a cancellation within 14 days less the days used, months not started, a late payment whole; each less the provider's fee
  share), asks for it (one open request at a time) and withdraws it; past requests show how they ended, with the operator's
  reason when declined.
- The console's refund queue shows each purchase's line (exactly what to send, in its unit, what was taken off, how to send it
  and the provider's identifiers), records a refund per line, declines a request with a reason, and filters by every status;
  requests from before per-purchase lines still show the payment to refund whole.
- The console's Overview shows the change budgets per account (D127) and Web Risk this month, in either mode (D128).
- A 429 shows the service's own words (which budget, and when it resets); the edge's rate limit gets a plain sentence.
- Amounts are shown exactly in their own unit (`amount`): ISO currencies as money, coins with their symbol.

## 0.0.2 — 2026-11-18

- First-pass audit (`docs/audit/link-in-bio-ui-audit.md`).
- Every request has a 30-second deadline; a stalled one ends as "The server could not be reached".
- A provider's payment page and an Open Payments approval page must be https (`httpsHref`); a refused approval address is explained.
- The console tells a sign-in (401/403) from an outage: a 503 says the console is not available, with the service's words and a
  reload; an error page from the edge is an error, not a sign-in.
- The crypto checkout no longer shows the kit's failure code (`rejected`, `unapplied`) as a bare word.
- The uploaded picture's URL passes `safePath`/`safeHref` before it is shown.
- The image build runs the production-bundle scan (`check:dist`), as CI does.
- The accessibility sweep covers 26 states (was 9), and a browser test records every request the local editor makes.
- **Open Payments checkout:** the person enters their wallet address (`https://` or a `$` payment pointer), approves the
  payment in their wallet, and finishes on the way back (`/billing?…&openPayments=finish`). The service checks the
  wallet's hash.
- **Refunds:** a payment that arrived after its checkout closed (credited as months) has an "Ask for a refund" button
  until its refund window ends. The console has a Refunds queue showing what to send and to which address, and records
  the refund transaction.
- The console overview shows the bank feeds and their last read.
- `@meddleware/chain-payments-kit` 0.0.2: a signed payment survives a reload.
- The wallet-address field is labelled (it had no accessible name; caught by the new browser test).

## 0.0.1 — 2026-11-17

- `@meddleware/chain-payments-client` and `@meddleware/chain-payments-kit` come from npm (`^0.0.1`), no longer from sibling folders.
- The crypto checkout gets the wallet adapter's Sui client, so it shows the platform fee read from the chain before
  the wallet opens.
- The app: sign-up (handle, 18+, the current terms, optional country, an invite code when sign-up is by invitation; a passkey or a Sui
  wallet; the ten recovery codes shown once with an "I saved these codes" confirmation), sign-in (passkey with or without a handle, Sui
  wallet, recovery code), and the footer note (18+, acceptable use, terms, privacy, report).
- The page editor: identity, picture upload, links and groups (add, remove, move by keyboard with up and down buttons, the rel=me
  checkbox), the look, contact; the service's issues next to their fields and in a linked summary; a preview in a frame with
  `sandbox=""`; publish and take offline; each link's screening; published versions with restore.
- Billing: the paid period, the offered methods and months, checkout, and past payments. Checkouts: Chain Payments (its `ChainCheckout`
  widget with the wallet), a provider's page (a plain link; the return to `/billing?checkout=<id>` is followed), a bank transfer (each
  detail with a copy button, the reference first, the EPC payload as text), anything else said plainly; the checkout is followed until
  the service confirms it.
- The account: passkeys, wallets, recovery codes, country, invite codes to pass on, decisions and appeals, custom domains with their TXT
  record, export and delete.
- The report form (`/report`), the operator console (`/admin/`) and the local editor (`/edit`, and `/` on a loopback host served by
  `link-in-bio serve --mode local`), which talks to its loopback origin only.
- `LinkInBioView` exported for embedding.
- `@meddleware/chain-payments-kit` and `@meddleware/chain-payments-client` are linked from sibling directories (`file:`); they become
  `^0.0.1` once they are published.
