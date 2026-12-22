# n8n-nodes-sirenic

**Can you safely invoice or pay this company?** One n8n node answers it, for France and
Europe, from official registers, with **no subscription and no contract**. Company lookup
by name or SIREN, full company profiles, KYB due-diligence files, AML sanctions screening,
annual accounts and financial data, default-risk scoring and company monitoring, straight
from the official French company registry (INSEE Sirene, INPI RNE) and official European
registers.

Sirenic is paid per call, on either of two rails with the same routes and the same prices:
an **API key** charged against prepaid credits (the default: no wallet, no crypto), or
[x402](https://x402.org), where each request settles a small USDC payment on Base from your
own wallet, with no account at all. A single paid call costs **$0.002** to **$2.00**;
batch operations, prospect lists and watches are priced per company, per page or per
target. You only pay for calls that succeed.

## The node in use

![Verifying a French supplier from n8n](https://raw.githubusercontent.com/sirenic-eu/n8n-nodes-sirenic/main/media/demo-sirenic-node.gif)

Twenty-two seconds, no commentary: open the Sirenic node set to *Supplier Verification
& Invoicing → Verify French Supplier*, enter a SIREN, run it. This is a real paid call
against the live API, recorded on 20 November 2026 with n8n 2.48.6 and the 0.18.0
package installed from the npm registry, and the output is the actual verification file
for Danone: legal name and status, the head office and its nineteen establishments
(folded away in the clip), the computed intra-EU VAT number and the ready-to-invoice
verdict. VIES did not answer in time during that call, so the VAT check reads
`indisponible` and the verdict gives it as an informational reason: the API never turns
a VIES outage into a false "invalid". The seconds spent waiting for VIES are cut from
the clip. It cost 0.03 credits (1 credit = 1 euro) on the API-key rail, the default:
no wallet, no crypto.

Not sure what a call will cost? Every operation states its price in its description,
and on either rail the **Dry Run** option fetches the quote the API returns for that
exact call and reports its price in `would_pay_usd` without spending anything: the node
states the price before it spends.

**Full demo (1 min 15, no sound, captions on screen):**
[demo-sirenic-node-full.mp4](https://github.com/sirenic-eu/n8n-nodes-sirenic/blob/main/media/demo-sirenic-node-full.mp4?raw=1)
walks through the whole thing on a self-hosted n8n 2.32.7: installing the package
from the npm registry, the wallet credential (a Base wallet with hard spending caps;
the video predates the API-key rail), the free *Suggest Names* operation answering live
from the French registry, a price read with **Dry Run** before any spend, and the
*Sirenic Trigger* panel.

The older sixteen-second clip is still there:
[demo-sirenic-node.mp4](https://github.com/sirenic-eu/n8n-nodes-sirenic/blob/main/media/demo-sirenic-node.mp4?raw=1).

## Verify a supplier before payment (use case #1)

The deadline is not ours: from **1 September 2026** every French company subject to VAT must
be able to **receive** electronic invoices. Issuance is phased: large and mid-size companies
from that same date, SMEs and micro-businesses from **1 September 2027**. Belgium's B2B
mandate has been live since **1 January 2026**.

*Supplier Verification & Invoicing → **Verify a supplier before payment*** ($0.03) answers in
a single call:

| What comes back | Where it comes from |
|---|---|
| Legal identity, status, e-invoicing obligation dates | INSEE Sirene, INPI RNE |
| The intra-EU VAT number, checked **live** | VIES (European Commission) |
| IBAN structure check, then the bank identified | Official bank registries (ACPR/REGAFI, NBB, GLEIF BIC-to-LEI…) |
| A deterministic verdict, `pret_a_facturer` true/false | Computed by Sirenic, with reasons from a **closed list**, each tagged blocking or informational |

A VIES outage yields an honest non-blocking reason, never a false invalid.

For a counterparty outside France, ***Verify a European supplier before payment*** ($0.03)
returns the same verdict, plus Peppol reachability for Belgium and, uniquely in Poland,
whether the IBAN is **declared by that taxpayer** in the official White List (*wykaz
podatników VAT*). Paying more than **15,000 PLN** into an undeclared account costs the buyer
the VAT deduction and creates joint liability for the VAT.

Two limits, carried by the responses themselves and worth repeating here:

- **This is not a payee verification.** The account holder's name is never checked
  (`verification_titulaire: "non_disponible"`).
- **Sirenic is not an accredited platform (PDP).** It has no access to the central directory,
  and it never issues, transmits, converts or routes invoices. It verifies and prepares,
  nothing else.

The pieces are also sold on their own: *Prepare E-Invoicing* ($0.02), *Verify IBAN* ($0.005),
*Verify VAT Number* ($0.003).

The same check, what it catches and what it cannot catch:
[verify a supplier before payment](https://api.sirenic.eu/en/use-cases/verify-supplier-before-payment-identity-vat-iban?utm_source=n8n&utm_campaign=readme-noeud)
and [get your supplier master data ready for French e-invoicing](https://api.sirenic.eu/en/use-cases/french-e-invoicing-get-your-supplier-master-data-ready?utm_source=n8n&utm_campaign=readme-noeud).

## What else you can do

| Operation | What it answers | Price |
|---|---|---:|
| **Suggest Names** | "I have a name, what is its SIREN?": up to 5 matches with city and activity code | **free** |
| **Search Company** | "Which company is this, exactly?": by name, with a confidence score, and it forgives typos | $0.002 |
| **Get Company Profile** | Legal name, form, head office, activity, workforce, officers, VAT number | $0.01 |
| **Get Company File** | Several things about one company without chaining calls: you pick the blocks | $0.01 + per block, max $0.35 |
| **Search BODACC Announcements** | The other direction: *which* companies entered insolvency in this department this week | $0.03 |
| **Get KYB File** | Everything to onboard a supplier in one call, including sanctions screening | $0.90 |
| **Screen Sanctions** | A name against 6 official lists (UN, EU, OFAC, UK, French freezes, Swiss SECO) | $0.02 |
| **Get European Company** | One schema across the seventeen national registers listed under *Coverage* | $0.01 |
| **Get Company Officers** (EU) | Officers and board members from seven national registers, one schema: CY, DK, EE, GB, LV, NO, RO | $0.01 |
| **Get Insolvency Record** (EU) | Insolvency proceedings from seven official registers: CH, GB, HR, IE, LT, LV, RO | $0.02 (IE $0.01) |
| **Verify Invoice** | The three identifiers printed on an invoice at once: SIREN against Sirene, VAT against VIES, IBAN form and bank | $0.02 |
| **Compare French Companies** | Two to five side by side: per-axis rankings only, never an overall winner | $0.12 per company |
| **Get Expiring Public Contracts** | Public contracts whose estimated end date falls in your window: buyers re-tender 4 to 9 months ahead | $0.05 |
| **Search Associations** | "I have the name of an association": the national register of associations (RNA), where **one association in two has no SIREN** | $0.002 |
| **Get Association Profile** | Title, purpose, position, dates, registered office, RUP number, by RNA number | $0.005 |
| **Get Association Official-Journal Notices** | Creations, modifications and dissolutions published in the JOAFE, the gazette of the nonprofit world | $0.01 |
| **Sirenic Trigger** | Starts a workflow when a watched company changes, 1 to 100 of them | $0.05 / $0.135 / $0.50 per target (30 / 90 / 365 days) |

Every paid answer carries its source, its freshness date and an Ed25519 signature, so an
audit trail comes for free.

## The workflows this node was built for

### Check the supplier, then release the payment (accounts payable)

```
[New supplier, or a new invoice] ──▶ [Sirenic: Verify a supplier before payment]
                                                    │
              pret_a_facturer = true  ──▶ [Approve the payment run]
              pret_a_facturer = false ──▶ [Human review, with the blocking reason]
```

The verdict is deterministic and its reasons come from a closed list, so the *false* branch
can be routed on the reason itself (ceased company, VAT invalid at VIES, invalid IBAN) rather
than on free text. The signed response is the audit trail your accountant will ask for.

### Supplier monitoring with one node

The **Sirenic Trigger** owns the watch from end to end. Give it 1 to 100 SIRENs and
activate the workflow: it registers them with Sirenic against its own URL, receives the
signed events, and renews the watch before it runs out.

```
[Sirenic Trigger] ──▶ [Filter: insolvency] ──▶ [Slack]
      ▲
      └── fires whenever an officer changes, an insolvency is published,
          or a company is struck off.
```

Activating the workflow **pays** for the watch, at the per-target price of the chosen
**Duration**:

| Duration | Per target | 100 targets | vs. paying monthly |
| --- | --- | --- | --- |
| 30 days | $0.05 | $5.00 | baseline |
| 90 days | $0.135 | $13.50 | −10 % |
| 365 days | $0.50 | $50.00 | −17.8 % |

Raise the ceilings of the credential accordingly: a yearly watch on 100 targets quotes at
$50.00, above the defaults of *Max Amount Per Call* ($1.00) and *Max Amount Per
Execution* ($5.00) on the wallet rail, and above the default of 5 credits of *Max Spend
Per Execution* on the API-key rail, which debits the watch from your prepaid credits.
Either rail refuses a watch quoted above its ceiling before paying for it. Nothing else
spends anything: re-activating re-uses the watch it already bought, a test listen refuses
to create one, and deactivating keeps the days you have paid for. Payment is final:
stopping a watch refunds nothing.

Changing **Duration** on a workflow that is already active charges nothing and does not
restart the watch: the new duration is what the next **renewal** buys.

Sirenic only calls a **public HTTPS URL on port 443**. A self-hosted n8n the internet
cannot reach must set **Delivery** to *Polling*: the watch is then created with no webhook
channel and the node reads its events back for free.

Detection runs **daily**, aligned on how often the official sources publish: the BODACC
issues one edition a day. Nobody can honestly offer real time on registry data.
What a watch reports and what it cannot see:
[monitor a customer portfolio with daily alerts](https://api.sirenic.eu/en/use-cases/monitor-customer-portfolio-daily-alerts-signed-webhook?utm_source=n8n&utm_campaign=readme-noeud).

## Setup

1. Install the node: **Settings → Community Nodes → Install** → `n8n-nodes-sirenic`
2. Pick a rail on the node's **Authentication** field, and create the matching credential.

### Two ways to pay, pick one

Same routes, same prices, same responses. Only the payment header differs.

| | **API Key** (default) | **Wallet** (x402) |
| --- | --- | --- |
| What you hold | A key from [api.sirenic.eu/compte](https://api.sirenic.eu/compte?utm_source=n8n&utm_campaign=readme-noeud), created with an e-mail and a magic link | A Base private key funded with USDC |
| How you pay | Prepaid credits, in euros | A USDC payment signed per call |
| Account | Yes | None at all |
| Free tier | 150 calls a month, up to EUR 2 of value, on most routes ([the price list](https://api.sirenic.eu/en/offres?utm_source=n8n&utm_campaign=readme-noeud#grille) says which) | None |
| Ceiling | Refuses a call whose quote would cross the ceiling, before sending the key (a deed download is checked after the call) | Refuses a quote above the cap, before signing |

**Which one?** If you are a finance, CRM or procurement team, take the API key:
there is nothing to fund and nothing to sign. The wallet exists for agents and for
anyone who would rather not open an account at all: it is the only rail that needs
no e-mail address.

Ready-made workflows take the API-key rail with n8n's native nodes (HTTP Request, MCP
Client Tool) instead of this community node, so they also run on n8n Cloud: twelve on the
[Sirenic workflows page, with their cost per run](https://api.sirenic.eu/en/workflows?utm_source=n8n&utm_campaign=readme-noeud),
and two more in the
[`templates/`](https://github.com/sirenic-eu/n8n-nodes-sirenic/tree/main/templates)
folder of this repository (weekly default-risk scoring of a customer book, e-invoicing
readiness audit), on routes the twelve do not call.

### Funding a wallet

*Only for the wallet rail. Skip this if you took the API key.*

You need a Base (mainnet) wallet holding USDC.

1. Create a **dedicated** wallet, never your main one.
2. Fund it with USDC on Base. $5 covers thousands of calls.
3. Paste its private key into the credential.

The key never leaves your n8n instance: payments are signed locally, and only the resulting
signature travels to Sirenic.

### Spending caps are not optional

On the wallet rail, three settings of the credential stand between a workflow and your
funds:

| Setting | Default | What it does |
|---|---|---|
| **Max Amount Per Call** | $1.00 | The node refuses to sign a quote above this, whatever the API asks. *Get PDF Report* ($2.00) and *Get KYB Batch* ($1.26 for two companies) quote above the default: raise it to buy them |
| **Max Amount Per Execution** | $5.00 | Ceiling across every item of one execution, your protection against a loop over 10 000 rows |
| **Expected Payment Address** | Sirenic's address | The node refuses to pay anyone else, so a spoofed endpoint cannot redirect funds |

On the API-key rail, **Max Spend Per Execution** counts credits (1 credit = 1 euro,
default 5). Before each paid call the node asks the API for the quote of that call
without sending the key, a free request that took about 20 ms when measured, and refuses
the call that would take the execution above the ceiling; what it adds up is what the API
reports it charged. The quote request carries no key, so the API counts it against its
per-IP rate limit (120 a minute), not the per-key one: on a shared IP, such as n8n
Cloud's, a 429 on the quote fails the call, and nothing is charged. The quote counts
even when the monthly free quota would cover the call, so a call that would have been
free can be refused at the edge of the ceiling. Deed downloads require an account: their
price cannot be read without the key, so the ceiling is checked after the call; the
overshoot is bounded by one deed price (0.10 credit). 0 means no ceiling, and then no
quote is asked for.

Both rails read the quote before paying and refuse the call that would take the execution
above its ceiling: before signing on the wallet rail, before sending the key on the
API-key rail (deed downloads aside).

`paid_usd` (the call) and `execution_total_usd` (the execution so far) sit in `_sirenic`
on every item of the Sirenic node that carries them, in the unit given by
`_sirenic.unit`. That unit is `usd` on the wallet rail, and `credits_eur` on the API-key
rail, which debits in credits the same number as the dollar price (1 credit = 1 euro).

On either rail, turn on **Dry Run** in Options to see what a call would cost without
paying for it.

## Coverage

**France** in depth (INSEE Sirene, INPI RNE, BODACC, filed accounts, procurement,
intellectual property, regulatory authorisations, industrial risks, lobbying).

**Europe: one operation, seventeen official national registers.** *Get European Company*
takes a country code and the national ID, and answers in one schema for every country.
Ten registers are served from dated local copies of their open data, which stop being
served when they go stale; seven are queried live on each call (Switzerland, Czechia,
Finland, Poland, Slovakia, Denmark, United Kingdom). Fifteen also have their own
dedicated profile route in the API (e.g. `/v1/eu/entreprise/CH/CHE-107.480.920`), so
agents searching for one country find a dedicated, documented endpoint; Denmark and the
United Kingdom go through the generic route only.

| Country | Official register | National ID |
|---|---|---|
| Belgium | KBO/BCE, plus NACEBEL activities, establishment units, NBB annual accounts, FSMA insider transactions | 10-digit enterprise number |
| Croatia | Sudski registar (court register) | 11-digit OIB |
| Cyprus | Department of the Registrar of Companies (DRCOR) | `HE` or `AE` registration number |
| Czechia | ARES | 8-digit IČO |
| Denmark | CVR | 8-digit CVR number |
| Estonia | e-Business Register (Äriregister) | 8-digit registrikood |
| Finland | PRH / YTJ | Business ID (Y-tunnus) |
| Ireland | Companies Registration Office (CRO) | CRO company number |
| Latvia | Uzņēmumu reģistrs | 11-digit registration number |
| Lithuania | Juridinių asmenų registras (Registrų centras) | 9-digit company code |
| Norway | Brønnøysundregistrene | 9-digit organisasjonsnummer |
| Poland | KRS | KRS number |
| Romania | ONRC (Registrul Comerțului) | CUI (fiscal code) |
| Slovakia | RPO | 8-digit IČO |
| Sweden | Bolagsverket | 10-digit organisationsnummer |
| Switzerland | Zefix (Central Business Name Index) | UID `CHE-…` |
| United Kingdom | Companies House | company number |

Anywhere else, entities carrying an LEI are served from GLEIF (worldwide); Germany and
the Netherlands are refused, and France has its own operations above.

**No ownership chains up to natural persons, ever.** The CJEU ended public access to the
registers of ultimate owners in 2022, and French law excludes them from public
dissemination. Sirenic does not reconstruct control chains, which is precisely what keeps
the data defensible under GDPR.

## Finding this node

In the n8n nodes panel, this node answers to what you would actually type
(**e-invoicing**, **IBAN**, **VAT**, **supplier**, **onboarding**, **KYB**,
**SIREN**, **SIRET**, **sanctions**, **due diligence**, **company lookup**),
not just to the name "Sirenic", which tells you nothing until you already know
us. It sits under **Data & Storage**, **Finance & Accounting** and **Sales**.

## Compatibility

Requires n8n with Node.js ≥ 22.22. No runtime dependencies: everything is bundled.

## Resources

- [API reference, one page per route with its price](https://api.sirenic.eu/en/api?utm_source=n8n&utm_campaign=readme-noeud)
- [Use cases, step by step](https://api.sirenic.eu/en/use-cases?utm_source=n8n&utm_campaign=readme-noeud)
- [About the service and how every answer describes itself](https://api.sirenic.eu/en/about?utm_source=n8n&utm_campaign=readme-noeud)
- Machine-readable tool list: <https://api.sirenic.eu/llms.txt>
- x402 protocol: <https://x402.org>

## Badge

A project that reads company data through Sirenic can say so with an image served by api.sirenic.eu, with no script and no cookie:

[![company data | Sirenic](https://api.sirenic.eu/badge/company-data.svg)](https://api.sirenic.eu/en?utm_source=badge&utm_campaign=developpeur)

Paste this snippet into your own README:

```markdown
[![company data | Sirenic](https://api.sirenic.eu/badge/company-data.svg)](https://api.sirenic.eu/en?utm_source=badge&utm_campaign=developpeur)
```

A KYB file, a PDF report or a briefing carries a verification number (`X-Sirenic-Verification-Id` header). When its receipt names a legal entity, its badge states what was issued and the day of issue, and leads to the public receipt of the response; otherwise (a sole trader, for instance), the badge address answers 404. No SIREN and no name in the image. Replace `{number}` with that number:

```markdown
[![Sirenic](https://api.sirenic.eu/badge/{number}.svg)](https://api.sirenic.eu/verifier/{number}?utm_source=badge)
```

French labels (`?lang=fr` on the image) and details: [api.sirenic.eu/en/connectors](https://api.sirenic.eu/en/connectors?utm_source=n8n&utm_campaign=readme-noeud#badge).

## Star this repo

If this node saved you a lookup, a star helps other n8n users find it.

[![Star History Chart](https://api.star-history.com/svg?repos=sirenic-eu/n8n-nodes-sirenic&type=Date)](https://star-history.com/#sirenic-eu/n8n-nodes-sirenic&Date)

## Open data pages by Sirenic

- [Business failures and creations by département](https://sirenic.eu/barometre): daily barometer from the BODACC and the INSEE Sirene register, free JSON at `/v1/barometre`.
- [Industry radar](https://sirenic.eu/radar/industrie): factory and warehouse permits (paid), company by company, each month.

## License

MIT
