# ArzSepaar Payment Gateway — Technical Complexities and Challenges

This document is written for a technical meeting. It explains the hard problems in this system, why they are hard, and how the current architecture solves them.

ArzSepaar is a multi-tenant crypto payment gateway. Merchants create invoices, donation links, POS links, and subscriptions. Customers pay in crypto or fiat. The platform watches blockchains, scores deposits for risk, sweeps funds to hot wallets, credits merchant ledgers, and notifies merchants.

---

## 1. What makes this system hard

A normal web app waits for a user request and writes a row. This system has to reconcile three worlds that do not share a clock or a transaction:

| World | What it owns | Failure mode |
|---|---|---|
| Merchant / checkout | Invoices, prices, expiry, shop balances | Double charge, wrong amount, expired quote |
| Public blockchains | Irreversible transfers, fees, confirmations | Missed deposit, wrong network, underpay, late pay |
| External providers | Exchanges, KYT, KYC, fiat on-ramps | Slow APIs, rate limits, duplicate webhooks |

Money can arrive after the quote expired, in the wrong token, from a high-risk wallet, or in several transfers. The platform still has to decide whether to credit the merchant, sweep the funds, and tell the merchant what happened.

---

## 2. System shape

The repo is a monorepo of microservices. Production runs on Kubernetes. Locally the same services are started with Docker Compose.

```text
Checkout / Merchant / Support / Embeds
                 |
     +-----------+-----------+
     |                       |
 AUTH / PUBLIC / MERCHANT / SUPPORT / ADMIN / DOC / PRIVATE
                 |   (same Django image, different GATEWAY_TYPE)
                 |
        Postgres + Redis + RabbitMQ
                 |
     +-----------+------------------+
     |                              |
 Go chain APIs + Temporal      Exchange / KYT / webhook workers
 ETH, BNB, TRX, TON            HTX, Changelly, Crystal, Sumsub, Hooker
```

Three design choices carry most of the complexity:

1. **One gateway codebase, many processes.** `GATEWAY_TYPE` mounts a different URL set on the same image: private workers, public checkout, merchant API, support, admin, auth, and docs.
2. **Chain watching is outside Django.** Go services index blocks. Temporal runs durable sweep, collect, and withdrawal workflows.
3. **Slow external APIs never sit on the request path.** RabbitMQ requestors talk to exchanges and Crystal. `gateway-requestor` is the only worker that writes results back into the private gateway.

---

## 3. Challenge: one payment, many possible outcomes

### The problem

A customer can pay exactly, underpay, overpay, pay twice, pay after expiry, or send a dust amount. Support also needs a way to close an anomalous payment without rewriting history.

### Why it is hard

On-chain transfers are not invoices. The chain does not know the quoted amount, the 20-minute window, or the shop’s tolerance. If the system treated every deposit as “paid”, merchants would be credited incorrectly. If it treated every mismatch as failure, real money would sit unswept.

### How we solved it

Each payment has an explicit status machine:

`PENDING` → `CONFIRMING` → `COMPLETED`

plus anomaly states: `UNDERPAID`, `OVERPAID`, `MULTIPLE`, `DELAYED`, `EXPIRED`, `REJECTED`, `RESOLVED`.

On payment creation the gateway copies the shop’s underpay/overpay thresholds, sets `due_date` from `PAYMENT_EXPIRATION` (default 20 minutes), and assigns a fresh deposit wallet.

After collection, `update_status()` compares received amount to the quoted amount plus or minus the shop threshold. Late first deposits become `DELAYED`. More than one deposit becomes `MULTIPLE`. Support can mark an anomaly `RESOLVED`.

The checkout UI follows the same model. The countdown is display-only. Only the backend status can expire a payment. The payment page polls every 5 seconds, including while the tab is in the background, because the customer is often inside a wallet app.

**Meeting line:** we do not force blockchain payments into a binary paid/unpaid model. We record the real outcome and let merchants and support act on it.

---

## 4. Challenge: prices move while the customer is paying

### The problem

Invoices are often priced in USDT, but the customer may pay in ETH, BNB, TRX, TON, or a token on a specific network. The quoted crypto amount has to stay stable for the payment window, while market prices keep moving.

### Why it is hard

If the amount is recalculated on every poll, the customer never knows how much to send. If the amount is frozen forever, the merchant takes FX risk. Token networks also have different decimals: ETH uses 18, USDT on Ethereum uses 6, TRX uses 6.

### How we solved it

- Amounts are stored as integer smallest units. Human decimals live on `Coin.decimals`. Display rounding uses `ROUND_DECIMAL`.
- USDT is not one currency. It is separate `Currency` rows per network: `USDTTRC20`, `USDTERC20`, `USDTBEP20`.
- On payment creation the gateway snapshots the rate, applies the coin fluctuation buffer, and stores fee and commission on the payment.
- Prices are refreshed on a schedule. CoinMarketCap is primary. LiveCoinWatch is the fallback if the first provider fails. If both fail, the last stored price is kept.

**Meeting line:** the customer pays a frozen quote. The platform absorbs short-window price movement with a fluctuation buffer and scheduled price updates.

---

## 5. Challenge: every payment needs a unique deposit address

### The problem

If two customers share one address, the system cannot tell whose payment arrived. If addresses are reused too early, a late transfer can be attributed to the wrong invoice.

### Why it is hard

Address generation is chain-specific. Ethereum and BNB use hex addresses. Tron uses Base58. TON has bounceable and non-bounceable forms, plus `EQ` / `UQ` prefixes. Private keys must be created, stored, and later used to sweep funds.

### How we solved it

Each payment gets a newly generated wallet from the chain service for that network. This is not HD derivation from one corporate xpub.

- ETH/BNB: new secp256k1 key, hex address.
- TRX: new Tron key, Base58 address.
- TON: new mnemonic, Wallet v5r1.

The chain service stores the encrypted private key. The gateway stores the address and assigns it to the payment. On save, the gateway also writes a Redis snapshot:

`payment-{NATIVE_COIN}:{payment_id}` with a 3-hour TTL.

Temporal workers scan those Redis keys instead of querying the whole payment table on every tick.

Address format is validated before merchant withdrawals and shop-wallet saves. `address-api` checks the address against the coin symbol. TON is skipped there because its address rules are handled separately.

**Meeting line:** attribution is address-based. A unique wallet per payment is what makes automatic matching possible.

---

## 6. Challenge: watching several incompatible blockchains

### The problem

The platform has to detect deposits on Ethereum, BNB Chain, Tron, and TON. Those chains do not share a block model, address format, token standard, or fee model.

### Why it is hard

| Chain | Hard part |
|---|---|
| Ethereum / BNB | Native transfers are in the block body. ERC-20 / BEP-20 transfers are only in receipt logs. |
| Tron | gRPC node API, Base58 addresses, energy and bandwidth, TRC-20 logs. |
| TON | Masterchain sequence numbers, shard chains that can skip sequence numbers, jetton wallets, query IDs, bounce flags. |

A Python poller inside the gateway would mix commerce logic with RPC parsing, retries, and key handling. A missed block is a missed payment.

### How we solved it

Chain work was moved into dedicated Go services:

- `evm-api` handles ETH, BNB, and TRX. The same binary is deployed per `NATIVE_COIN`.
- `ton-api` handles TON.

Each chain service has its own Postgres index of wallets, blocks, and transactions. Temporal schedulers advance a block cursor and start indexing workflows.

Indexing details that matter in a meeting:

- Native EVM transfers are accepted only when the transaction data is a plain transfer.
- Token transfers are taken from receipts and filtered by an allowlist of contract addresses.
- TON walks shards and fills sequence gaps when `shard.SeqNo - prevShard.SeqNo > 1`.
- Block indexing uses `ContinueAsNew` after 10 blocks so Temporal history does not grow without bound.
- Each scheduler tick indexes at most 50 blocks, so a lagging chain catches up without one giant workflow.

Payment matching is a second loop. `HandleBatchPayment` loads pending Redis payments, lists unsynced chain transactions for the deposit address, posts them to the private gateway, then starts a collect workflow if the receiver and currency match.

**Meeting line:** Django owns money and merchant state. Go owns chain I/O. Temporal owns retries and long-running collection.

---

## 7. Challenge: token deposits cannot be swept without native gas

### The problem

A customer can send USDT to a fresh deposit address. That address usually has no ETH, BNB, TRX, or TON. The token cannot be moved to the hot wallet until the deposit address is funded with native coin.

### Why it is hard

This is a multi-step on-chain workflow:

1. Bank wallet sends native coin to the deposit address (`DELEGATE`).
2. Wait for that transfer to land.
3. Deposit wallet sends the token to the hot wallet (`COLLECT`).
4. Remaining native coin is sent back to the bank wallet (`RECLAIM`).

Any step can fail, time out, or be retried. Retrying a send blindly can double-spend. If the token amount is smaller than fee plus commission, sweeping it loses money.

### How we solved it

`ProcessPayment` is a Temporal workflow with a 25-minute timeout.

- Native-coin payments are swept directly to the hot wallet.
- Token payments run delegate → sleep 30s → collect → sleep 30s → reclaim.
- Dust token deposits are skipped when amount is below fee plus commission.
- Withdrawal sends use one attempt. Hash updates after a successful send retry more times, because the dangerous action is the send, not the bookkeeping.
- Withdrawal workflow IDs are deterministic: `{coin}-{receiver}-Withdrawal-{id}`. Conflict policy is `USE_EXISTING`, so a second approve does not start a second payout.
- EVM token sends pass the withdrawal ID as an idempotency key. The chain API stores idempotency records in Redis for 7 days.

The gateway classifies the resulting chain transactions as `DEPOSIT`, `DELEGATE`, `COLLECT`, and `RECLAIM`. Collection is what later credits the shop ledger.

If automatic collection fails, support can start a troubleshoot workflow after a minimum wait. That workflow inspects remaining balances and retries the sweep.

**Meeting line:** receiving a token is not the same as owning it. Collection is a durable multi-transaction workflow, not a single transfer.

---

## 8. Challenge: merchant balance is a ledger, not a wallet

### The problem

Merchants see a shop balance and withdraw from it. Customers paid many different deposit addresses. Those funds were later swept to network hot wallets. The merchant balance cannot be “the sum of on-chain wallets”.

### Why it is hard

A shop can receive USDT on Tron and withdraw USDT on Tron, while the actual coins sit in a hot wallet. Fees, commissions, affiliate rewards, refunds, and failed withdrawals all change what the merchant can spend. Concurrent deposits and withdrawals can double-credit or overdraw if updates are not serialized.

### How we solved it

Shop balance is the sum of `InternalTransaction` rows: deposits, withdrawals, affiliate credits, and related types.

Settlement is incremental:

1. Lock the payment with `select_for_update`.
2. Sum confirmed deposits.
3. Subtract already credited ledger amounts.
4. Credit only the remainder.
5. Write affiliate rewards from commission.

Withdrawal approval also uses `select_for_update`, re-checks hot-wallet balance, then starts the chain withdrawal workflow.

Auto-withdraw is allowed only when the shop enabled it and the amount is below `HOTWALLET_AUTOWITHDRAW_LIMIT` (default 5000 USD equivalent). Larger payouts stay in manual approval.

`ShopWallet` is a whitelist of payout addresses, not the merchant’s custodial wallet.

**Meeting line:** customers pay deposit addresses. Merchants spend a ledger. Hot wallets are the treasury that connects the two.

---

## 9. Challenge: exchange and compliance APIs are too slow for HTTP requests

### The problem

Conversions, KYT, KYC, and fiat on-ramps depend on third parties. HTX order placement and withdrawal confirmation can take minutes. Crystal risk scores are often not ready on the first call. Sumsub and Changelly call us back later.

### Why it is hard

If the gateway called these APIs inside a web request:

- checkout and merchant APIs would time out
- a retry could place a second market order or a second withdrawal
- a provider outage would take down payment creation

### How we solved it

The gateway enqueues work. Dedicated requestors do the waiting.

```text
gateway  --RabbitMQ-->  htx-requestor / crystal-requestor / ...
                              |
                              v
                         provider API
                              |
                              v
gateway-requestor  --HTTP-->  gateway-private
```

Concrete patterns:

- HTX conversion waits `ORDER_DELAY`, then `WITHDRAW_DELAY`, then polls withdrawal status up to 10 times with `VERIFY_DELAY`.
- Crystal KYT retries pending scores with `KYT_RETRY_DELAY` up to `MAX_KYT_RETRY`. Ready or failed results are written back to the gateway.
- Risk scores are scaled by `CRYSTAL_RISK_DECIMAL` so the gateway can store them as integers. Deposits above `KYT_MAX_ACCEPTABLE_RISK_SCORE` (default 0.3) reject the payment.
- After a successful exchange trade, a failure to enqueue the gateway update must not retry the trade. The requestor treats “trade succeeded, notify failed” as a separate incident.
- Duplicate transaction hashes are treated as already applied. The gateway unique constraint on `transaction_hash` is the last line of defense.

Exchange API keys live in `htx-api`, `changelly-api`, and `crystal-api`. The public and merchant gateway processes do not hold those secrets.

**Meeting line:** the web process accepts intent. Workers absorb provider latency, retries, and partial failure.

---

## 10. Challenge: fiat on-ramp is a second payment system

### The problem

Some customers pay with card or bank through Changelly providers such as Banxa, MoonPay, Transak, Wert, and Kado. The merchant still expects a crypto settlement, usually USDT on a chosen network.

### Why it is hard

Fiat payments have provider-specific fees, country availability, and asynchronous status. A webhook or poll can arrive twice. Completing the same fiat order twice would credit the shop twice.

### How we solved it

`FiatPayment` stores the external order and polls or receives status updates. `extract_external_status` runs in a transaction and only advances a payment that is still `PENDING`. On `COMPLETE`, it writes one ledger deposit. Later duplicate updates are ignored because the payment is no longer pending.

Fiat availability is refreshed on a schedule, because provider coverage changes by country and currency.

Inbound provider callbacks are isolated in `callback-api`. Sumsub KYC webhooks are verified with `X-Payload-Digest` before they are queued to the gateway.

**Meeting line:** fiat is accepted as an external state machine. Internal credit happens once, when that machine first reaches a terminal success state.

---

## 11. Challenge: merchant webhooks must be authentic and isolated

### The problem

Merchants need to know when a payment changes status. Their servers can be down, slow, or return errors. A forged webhook could mark an unpaid order as paid on the merchant side.

### Why it is hard

Webhook delivery is a side effect of payment state. If the gateway posted to merchant URLs inside `Payment.save()`, a slow merchant endpoint would block payment processing. If webhooks were unsigned, anyone could fake a completion event.

### How we solved it

On payment save, the gateway publishes a hook message unless the shop has no webhook URL or the payment is mock.

`hooker` then:

1. Signs the JSON body with the shop `hmac_secret`.
2. Sends `X-Signature` using HMAC.
3. Retries a small number of times with a delay.
4. Records the final HTTP status in the `Hook` table through the gateway.

Merchant servers are expected to recompute the HMAC and compare it. Delivery is isolated from checkout latency. The audit row is what support uses when a merchant says “we never got the callback”.

**Meeting line:** payment state changes in our database first. Merchant notification is an asynchronous, signed, retried side effect.

---

## 12. Challenge: one API cannot safely serve checkout, merchants, support, and workers

### The problem

The same business objects are used by anonymous customers, merchant dashboards, support staff, Django admin, login, OpenAPI docs, and internal workers. Those audiences need different routes, auth, rate limits, and cookie rules.

### Why it is hard

If public checkout and private worker APIs shared one process and one URL map:

- a checkout bug or traffic spike could affect settlement
- worker endpoints would sit on the public internet
- session cookies and anonymous payment creation would mix
- rate limits could not be tuned per audience

### How we solved it

The gateway image is deployed many times with `GATEWAY_TYPE`:

| Process | Audience | Why it is separate |
|---|---|---|
| `PUBLIC` | Checkout and embeds | Anonymous payment create/read |
| `MERCHANT` | Merchant panel and shop API tokens | Shop-scoped business operations |
| `SUPPORT` | Support panel | Moderation, KYC, payment resolution |
| `AUTH` | Login, 2FA, Google OAuth, Turnstile | Session issuance |
| `ADMIN` | Django admin | Operator tools |
| `DOC` | Swagger / Redoc | Merchant API documentation |
| `PRIVATE` | Schedulers, Temporal, requestors | Chain posts, KYT updates, expiry jobs |

Rate limits are scoped: public, merchant, and support. Merchant withdrawals can require an approved shop IP. Support actions can require support-group IPs. Sensitive merchant actions require OTP. Session cookies use a shared parent domain so auth and merchant apps can cooperate without putting login on the public payment API.

Frontends are split the same way: merchant, support, checkout, and embeds. Embeds is allowed to be framed by third-party sites. The other apps are not.

**Meeting line:** we scale and lock down by audience. The code is shared. The attack surface is not.

---

## 13. Challenge: checkout UX has to survive wallets, QR scanners, and impatient retries

### The problem

The customer leaves our page, opens a wallet, scans a QR code, and comes back later. They may also double-click “pay”, choose the wrong network, or scan a token QR that some wallets interpret as a transfer to the token contract.

### Why it is hard

Payment creation is not idempotent. A second POST can create a second payment attempt against business rules that expect one payment per invoice. A QR code that includes a token contract as the recipient can lose funds. A countdown that expires the payment in the browser can disagree with the server.

### How we solved it

- Invoice payment creation is guarded in the UI against double submit.
- Native coins use amount-carrying URIs: BIP-21, EIP-681, TON, and similar. Tokens use the plain deposit address, so wallets do not send to the contract.
- Status polling continues in the background every 5 seconds and stops on a terminal status.
- The UI understands the full status set, including underpay, overpay, multiple, delayed, and resolved.
- Amount math on the result screen uses integer micro-units, not floating point.
- Subscriptions, donations, POS, invoices, and fiat each have their own checkout entry, but they all land on the same payment status page.

**Meeting line:** the checkout page is a status viewer for an on-chain process. It does not decide that a payment is complete.

---

## 14. Challenge: keys, secrets, and browser security

### The problem

The system holds deposit-wallet keys, hot-wallet material, exchange keys, webhook secrets, and session cookies. Frontends are static SPAs that must call several APIs without becoming an XSS or clickjacking target.

### Why it is hard

A leaked deposit key lets an attacker sweep a payment. A leaked hot-wallet key is a treasury incident. A missing CSP header on an SPA route can undo the rest of the header policy. Embeds must be iframeable; merchant and support must not.

### How we solved it

- Chain services encrypt wallet material with `ENCRYPTION_SECRET`. A separate decryptor exists for operational recovery.
- Exchange credentials stay in provider adapter services.
- Merchant webhooks are HMAC-signed per shop.
- Auth uses email verification, TOTP, optional Google OAuth, Turnstile, and phone OTP.
- Frontend nginx images set HSTS, CSP, frame ancestors, and related headers. `add_header_inherit merge` is required so SPA routes do not drop server-level headers.
- CSP environment values are validated at container start. A bad policy fails the pod instead of serving an injectable header.
- Release images are smoke-tested for those headers before publish.
- Embeds is the only frontend built with open frame ancestors.

**Meeting line:** custody, provider credentials, and browser policy are separated. A frontend compromise should not yield hot-wallet keys or exchange credentials.

---

## 15. Challenge: keeping a large monorepo releasable

### The problem

The repo contains Django services, Go chain APIs, Temporal workers, four frontends, nginx runtimes, and many Docker images. A change in one service can break a payment path that crosses five processes.

### Why it is hard

Without a shared build graph, each service invents its own image, tag, and publish path. Frontend images can ship without the security headers the runtime depends on. Local development cannot start 40 containers for every change.

### How we solved it

- Moon is the CI and release orchestrator. Each service has `docker` and `publish` tasks.
- Nx is the day-to-day frontend workspace.
- Compose profiles let developers start `basic`, `full`, or one chain (`eth`, `bnb`, `trx`, `ton`) without the whole platform.
- Frontend and static images share a pinned nginx runtime and a smoke test that checks headers, SPA fallback, and that the default nginx page is not being served.
- Production and stage are deployed on Kubernetes with Argo. Helm supplies runtime CSP and origin settings so policy can be rolled back without rebuilding the app.

**Meeting line:** the monorepo is the source of truth. Images are the deployable unit. Profiles and smoke tests keep local work and releases from requiring the entire platform every time.

---

## 16. End-to-end payment path

This is the story to walk through in the meeting.

1. Merchant creates an invoice in USDT.
2. Customer opens checkout, chooses `USDTTRC20`, and a payment is created.
3. Gateway generates a Tron deposit wallet, freezes the quote, starts the 20-minute window, and writes the Redis payment snapshot.
4. Customer sends USDT to that address.
5. TRX Temporal indexer sees the transfer, stores it in the chain DB, matches it to the pending payment, and posts a `DEPOSIT` to the private gateway.
6. Crystal scores the deposit. High risk rejects the payment.
7. Temporal funds the deposit address with TRX, collects USDT to the hot wallet, and reclaims leftover TRX.
8. Gateway records `COLLECT`, credits the shop ledger minus fee and commission, and sets the payment status.
9. Hooker signs and delivers the merchant webhook.
10. Merchant later withdraws from the ledger. Approval checks balance and hot-wallet funds, then Temporal sends from the hot wallet.

If the customer underpays, pays twice, or pays late, steps 5–9 still happen, but the status becomes an anomaly instead of `COMPLETED`. Support can resolve it.

---

## 17. Suggested meeting agenda

| Time | Topic | Point to land |
|---|---|---|
| 5 min | Product and money flow | Customers pay addresses. Merchants spend a ledger. |
| 10 min | Why the architecture is split | Audience isolation, chain isolation, provider isolation. |
| 10 min | Payment anomalies and pricing | Quotes are frozen. Outcomes are explicit. |
| 10 min | Multi-chain indexing and collection | Token deposits need a gas workflow. Temporal makes that durable. |
| 10 min | Ledger, KYT, webhooks, withdrawals | Credit once, notify asynchronously, pay out from hot wallets. |
| 5 min | Security and operations | Keys, CSP, compose profiles, Kubernetes. |

---

## 18. Short answers for likely questions

**Why not one shared deposit address per shop?**  
Because two customers could pay at the same time, and a late transfer could be credited to the wrong invoice.

**Why Temporal instead of cron plus retries in Python?**  
Collection and withdrawal are multi-step, long-running, and must survive process restarts. Temporal keeps workflow state, timeouts, and child workflows.

**Why integer amounts?**  
Crypto decimals and fee math are not safe in binary floating point. The database stores smallest units. Display layers convert with the coin’s decimals.

**Why is USDT not one balance?**  
USDT on Tron and USDT on Ethereum are different assets on different networks. The ledger keeps them separate.

**Why can a payment be completed on chain and still not be `COMPLETED`?**  
Because the customer may have underpaid, overpaid, paid twice, or paid late. Funds can still be collected. The status tells the merchant what actually happened.

**Why does checkout poll instead of using only webhooks?**  
The customer is watching the payment page. Merchant webhooks are for the merchant’s server, not for the payer’s browser.

---

## 19. Closing statement

The core engineering problem in this project is not “accept crypto”. It is to turn irreversible, messy, multi-chain transfers into merchant balances that are attributable, priced, risk-checked, collectable, withdrawable, and explainable.

The solutions that carry that load are:

- unique deposit wallets and explicit payment statuses
- integer money and per-network currencies
- Go indexers plus Temporal collection workflows
- a shop ledger separate from hot wallets
- RabbitMQ workers for slow providers
- signed asynchronous merchant webhooks
- one gateway codebase deployed as isolated audience processes
