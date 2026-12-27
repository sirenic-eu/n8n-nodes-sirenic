# Changelog

## 0.20.1 (2026-12-27)

### Verify European Supplier states the Polish rule correctly

The README and the description of the operation said that paying more than 15,000 PLN into an
account missing from the Polish White List costs the buyer the VAT deduction. That was wrong.
The buyer loses the income tax deduction of that expense (corporate income tax act, article
15d; personal income tax act, article 22p) and becomes jointly liable for the VAT the
supplier owes on the transaction. The check itself, its reasons and its price are the same.

### Get Insolvency Record covers Poland

The API has sold the Polish insolvency record (National Court Register, KRS) at $0.02, but the
country was missing from the list of the node. Choose Poland and give the ten-digit KRS
number, leading zeros included.

## 0.20.0 (2026-12-23)

### API-key rail: the ceiling now covers deeds and watches on a person

Sirenic reserves two calls to accounts: the download of a filed deed, and a watch on a
person (`dirigeant:Name`). Without a key it answered them with a 401 and no price, so the
node sent the key first and checked Max Spend Per Execution after the call: an execution
could end above its ceiling by the price of that call, one deed (0.10 credit) or a whole
watch ($0.05 to $0.50 per target).

The API now states the price in that 401. The node reads it there, before the key is sent,
and refuses the call that would cross the ceiling, as it does for every other call. No
exception is left. If the price is missing or cannot be read, the call is refused and
nothing is charged.

**What can change for a workflow:** under a ceiling, the deed that used to go over it is now
refused. Raise Max Spend Per Execution if you want it.

### Dry Run states the price of a deed

On the API-key rail, Dry Run of Download Document on a deed failed with a 401. It now returns
`would_pay_usd`, like any other call, and says that the call is reserved to accounts.
`_sirenic.status` is 401 there, the status the API answered. `price_unavailable_reason` has
two more values: `no_price_in_account_refusal` and `unreadable_price_in_account_refusal`.

## 0.19.1 (2026-12-22)

### The prices shown are the ones the API serves

Sirenic changed part of its price list on 23 November 2026, three days after 0.19.0. Six
operations still showed the old price: Get Company Profile $0.01 (was $0.005), Get Company
File from $0.01 (was $0.005), Get Financials $0.03 (was $0.01), Get KYB File $0.90 (was
$0.15), Get KYB Batch $0.63 per company (was $0.105) and Get PDF Report $2.00 (was $0.50).
What was paid never came from these texts: the node signs or accepts the quote of the API,
under the ceilings of the credential.

Get PDF Report and Get KYB Batch now quote above the default Max Amount Per Call ($1.00) of
the wallet rail, which is unchanged: their descriptions and the README say to raise it.

The free tier is described as the API applies it: 150 calls a month, up to EUR 2 of value,
on most routes. It said "on routes at $0.05 or less".

`npm run grille` now also compares the price written in each operation with the served one.

### Get Insolvency Record no longer offers Czechia

The API closed that route: it answers 410. The node offered it still. A workflow saved with
Czechia is refused before any call, with the seven countries covered.

### The documentation links open pages a person can read, and say they come from n8n

The n8n.io integration pages show the links of the node's codex: "Sirenic API docs"
pointed to the home page and "Sirenic authentication docs" to `llms.txt`, a text file
written for agents. They now open the API reference (`/en/api`, one page per route with
its price and a sample) and the connectors page (`/en/connectors`, the API key and OAuth
explained), on the Sirenic node and on the Sirenic Trigger. The README links to the
same kind of pages: the API reference, the use cases, the about page, the workflows page
(in English, where it pointed to the French one) and the account page.

Every link to a Sirenic page carries `utm_source=n8n` and a campaign: `integration` and
`integration-trigger` for the codex, `readme-noeud` for the README. Sirenic counts
sign-ups per channel and per week, without cookies and without storing anything about
the visitor; links to files (`llms.txt`) are left as they are, since no page follows
them.

## 0.19.0 (2026-11-20)

### Get European Company offers the seventeen registers the API serves

The Country list of Get European Company offered twelve countries. The API serves
seventeen national registers under `/v1/eu/entreprise/{pays}/{id}`, as its OpenAPI
states them on 20 Nov 2026: local copies of the Belgian, Croatian, Cypriot, Estonian,
Irish, Lithuanian, Latvian, Norwegian, Romanian and Swedish registers, the Swiss, Czech,
Finnish, Polish and Slovak registers queried live, and the Danish and British registers
live too. Croatia, Cyprus, Ireland, Lithuania and Romania are added, and the Company
Identifier help gives their formats: the OIB (eleven digits), HE or AE and up to seven
digits, the CRO number (up to seven digits), the company code (nine digits) and the CUI
(up to ten digits). Nothing changes for the twelve countries already offered.

List Annual Filings now calls Croatia, Lithuania, Poland and Romania, which the API
serves on their own accounts routes: Croatia and Poland list the filings recorded at the
register, without figures ($0.01); Lithuania and Romania return the figures ($0.02).
Up to 0.18.0 the node refused Poland before the call, as "not served". Cyprus, Czechia,
Ireland and Switzerland have no accounts route and are still refused before any call.

The README Coverage table lists the seventeen registers with their national IDs, says
which ten are local copies and which seven are live, and no longer calls Denmark "coming
soon": the API serves it, live, through the generic route.

`tests/query-contract.test.ts` pins the seventeen countries and the accounts countries;
both new cases fail on 0.18.0.

### Publishing: the token is out of reach of the install scripts

Nothing changes for users; this is how the package reaches npm. The publish workflow
now has two jobs. `build` is the new `ci.yml` (also run on every push to main and every
pull request): `npm ci` instead of `npm install`, typecheck, lint, tests, build, then
`npm pack`, with no `id-token`, so the installation scripts of the lock file never run
where the publication token can be minted. `publish` runs no code of any dependency: it
refuses anything but the tag `v<version of package.json>` on a commit of main (a manual
run from any branch published that branch's version before), installs npm 11.21.2
exactly instead of `npm@latest`, and publishes the tarball `build` checked. Every action
is pinned by commit. The five-minute provenance check is unchanged.

### Templates

`templates/` keeps the two workflows whose route no workflow of the gallery at
<https://api.sirenic.eu/workflows> calls: T07 (weekly default-risk scoring) and T08
(e-invoicing readiness audit). Their Google Sheets write now carries the full column
schema and RAW cells (n8n 2.40 fails the write of the JSON as imported with an empty
schema, and USER_ENTERED drops the leading zeros of a SIREN), and their section notes
frame their nodes. T01, T02, T03 and T10 are removed: the gallery serves the same
workflows on the same routes as W4, W2, W6 and W12. `verifier-templates.mjs` gains the
two checks (column schema and RAW cells, notes that frame), which fail on T07 and T08 as
they stood. The templates are not part of the npm package.

## 0.18.0 (2026-10-30)

### The payment window of a quote is checked before signing

On the wallet rail, the node read the window of the quote's USDC option
(`maxTimeoutSeconds`) without checking it, and used it twice: the signed authorization
stayed valid until the current time plus that window (`validBefore`), and the node waited
for the paid answer at least that window plus 30 s. A text value such as "60" was
appended to the current time instead of added to it: signed on 30 Oct 2026, the
authorization stayed valid until the year 7652, for the amount and the address already
checked. A huge number stretched the wait for the paid answer, up to 24.8 days; above
that, Node.js cut the wait to 1 ms and abandoned the paid call as it started, and above
49.7 days the call failed with a RangeError after signing. A missing window was signed as
120 s, a window the API had not stated. Affected: every version of the wallet rail up to
0.17.0. The node's own signer has read the window this way since 0.3.0, and 0.1.0 to
0.2.0 signed through @x402/evm 2.18.0, which adds the field to the current time the same
way; the wait has read it since 0.4.2. The API-key rail was not affected: it signs
nothing.

The node now signs only a window that is a whole number of seconds from 1 to 600, so the
wait for a paid answer is 10 min 30 s at most. Anything else is refused before signing,
with a message that quotes the value received, cut at 40 characters as for an unreadable
amount: text such as "60", a fraction, 0, a negative number, more than 600, true, null,
an object, a list, and a missing window, which x402 v2 requires and the API always sends.
Nothing is signed and nothing is paid. Dry Run on the wallet rail refuses the same
quotes, as it already refused an unreadable amount: one function reads the window
(`paymentWindowSeconds`) for the check of the quote, the re-selection of the option to
sign, the signature and the wait. On 30 Oct 2026 the API quoted 45 to 300 s depending on
the route, 120 s by default.

`tests/x402.test.ts` plays each refused value on the check of the quote, on the payment
and on Dry Run, and 1, 120 and 600 s on all three, with `validBefore` equal to the
current time plus the window and the wait equal to the window plus 30 s. Of its 46 new
cases, the 37 refusals fail on 0.17.0 and the 9 accepted windows pass on both. The quote
of the checks already in that file now carries the 120 s window the API sends, and the
parity test against @x402/evm passes that window to the signer and expects the same
`validBefore` as before.

### Texts

- The wallet credential: the description of Max Amount Per Call, which says to raise it
  before activating a large watch, now names Max Amount Per Execution (default $5.00)
  too, which refuses the same watch.

No operation, parameter value or price changed.

## 0.17.0 (2026-10-04)

### The API-key ceiling refuses the call that would cross it, before the key is sent

Since 0.13.0, on the API-key rail, Max Spend Per Execution added up what the API reported
it charged and refused the next call: the call that crossed the ceiling was sent and
charged. Under the default ceiling of 5, a call charged 10.5 went through; under a ceiling
of 1, calls of 0.4 ended at 1.2. In the Sirenic Trigger that rule never refused anything:
each paid call started from a new caller at zero and was the only paid call of its
execution, so a watch of 100 targets for a year (50 credits) went through a ceiling of 5.
Affected: 0.13.0 to 0.16.0. The wallet rail was not affected: it refuses a quote above its
caps before signing.

With a ceiling above 0, the node now asks the API for the quote of each paid call without
the key, the free request Dry Run makes, read by the same code (`quotedPriceUsd`), and
refuses the call when the credits already charged in the execution plus that quote would
exceed the ceiling. A total of exactly the ceiling passes, as on the wallet rail. A
refused call is never sent with the key, so nothing is charged, and the error states the
quote, the total it would reach and the ceiling, in credits. A quote that cannot be read
is refused too, with the reason Dry Run gives in `price_unavailable_reason`: a ceiling
cannot bound what it cannot price.

Deed downloads are the one exception. The API serves filed deeds to accounts only, and
answers a request without the key with 401 `compte_requis`, before any quote. Deed
downloads require an account: their price cannot be read without the key, so the ceiling
is checked after the call; the overshoot is bounded by one deed price. When the quote
request gets that answer, and only that status with that code, the call goes out with the
key and its debit counts as it did up to 0.16.0: a deed is refused once the credits
charged reach the ceiling, so an execution ends at most one deed (0.10 credit) above it,
and the refusal that follows says so. The API joining its quote to that 401 will remove
the exception.

Amounts are counted in whole thousandths of a credit, the unit the API debits in. The
quote is rounded up as the API rounds its debit, and a total of exactly the ceiling
compares as equal whatever its decimals (0.1 + 0.2 + 0.7 is 1). An `x-credits-charged`
header that is negative, not a number or infinite still counts 0, now under test.

The Sirenic Trigger builds one caller per execution (an activation, a poll that renews)
and pays through it, so a watch or a renewal quoted above the ceiling is refused before
anything is sent. With the default ceiling of 5, a watch of 100 targets for 90 days (13.5
credits) or for a year (50 credits) now needs the ceiling raised first, as the wallet rail
already needs Max Amount Per Call and Max Amount Per Execution raised. The texts of the
trigger say which settings to raise on each rail.

What it costs: one more request per paid call, unbilled. Measured on 4 Oct 2026 from a
server in France on three routes, it took a median of 19.5 to 22.7 ms on a reused
connection. A ceiling of 0 asks for no quote, and a free route costs no extra request.
Any answer to the quote request that is not a quote is the result, as on the wallet rail:
a free route returns its data, and an error (a rate limit, a server error) fails the call
like any call, with nothing charged. The quote request carries no key, so the API counts
it against its per-IP rate limit (120 a minute), not the per-key one: on a shared IP, a
429 on the quote fails the call. The quote counts even when the monthly free quota would
cover the call, so such a call can be refused at the edge of the ceiling.

`tests/plafond-cle.test.ts` plays the ceiling against a simulated API that quotes without
the key and serves with it: the caller alone, the whole node (with and without Continue
On Fail) and the trigger (activation and renewal), plus the edges (a total of exactly the
ceiling, rounding, malformed debits, unreadable quotes, a ceiling of 0, a free route, an
error on the quote request, deeds answered 401 without the key, any other 401 kept as it
is). 27 of its 38 cases fail on 0.16.0; the other 11 pin what 0.16.0 already did right (a
ceiling of 0, malformed debits, a total of exactly the ceiling, one caller per
execution). The tests whose stub answered a paid route with 200 without a key, which the
API never does, now get a quote without the key.

### A USDC option without a payment address is refused, not a TypeError

On the wallet rail, a quote whose USDC option on Base had no `payTo`, or a `payTo` that
was not text, made the node throw a TypeError (`Cannot read properties of undefined
(reading 'toLowerCase')` when it was missing). Nothing was signed, but the error said
nothing a user could act on. Such an option now gets the refusal any other address gets
("Payment address mismatch"), before anything is signed. Affected: every version since
0.3.1.

### Texts

- README: the ceiling of the API-key rail is described as it now works, in the table of
  the two rails and under the spending caps (the rate limit the quote request counts
  against, the deed exception), followed by one sentence for both rails. "Every item the
  node returns" now reads "every item of the Sirenic node that carries them": an error
  item kept by Continue On Fail carries no `_sirenic`. The trigger section says which
  ceilings to raise on each rail: Max Amount Per Call and Max Amount Per Execution on the
  wallet rail, Max Spend Per Execution on the API-key rail.
- The API-key credential describes the check against the quote.

No operation, parameter value or price changed.

## 0.16.0 (2026-10-03)

### Dry Run states the price on the API-key rail

Since 0.13.0 the API key is the default rail, and on that rail Dry Run returned
`quote: "see PAYMENT-REQUIRED header"` instead of a price. n8n shows the body of a
response, never its headers, so the option's promise ("Returns what the call would
cost") was false on the default rail. Affected: 0.13.0 to 0.15.0. The wallet rail was
not affected.

Dry Run now reads the quote the API returns for the exact call and reports its price in
`would_pay_usd` on both rails: the amount of the quote's USDC option on Base. The API-key
rail debits the same number in credits (1 credit = 1 euro), or nothing when the monthly
free quota covers the call, and the dry run still does not send the key. On the API-key
rail, when the quote cannot be read, `would_pay_usd` is `null` and
`price_unavailable_reason` says why, from a closed list (`no_quote_header`,
`unreadable_quote`, `unsupported_x402_version`, `no_usdc_on_base_option`); on the wallet
rail, a dry run fails with the refusal a payment would get (unreadable quote, quote above
a cap). The node never falls back on a price written anywhere else, such as the prose of
the 402 body. The `quote` field of the old output is gone.

A dry run on the API-key rail that gets an answer other than a quote now behaves as on the
wallet rail: a free route returns its data, and an error (a rate limit, a server error)
fails the node like any call, instead of coming back as a normal item with no price.

Both rails now read a quote through one function (`readQuote`), pick its USDC option
through one predicate (`isUsdcOnBase`) and read its amount through one parser
(`atomicAmount`), so the price of a dry run and the payment of a call cannot disagree. On
the wallet rail this changes three things, all at the edges of what a quote may contain:

- An amount that is not a whole number of atomic units is refused before anything is
  signed. `BigInt()` accepted an empty, padded or hexadecimal amount, a boolean and a
  one-number list, and a negative amount was signed, which also lowered the execution
  total and loosened the cap for the next calls.
- A quote that cannot be read as x402 JSON, or whose list of options is not a list, is
  refused with a readable message instead of a JavaScript error. A quote with no list of
  options still gets "No USDC-on-Base option".
- An option the node does not understand (a null entry, an option without an asset) is
  skipped instead of making the call fail, as x402 clients do with options they cannot
  use. The USDC option on Base is still found, and still has to pass the payment address
  and both spending caps before anything is signed.

`tests/dry-run.test.ts` plays Dry Run through the whole node on both rails, with only the
chosen rail's credential configured and a quote shaped like the one api.sirenic.eu serves
(its EURC option listed first, at another amount), plus malformed headers and amounts and
error answers. 14 of the 15 API-key cases fail on 0.15.0 (the 15th, a free route
returning its data, already passed). `tests/call-paths.test.ts` covers the wallet refusals
above, none of which signs anything.

Texts: the Dry Run option says it returns the price in `would_pay_usd` on either rail, and
the README describes Dry Run in one sentence for both rails.

### Every item says in which unit it reports what it cost

On the API-key rail the API debits credits, 1 credit = 1 euro: the same number as the
dollar price of the route. Up to 0.15.0 the node reported those credits under
`_sirenic.paid_usd` and `_sirenic.execution_total_usd` with nothing to say so, and the
credential labelled its ceiling "Max Spend Per Execution (USD)": 0.50 read as dollars was
0.50 euro, and a ceiling of "5 USD" was a ceiling of 5 credits. Same number, wrong unit.
Affected: 0.13.0 to 0.15.0. The wallet rail was not affected: it pays dollars, in USDC.

Nothing is renamed, so workflows that read `paid_usd` or `execution_total_usd` keep
working. A new field, `_sirenic.unit`, names the unit of both amounts on every item of the
Sirenic node that carries them: `usd` on the wallet rail, `credits_eur` on the API-key
rail. Each caller declares the unit it counts in and the node copies it, so the unit comes
from the code that counts.

The API-key credential now labels its ceiling "Max Spend Per Execution (credits, 1 credit
= 1 euro)". Its internal name, `maxSpendPerExecution`, and its default (5) do not change,
so every saved credential keeps its value. The error raised when the ceiling is reached
counts credits instead of USD. The README says what `_sirenic.unit` holds and that this
ceiling counts credits.

`tests/amount-unit.test.ts` plays the whole node on both rails (paid calls, a dry run, a
free route) and checks the label and the ceiling error of the API-key rail. Its 6 cases
fail on 0.15.0.

No operation, parameter value or price changed.

## 0.15.0 (2026-09-24)

### Sirenic Trigger: a managed watch works on the API-key rail

Found by the n8n verification review of 0.14.0 (a finding rated HIGH). Since 0.13.0 the
API key is the default rail, and n8n only lets a node read the credential it displays for
the rail chosen in Authentication. `urlBase()` still read the wallet credential for a
managed watch, whatever the rail. On the API-key rail every free call of a managed watch
therefore failed with "Credentials not found": reading the watch back (re-activation,
polling), stopping it (a changed target list, deactivation with Stop the Watch) and
fetching the key that verifies webhook signatures. Creating the watch went through, so a
watch could be paid for and never deliver an event. Affected: 0.13.0 and 0.14.0. The
wallet rail and watches created elsewhere were not affected.

The trigger now reads a credential in one place only, `identifiantDuRail()`, which picks
the credential of the chosen rail. The caller, the spending caps and the base URL all
come from it, so the rail that pays and the server that is read can no longer diverge.

The tests missed it because their n8n stub returned the wallet for any credential name.
`tests/helpers/identifiants.ts` now answers as n8n does (the rule of `_getCredentials` in
n8n-core 2.16.1, evaluated by n8n's own `NodeHelpers.displayParameter`), and
`tests/trigger-rails.test.ts` plays a managed watch on both rails with only that rail's
credential configured: re-activation, replacement, deactivation, polling with renewal and
a signed webhook delivery. On 0.14.0 the five API-key cases fail; all twelve pass now.

### Texts: both rails, and no em dash

- README: the introduction no longer says "no API key, no account"; it describes both
  rails. A single paid call costs $0.002 to $1.00 (it said $2.00), the default Max Amount
  Per Call is $1.00 (the caps table said $0.20), Dry Run is described rail by rail, and
  the ready-made workflows (six in `templates/`, twelve at api.sirenic.eu/workflows) are
  said to run on the API-key rail with native nodes.
- Node description: "paid per call with an API key or an x402 wallet" instead of "no API
  key". The texts that tell you to raise Max Amount Per Call now say it is a setting of
  the wallet rail.
- Em dashes removed from every text n8n displays, from the error messages, from the
  README and from the npm description.

No operation, parameter value or price changed: 61 operations, same two payment rails.

## 0.14.0 — 2026-09-23

### Code comments in English — the one finding of the 0.13.0 review

The n8n verification review of 0.13.0 came back with a single finding: code
comments must be in English. Every comment in the node, the trigger, the build
script, the grid-gap script and the tests is now in English, and so are the test
titles. No behaviour changed: same 61 operations, same prices, same two payment
rails.

### Get Capital Structure: individual shareholders are counted, never named

Since 2026-09-19 the Sirenic API no longer names natural-person shareholders on
`/v1/entreprise/{siren}/capital` (GDPR): corporate holders are named with their
role and percentage, natural persons are counted with their percentage. The
operation's description still said "legal entities and individuals as filed"; it
now says what the API actually returns. Price unchanged ($0.35).

The node has never exposed a beneficial-ownership operation, for Great Britain or
Latvia, so the Latvian register the API closed on 2026-09-19 needs no change here.

## 0.13.0 — 2026-09-19

### An API key instead of a wallet — the friction that kept this node out of finance teams

Until now the only way to use this node was to hold a **Base private key funded
with USDC**. That is a heavy first step for an accounts-payable team whose whole
purpose is to check a supplier before paying it, and it is exactly why the twelve
ready-made workflows on <https://api.sirenic.eu/workflows> use a plain HTTP Request
node instead of this package.

**Both rails now work, and you pick one in the node itself.**

| | API Key (new, default) | Wallet (x402) |
| --- | --- | --- |
| What you hold | A key from <https://api.sirenic.eu/compte>, created with an e-mail and a magic link | A Base private key funded with USDC |
| How you pay | Prepaid credits, in euros | A USDC payment signed per call |
| Account needed | Yes | No |
| Free tier | 150 calls a month on routes at $0.05 or less | — |
| Same routes, prices and responses | Yes | Yes |

Nothing else changes: the 61 operations, the descriptions and the prices are the
same on both rails, because only the payment header differs.

### The spending ceiling still exists, and it works differently

On the wallet rail the node refuses a **quote** before signing. On the API-key rail
there is no quote to refuse, so the ceiling counts what the API **says** it charged
— the `x-credits-charged` header, one per response — and stops before the call that
would cross the line. A lot route costs its unit price multiplied by the number of
entities, so a copied price would have been wrong: only that header knows the real
amount. Set **Max Spend Per Execution** to 0 to allow an uncapped run, deliberately.

`GET /compte/solde` is the credential test, and it is the only honest one: it is
free, and unlike `/v1/reperer` it actually **reads** the key, so a wrong key fails
instead of quietly passing.

### Backward compatibility, said plainly

The new **Authentication** selector defaults to **API Key**. A workflow saved
before this release has no value stored for it and will therefore open on the new
rail: set the selector back to *Wallet* and it works exactly as before. This would
normally be a reason to keep the old default — measured on 2026-08-17, npm
downloads of this package are bots at 97% or more and real human adoption sits
between zero and two installations, so the choice is written here rather than
hidden behind a version bump nobody would read.

### Also

- The trigger offers the same choice: a watch is paid for, on whichever rail you
  picked. Receiving events from a watch created elsewhere still needs no credential
  at all.
- The npm description no longer claims "no API key and no account" — it was true in
  0.12.0 and false in this one.

## 0.12.0 — 2026-09-19

### One dead operation removed, 18 added: the node now covers 113 of the 117 paid routes

The catalogue had drifted from the API. Measured on 2026-09-19 against the live
OpenAPI (`npm run grille`, new in this release): **one operation called a route
that no longer exists**, and **43 paid routes had no operation at all**.

**Removed — `Get Capital Links`.** It advertised **$2.00** for
`/v1/entreprise/{siren}/liens-capitalistiques`, which answers **404**. Nobody could
have bought it; anyone who tried paid nothing and got an error. There is no
replacement route: `Get Shareholders` (`/v1/entreprise/{siren}/capital`) is the
nearest thing and already existed.

**Added — 18 operations covering 43 routes.** Every description now carries the
price read from the grid at the time of writing, and every coverage reserve is in
the code, not in a README nobody reads.

| Resource | Operation | Price |
| --- | --- | --- |
| Invoicing | **Verify Invoice** — SIREN against Sirene, the invoice VAT number against the computed one and live against VIES, the IBAN form and its bank | $0.02 |
| French Company | **Get Hiring Signals** — France Travail snapshot: actively-hiring flag, active postings, ROME families, contract mix, Egapro index | $0.02 |
| Due Diligence | **Get Commercial Court Rulings** — Judilibre open data: court, date, docket, closed-list nature and role, other legal entities | $0.01 |
| Due Diligence | **Compare French Companies** — two to five side by side, per-axis rankings only, never an overall winner | $0.12/company |
| Compliance | **Get Collective Agreements** — Légifrance ACCO fund: nature, themes, dates, IDCC, signatory unions. Metadata only, never the text | $0.02 |
| Procurement | **Get Procurement Competitors** — the rival contractors on a company's own CPV segments | $0.02 |
| Procurement | **Get Expiring Public Contracts** — contracts whose estimated end date falls in a window of up to 24 months | $0.05 |
| Procurement | **Get Public Buyer Profile** — a buyer's habits, segments and incumbents whose contracts expire within 18 months | $0.02 |
| Procurement | **Get EU Research Funding** — CORDIS: every Horizon 2020 and Horizon Europe project, with role and EU contribution | $0.02 |
| Procurement | **Get National Public Contracts** — ES, GB, LV, PL, PT national procurement registers | $0.02 |
| Procurement | **Get European Contracts by National ID** — TED award notices for nine countries | $0.02 |
| European Company | **Get Company Officers** — CY, DK, EE, GB, LV, NO, RO, one schema for all | $0.01 |
| European Company | **Get Insolvency Record** — CH, CZ, GB, HR, IE, LT, LV, RO | $0.02 |
| European Company | **Get Registry Events** — CH, EE, FI, HR, LV, NO, PL, SE | $0.02 |
| European Company | **Get Shareholders** — EE and LV share registers; natural persons counted, never named | $0.02 |
| European Company | **Get Local Units** — Norwegian underenheter, the SIRET-like establishments | $0.01 |
| European Company | **Get UK Insolvency Notices** — The Gazette, with the coverage window it actually holds | $0.02 |
| European Company | **Get Spanish Registry Acts** — BORME section A, by hoja registral | $0.02 |

**Deliberately still absent, and why.** `Create Watch` and `Renew Watch` belong to
the **Sirenic Trigger**, which owns the subscription lifecycle — that was the n8n
review's own requirement in 0.6.0, and a one-shot catalogue is the wrong home for a
thing that must be renewed. The **beneficial-ownership** routes (GB, LV) are not
exposed: serving a beneficial-ownership endpoint is ruled out by the project's own
charter, and that conflict is not settled.

### `npm run grille` — the check that would have caught this

`scripts/ecart-grille.mjs` downloads the live OpenAPI and prints, in both
directions, what the node calls that the API no longer serves and what the API
sells that the node cannot reach. Run it before every release. Writing this check
is how the dead $2.00 operation was found, eleven versions after it stopped
existing.

### Also

- The stale `eslint-disable` on `SirenicTrigger` is gone: the rule stopped firing
  in plugin 0.33.0, and the portal's scanner ignores inline directives anyway.
- Lint tooling pinned to the versions the portal actually runs
  (`@n8n/node-cli` 0.48.5, `@n8n/eslint-plugin-community-nodes` 0.33.0): 43 rules
  active instead of 42, which is how the stale directive surfaced.

## 0.11.0 — 2026-09-07

### Associations (nonprofits): a resource of their own

France counts about 1.5 million associations under the loi 1901, and **one in two
has no SIREN at all** — no company register knows them. Their legal identifier is
the RNA number, and three operations now cover them, in a new **Associations
(Nonprofits)** resource:

| Operation | What it answers | Price |
| --- | --- | --- |
| **Search Associations** | "I have a name" — trigram search over the national register, optional postal code, department and position filters, up to 20 matches with a confidence score | $0.002 |
| **Get Association Profile** | Title, purpose, position (active, dissolved, deleted), creation and declaration dates, registered office, website, RUP number as declared, and the SIREN when the business register confirms it | $0.005 |
| **Get Association Official-Journal Notices** | Creations, changes of title, purpose or registered office, dissolutions — the association equivalent of the commercial gazette, with the loaded coverage window | $0.01 |

Sources: the national register of associations (Ministry of the Interior, monthly
export) and the official journal of associations (JOAFE, weekly issue). No officer
and no declarant data is served — those columns are never even stored. Associations
under Alsace-Moselle local law are outside the national register, by law, and the
response says so.

The default operation of the new resource is the search: an integrator who has a
name needs it first, and one who already has an RNA number goes straight to the
profile.

## 0.10.4 — 2026-08-25

Documentation only: no code, no behaviour and no dependency changed.

### The demo video the verification review asked for

n8n's manual review of 0.10.3 raised a single point — a video demonstrating the
node — and the creator portal offers no field to upload one, so the package
carries it: `media/demo-sirenic-node-full.mp4`, linked from the README.

One minute fifteen, no sound, captions on screen, recorded on a self-hosted n8n
2.32.7: installing the package from the npm registry, the credential (a Base
wallet with per-call and per-execution ceilings, no API key and no account), the
free *Suggest Names* operation answering live from INSEE Sirene, a price read
with **Dry Run** before any spend (`would_pay_usd` 0.03), and the *Sirenic
Trigger* parameters.

## 0.10.1 — 2026-08-13

Nothing changes for a workflow that already runs. This release exists to clear
the four points n8n's verification review raised on 0.7.0–0.10.0.

### Published with npm provenance again

0.7.0 through 0.10.0 were published by hand from a laptop, so npm minted no
provenance attestation for them — and provenance has been mandatory for
community nodes since 1 May 2026. Nothing was wrong with the workflow in
`.github/workflows/publish.yml`; it was simply bypassed, since it only runs on a
`v*` tag and no tag was pushed for those four versions.

So that the shortcut cannot be taken again, `npm publish` now refuses to run
outside GitHub Actions, and the workflow checks the registry afterwards to
confirm the attestation really landed rather than trusting the flag.

### English source comments

Two comment blocks added in 0.8.0 were written in French. Translated, along with
the French comments and test name in `tests/operations.test.ts`, which the review
did not reach but the rule covers.

### Deactivating a trigger now clears all of its stored state

`create()` initialises the event-deduplication memory in the node's static data,
and `delete()` left it behind. Every key is now cleared, the cached signing key
included, so the two hooks are symmetric and a deactivated trigger keeps nothing.
There was no user-visible effect — the next activation reset that memory anyway.
A test now activates and deactivates for real and requires the static data to
come back empty, so a key added later cannot slip through.

## 0.10.0 — 2026-08-11

### Search the BODACC gazette by criteria, not by company

**Due Diligence → Search BODACC Announcements** ($0.03) answers the other
direction: not *is this company in trouble* but **which companies are**. Pick a
family (insolvency proceedings, accounts filings, deregistrations, sales,
incorporations, conciliation…), a publication window and optionally a French
department; get up to 100 announcements, newest first, each with its SIREN, court
and town.

It is built for a scheduled workflow: run it every morning on your department and
route what comes out.

Two limits the response carries itself, and they are deliberate:

- **Sole traders are excluded** — their name is personal data — and their number
  is returned in `exclues_personnes_physiques`, so an empty answer is never
  ambiguous. Records whose person type the gazette leaves unreadable are excluded
  too and counted apart in `exclues_type_indetermine`.
- **The judgment is STRUCTURED** (nature, date, family). Its operative free text
  is removed everywhere, because it names court-appointed administrators together
  with their address. Facts that live only in that text — the date of cessation
  of payments, for one — are therefore not in the response: follow the
  `url_bodacc` field to the official publication.

It is now the first operation of the Due Diligence resource.

## 0.9.0 — 2026-08-11

### Watch duration: 30, 90 or 365 days, cheaper the longer you commit

**Sirenic Trigger** gains a **Duration** option. A watch used to last 30 days,
full stop; it can now run 30, 90 or 365 days, and the per-target price falls as
the commitment grows:

| Duration | Per target | 100 targets | vs. paying monthly |
| --- | --- | --- | --- |
| 30 days | $0.05 | $5.00 | — |
| 90 days | $0.135 | $13.50 | −10 % |
| 365 days | $0.50 | $50.00 | −17.8 % |

- **Nothing changes for existing workflows.** Duration defaults to 30 days, so a
  workflow saved before this release keeps the exact behaviour and the exact
  price it had.
- **Renewals buy the current Duration**, not the original one — a 30-day watch
  can roll over into a year.
- **Changing Duration on an active workflow charges nothing** and does not
  restart the watch: the current one is already paid for. The new value applies
  at the next renewal.
- Sirenic now emits an `expiration_proche` event 7 days before a watch expires,
  which lines up with when this node renews.

### Fixed: the credential default refused a yearly watch

`Max Amount Per Call` defaulted to **$0.20**. A single target bought for a year
quotes at **$0.50**, so the node refused it *client-side*, before the API was
even asked. The default is now **$1.00**, and the field explains that batched
and monitoring routes are priced per entity. Existing credentials keep their own
stored value — only newly created ones start at the new default.

## 0.8.0 — 2026-08-11

### Get Company File: one call, pick your blocks

**Due Diligence → Get Company File (Pick Blocks)** returns the identity base
plus only the blocks you ask for: `etablissements`, `alertes_bodacc`,
`finances`, `marches_publics`, `marches_publics_ue`, `lobbying`,
`risques_industriels`, `agrements`, `pi`, `documents`, `facturation_prep`,
`score`.

- **Grouping never costs more than calling separately.** Each block is priced at
  exactly what its own operation costs, on top of a $0.005 identity base, and
  the total is capped at $0.35. Duplicates are billed once.
- **A block that cannot be served is NAMED, with a reason**: `aucune_donnee` (a
  negative answer — the company has no patents, no public contracts),
  `non_diffusible` (partial Sirene diffusion / GDPR guard) or `panne_amont`
  (upstream register down). If EVERY requested block is down, the call returns
  503 and nothing is charged.
- It is a **dump of facts**, not a verdict. For a verdict, use *Get Intelligence
  Report* ($1.00).
- It is now the first operation of the Due Diligence resource.

### Fixed: the 0.7.0 default never actually changed

0.7.0 claimed *Suggest Names* had become the default operation of the French
Company resource. **It had not.** The change was made to an internal table that
nothing reads; the dropdown that n8n actually shows kept its own literal, so the
node still opened on the paid *Search Company*. Both dropdowns are corrected in
this release, and a new test reads the literals n8n really uses — the previous
test only checked the unused table, which is why the mistake shipped.

## 0.7.0 — 2026-08-11

### A free operation, and it is the new default

**French Company → Suggest Names (Free)** turns the start of a company name into
its SIREN: up to five matches with city, postcode, activity code and
active/ceased status. It calls `GET /v1/suggestions`, which sits outside
Sirenic's price list — the node's pre-flight request gets a `200` and no payment
is ever signed.

- **It is now the default operation of the French Company resource.** Dropping
  the node on a canvas and running it once should not spend money to show what
  it does. Existing workflows are untouched: they store their own operation.
- **Use it upstream of everything else.** Every other operation takes a SIREN;
  this one produces it for nothing. Chain it into Get Company Profile, Get KYB
  File or the Sirenic Trigger.
- **What it deliberately does not do:** no typo tolerance and no confidence
  score. Those stay in *Search Company* ($0.001), which also reaches names it
  cannot. Matching is on the START of the registered name, then whole words.
- **Still needs credentials configured**, like every other operation — the node
  reads them once per execution. Nothing is charged for this operation, but the
  node does not yet run credential-free; if that matters for your use case, call
  the REST endpoint or the MCP tool `suggest_company_names` directly, both of
  which need no account at all.

## 0.6.0 — 2026-08-06

### The watch lifecycle moved into the Sirenic Trigger

n8n's review asked for it, and they were right: a subscription where the caller
hands over the URL is their trigger pattern, not a set of one-shot actions.
Watch Companies, Get Watch, Stop Watch and Renew Watch have left the Sirenic
node. The trigger now owns the whole thing, and there is nothing to copy across
between two nodes any more.

- **Activating the workflow creates the watch** and pays for it — $0.05 per
  target for 30 days, $5.00 for the maximum of 100. The URL registered is the
  node's own production URL.
- **Deactivating keeps it**, by default: the watch is prepaid for 30 days and
  stopping it early forfeits the rest. A switch stops and purges it instead.
- **Re-activating pays nothing.** `checkExists` reads the stored watch back
  through the free route; only a watch Sirenic reports as gone leads to a new,
  paid one.
- **A test listen never pays.** n8n runs these same hooks for "Listen for test
  event", against a throwaway URL — so the node refuses rather than buy a watch
  that would post into the void.
- **An unreachable API fails the activation** instead of assuming the watch
  vanished and paying for a second one.
- **Renewal happens before expiry**, at the same price per target. Turned off,
  the node emits a `surveillance_expiree` item: an active workflow whose watch
  has quietly expired looks monitored and is not.
- **Polling delivery creates a channel-less watch**, so a self-hosted n8n that
  Sirenic cannot call still works — the node reads the events for free.

### Breaking

- The **Monitoring** resource is gone from the Sirenic node, which now exposes 38
  operations instead of 42. A workflow built on Watch Companies, Get Watch, Stop
  Watch or Renew Watch moves to the Sirenic Trigger. A watch created outside n8n
  keeps working: set **Watch** to *Already created elsewhere* and paste its token.
- The trigger asks for the Sirenic API credential **when it manages the watch**.
  It still needs none to receive the events of a watch created elsewhere.

### Tests

81 pass (was 71): 13 new ones pin the money rules above — no payment on a test
listen, no second payment on re-activation, no payment when the API is silent.

## 0.5.1 — 2026-08-03

Documentation only, no code change.

The demo recording is now linked with absolute URLs. The npm package ships `dist/`
alone, so a relative path rendered as a broken image on npmjs.com — which is exactly
where someone evaluating the node looks first.

## 0.5.0 — 2026-08-03

### Sirenic Trigger

A second node: your workflow now starts when a watched company changes, instead
of asking. Point it at a watch and it fires on insolvency proceedings, officer
changes, deregistration, sanctions hits and the other events the daily check
finds.

Two modes, because Sirenic only accepts a webhook URL that is public HTTPS on
port 443 — which rules out most self-hosted instances:

- **Webhook**: Sirenic pushes signed batches. The node verifies the Ed25519
  signature of every delivery and refuses anything else with a 401. The public
  key is fetched from `/.well-known/sirenic-signing-key` and cached, so a key
  rotation is picked up instead of turning every batch into a forgery.
- **Polling**: the node reads the watch through its free read route. It works
  behind a firewall, and it is the only way to test your wiring — the API sends
  nothing when a watch is created.

Two deliberate design choices:

- **The trigger never spends money.** Creating or renewing a watch is priced per
  target (up to $5.00 for 100), so it stays an explicit action on the main
  Sirenic node. Activating a workflow charges nobody: the trigger hands you a
  URL and you pass it to Create Watch yourself.
- **No credential required.** Receiving events costs nothing and the read route
  is authorised by the watch token, so a trigger has no business asking for a
  wallet private key.

On duplicates: the API sends no event id and retries a batch up to three times
with identical bytes, so every item carries `_sirenic.event_key`, a stable hash
of the event. Polling mode remembers the keys it has already emitted. Webhook
mode cannot — n8n discards what a webhook context writes to static data once it
starts an execution — so chain a Remove Duplicates node on that key if your
workflow is not idempotent.

## 0.4.2 — 2026-08-03

Fixes found by auditing all 42 operations against the live API. Nine were broken
outright, six could cost money or return a plausible but wrong answer. Nothing in
the node tested the query-string contract, so nothing caught them; that test now
exists (`tests/query-contract.test.ts`).

### Money

- **Slow routes no longer abandon a paid call.** The client used a fixed 120 s
  timeout while the API grants 200 s on Capital Structure, Capital Links and the
  Intelligence Report — and settles the payment *after* the handler returns.
  Aborting early meant paying (up to $2.00) and discarding the answer. The wait
  is now derived from the window each quote declares, plus head-room for
  settlement, so future routes are covered without maintaining a table.
- **PDFs are delivered as files again.** The report ($0.50), the original filed
  documents ($0.10) and pre-2022 Belgian filings were read as text, which
  corrupts every non-UTF-8 byte: the user paid and received an unusable string.
  They now arrive as n8n binary data, ready to upload or attach.
- **Create Watch states its real price** — $0.05 *per target*, so $5.00 for 100,
  not the flat $0.05 shown before — and refuses to run without a delivery
  channel, which used to be payable and unreachable.
- **Prospecting no longer drops your headcount filter in silence.** It sent
  `tranche_effectif`, a parameter the API does not have and therefore ignores:
  the call succeeded, was charged, and returned an unfiltered list that looked
  right. It now sends `effectif_min` / `effectif_max`, and can page through
  results.
- **The European invoicing pack no longer produces a false blocking verdict.**
  It offered eleven countries where the API covers two (Belgium and Poland), and
  a Polish KRS silently failed the VAT and White List checks — reporting a
  healthy company as unsafe to invoice. The list is now BE/PL, and the field
  says Poland needs the NIP.

### Broken operations

- **Get Changes** never sent the required `depuis` date: every call answered 400.
  It now takes a Since date and refuses to spend anything without a valid one.
- **Get French Regulator Alerts** sent `q`, which the API never reads; it needs
  `nom` and/or `siren`. Two fields replace the dead one.
- **Renew Watch** sent no target list, which the API requires (renewal is priced
  per target): every renewal answered 400.
- **Get Company Accounts (PDF)** has been removed: production disabled that route
  on 2026-07-29 and it now answers 503, silently, while advertising $2.00.
- **Annual accounts** operations now refuse a country they do not serve, with the
  covered list in the message, instead of paying for a 400.
- **Get Insider Transactions** is Belgium-only (FSMA) and says so, instead of
  answering 404 for the other eleven countries in the menu.

### Behaviour

- An HTTP error now fails the node instead of being pushed as a normal item — a
  workflow no longer carries on with an error object where its data should be.
  Nothing is charged on an error; with *Continue On Fail*, the API's structured
  body (its machine-readable `error` code) is preserved so branching still works.
- A 404 that legitimately means "no data for this key" (insider filings, a
  company absent from a register, an unknown document) stays a normal item.
- Two free operations were added, **Get Watch** and **Stop Watch**, so a watch
  can be read back when a webhook cannot reach a self-hosted instance.
- VAT numbers and IBANs are normalised before the call: a number copied with
  spaces used to 400.
- The European search exposes a country filter. Without it, seven of the eleven
  countries in the menu could not be found by name at all.
- Sweden joined the country list; identifier formats are documented per country,
  since a wrong format comes back as "not found" and looks like a company that
  does not exist.

### If you have saved workflows

Two parameters were renamed, both on operations that could not work before, so
nothing that used to run stops running:

- Get French Regulator Alerts: `query` → **Name to Screen** and/or **SIREN to
  Screen** (the operation answered 400 on every call).
- Prospect: `workforce` → **Minimum Headcount** / **Maximum Headcount** (the old
  value never reached the API).

Re-enter those values on the affected nodes. Every other field kept its name.
