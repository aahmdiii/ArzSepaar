# مستند معماری فنی و تجاری پلتفرم پرداخت B2B مبتنی بر بلاکچین

> این مستند بر اساس بررسی مستقیم سورس‌کد تهیه شده است. در تمام بخش‌ها از اصطلاحات عمومی (Platform، Business/Shop، Employee، Payment، Wallet) استفاده شده و هیچ نام تجاری یا نام اصلی پروژه ذکر نشده است. هر ادعا با مسیر فایل و نام Class/Model مرتبط مستند شده است. سطح بررسی: **Moderate-Level Code Review**.

---

## Executive Summary

سیستم یک پلتفرم B2B پرداخت کریپتو است که به کسب‌وکارها (Business/Shop) امکان می‌دهد پرداخت‌هایی (Invoice، POS، Donation، Subscription) ایجاد کنند، آن‌ها را از طریق آدرس‌های کیف پول اختصاصی روی چند شبکه بلاکچینی دریافت کنند، و موجودی حاصل را — که به‌صورت یک **Ledger تک‌ارزی append-only** نگهداری می‌شود، نه یک فیلد Balance ذخیره‌شده — به آدرس دلخواه برداشت کنند. معماری از دو بخش اصلی تشکیل شده: یک **مونولیت Django/DRF** به نام داخلی Gateway که تمام منطق کسب‌وکار (Payment، Withdrawal، Commission، Ledger) را در قالب متدهای Model پیاده‌سازی کرده، و چند **میکروسرویس Go** (برای EVM و TON) که مسئول تعامل مستقیم با بلاکچین (تولید کیف پول، اسکن بلاک، ارسال تراکنش) هستند و از طریق موتور Workflow به نام **Temporal** زمان‌بندی و هماهنگ می‌شوند.

نکات کلیدی که باید از ابتدا روشن شوند:
- دارایی‌ها مستقیماً به یک "کیف پول کسب‌وکار" منتقل نمی‌شوند؛ هر Payment یک آدرس تک‌مصرف تازه دریافت می‌کند و وارد سیستم حسابداری داخلی پلتفرم می‌شود (مدل Custodial).
- تأیید نهایی تراکنش براساس تعداد Confirmation به‌صورت صریح در کد Django دنبال نشد؛ فیلد `min_confirmation` تعریف شده اما مصرف‌کننده‌ی آن در لایه بررسی‌شده پیدا نشد (**Not Found / Inferred**).
- تشخیص تراکنش ورودی از طریق **Polling/Block-Scanning** انجام می‌شود، نه WebSocket یا Event Subscription.

---

## ۱. Business Overview

### پلتفرم چه مسئله‌ای را حل می‌کند؟
پلتفرم به کسب‌وکارها (Business/Shop) زیرساخت دریافت پرداخت ارز دیجیتال (Invoice، POS، Donation Link، Subscription) و مدیریت موجودی حاصل از آن را می‌دهد، بدون این‌که خود کسب‌وکار نیاز به ساخت و نگهداری زیرساخت بلاکچین (Wallet، Node، Scanner) داشته باشد.

### مشتریان اصلی
واحد اصلی تجاری **`Shop`** است (`core/models.py:1675`) — یک کسب‌وکار با `owner` (کاربر مالک) و `members` (کارکنان با سطح دسترسی مجزا به‌ازای هر ماژول، مدل `Member` در `core/models.py:2304`). هیچ مدل مجزایی برای "Employee به‌عنوان دریافت‌کننده‌ی حقوق" یافت نشد — Employeeها در این کد صرفاً **کاربران داخلی Shop با نقش و سطح دسترسی** هستند (`PermissionType` روی فیلدهای `wallet`, `payments_tools`, `transactions`, `analytics`, `affiliate_programs`, `shop_settings`)، نه گیرنده‌ی خارجی پرداخت. **توضیح اختلاف با فرض اولیه**: مدل کسب‌وکار پیشنهادی در خواست اولیه («پرداخت به کارکنان») در سورس‌کد به این شکل دقیق پیدا نشد؛ آنچه واقعاً پیاده‌سازی شده یک **درگاه دریافت پرداخت B2B/B2C برای کسب‌وکار** (Invoice/POS/Donation/Subscription) است، نه سیستم Payroll. اگر جریان Payroll در ماژول دیگری از ریپو وجود دارد که بررسی نشده، باید جداگانه راستی‌آزمایی شود (**Open Question**).

### فرایند ایجاد و مدیریت پرداخت‌ها
کسب‌وکار ابتدا یک `Invoice`/`DonationLink`/`PosLink`/`Subscription` می‌سازد (همگی فرزند `PreliminaryTransaction`، `core/models.py:2492` به بعد) و سپس کاربر نهایی (پرداخت‌کننده) با فراخوانی endpoint مربوطه (مثلاً `/invoices/<pk>/payments`) یک رکورد `Payment` می‌سازد.

### پول از کجا وارد سیستم می‌شود؟
از طریق واریز روی یک آدرس بلاکچینی که به‌صورت اختصاصی برای همان `Payment` تولید می‌شود (نه آدرس ثابت کسب‌وکار).

### پس از دریافت پول چه اتفاقی برای موجودی Business می‌افتد؟
هیچ فیلد `balance` مستقیمی روی `Shop` وجود ندارد. در عوض، با تأیید پرداخت یک رکورد `InternalTransaction` از نوع Deposit ایجاد می‌شود (`Payment.extract_internal_transactions`, `core/models.py:~3929`) و موجودی قابل برداشت در لحظه‌ی درخواست، با Aggregation روی این Ledger محاسبه می‌شود (`Shop.balance()`, `core/models.py:~1963`).

### Business چگونه برداشت می‌کند؟
از طریق `Withdrawal` (`merchant/views.py:943`) به یک آدرس از پیش ثبت‌شده در `ShopWallet`.

### مدل درآمدزایی و کمیسیون
درآمد پلتفرم از `Shop.commission_rate` (فیلد Decimal، پیش‌فرض ۰.۰۱ یعنی ۱٪) می‌آید که به‌ازای هر `TransactionRequest` (پدر مشترک Payment/Withdrawal) در فیلدهای `commission`/`fee`/`extra_fee` snapshot می‌شود.

### جریان کلی پول (نمای ساده)

```mermaid
flowchart LR
    A[Customer/Payer] -->|واریز کریپتو| B(آدرس کیف پول اختصاصی Payment)
    B -->|Block Scanning توسط سرویس Go| C[Transaction ثبت در DB]
    C -->|match با آدرس+ارز| D[Payment.status بروزرسانی]
    D -->|در صورت تایید| E[InternalTransaction Deposit ثبت می‌شود]
    E --> F[(Ledger / Shop Balance محاسبه‌شده)]
    F -->|درخواست Withdrawal| G[بررسی موجودی + تایید دستی/خودکار]
    G -->|Temporal Workflow| H[امضا و ارسال تراکنش خروجی]
    H --> I[آدرس مقصد دلخواه Business]
    D -.->|کسر Commission/Fee| J[(درآمد پلتفرم - محاسبه‌ای، نه جدول مجزا)]
```

---

## ۲. Technical Architecture

### زبان‌ها و Frameworkهای اصلی
| لایه | زبان | Framework |
|---|---|---|
| Backend اصلی (Gateway) | Python 3.13 | Django ≥4.2.2، Django REST Framework ≥3.14 |
| میکروسرویس بلاکچین EVM | Go 1.25.4 | Fiber v2، go-ethereum |
| میکروسرویس بلاکچین TON | Go 1.25.4 | Fiber v2، tonutils-go |
| هماهنگ‌سازی Background Jobها | Go (Temporal SDK) | Temporal Workflow Engine |
| Frontend | TypeScript/React 18.2 | Nx Monorepo، MUI 5، Redux Toolkit، React Query، Vite |

### ساختار Repository (سطح بالا)
- `backend/srvs/` — مجموعه سرویس‌های Django (`gateway` هسته‌ی اصلی API عمومی/مرچنت/پشتیبانی/ادمین، به‌علاوه `address_api`, `binance_api/requestor`, `blockchain_api`, `callback_api`, `changelly_api`, `crystal_api/requestor`, `detector`, `extractor`, `gateway_requestor`, `hooker`, `htx_api/requestor`, `scheduler`, `static_api`, `telegram_bot`, `ton_detector`)
- `backend/clients/`, `backend/libs/` — SDK/کلاینت‌های اشتراکی (blockchains قدیمی، cipher، coinmarketcap، httpclient، kyc، rabbit، redis، ...)
- `apps/backend/evm/` — میکروسرویس Go برای شبکه‌های EVM و Tron (یک باینری، دیپلوی جدا به‌ازای هر Native Coin)
- `apps/backend/ton/` — میکروسرویس Go مستقل برای TON
- `apps/temporal/` — Schedulerها و Workerهای Temporal برای EVM/TON/General
- `frontend/apps/{checkout,merchant,support,embeds}` — چهار اپ React مجزا
- `api/` — OpenAPI Specs (`evm.yml`, `ton.yml`) و gRPC proto (`pb/ton.proto`)
- `decryptor/` — ابزار مستقل مرتبط با رمزگشایی کلید کیف پول
- `nginx/`, `compose.yml` — زیرساخت Deployment

### Dependencyهای کلیدی (مستقیم در منطق تجاری)
| کتابخانه | نقش |
|---|---|
| `django`, `djangorestframework`, `drf-spectacular` | هسته‌ی API و مستندسازی OpenAPI |
| `django-allauth`, `django-allauth-2fa`, `django-otp` | Authentication و 2FA |
| `django-ratelimit`, `django-turnstile` | محدودسازی نرخ درخواست و CAPTCHA |
| `web3==7.12.0`, `tronpy`, `xrpl-py`, `bitcoinlib`/`bitcash`, `py-crypto-hd-wallet`, `pytoniq`/`tonsdk` | SDKهای ارتباط با شبکه‌های بلاکچین مختلف (در لایه Python؛ بخشی legacy) |
| `pika`, `kombu`, `amqp` | مصرف‌کننده‌ی صف پیام RabbitMQ (جایگزین Celery) |
| `psycopg2-binary` | درایور PostgreSQL |
| `grpcio`, `grpcio-tools`, `protobuf` | ارتباط gRPC با سرویس‌های Go |
| `binance-connector`, `twilio`, `python-telegram-bot` | یکپارچگی با سرویس‌های خارجی |
| `go-ethereum`, `gotron-sdk`, `tonutils-go` (Go) | ارتباط مستقیم با نودهای بلاکچین در میکروسرویس‌های Go |
| `go.temporal.io/sdk` | موتور Workflow/Scheduler |
| `jackc/pgx/v5`, `go-redis/v9` (Go) | درایور Postgres و Redis در سرویس‌های Go |
| `gofiber/fiber/v2` | HTTP Framework سرویس‌های Go |

**Dependencyهای عمدتاً Transitive/زیرساختی**: `cryptography`, `bcrypt`, `pytz`, `psutil`, `pyyaml`, `uvicorn`/`starlette` (احتمالاً بلااستفاده کنار WSGI)، `go.opentelemetry.io/*` (tracing)، `go.uber.org/zap` (لاگینگ)، `stretchr/testify` (تست).

### دیتابیس‌ها
- **PostgreSQL** — دیتابیس اصلی Django به‌علاوه دیتابیس‌های مجزا به‌ازای هر میکروسرویس بلاکچین (`eth-db`, `ton-db`, `trx-db`) و یک دیتابیس اختصاصی برای Temporal.
- **Redis** — کش/Session.
- **RabbitMQ** — Message Broker برای مصرف‌کننده‌های سفارشی (نه Celery).

### Background Jobs
دو مکانیزم مجزا:
1. مصرف‌کننده‌های سفارشی RabbitMQ (`*_requestor` سرویس‌ها).
2. **Temporal Workflows** به‌عنوان موتور اصلی Scheduling در لایه‌ی Go (اسکن بلاک، پردازش پرداخت دسته‌ای، Withdrawal).

### سرویس‌های خارجی شناسایی‌شده
Sumsub (KYC)، Crystal Intelligence (KYT/AML)، Binance و HTX (صرافی)، Changelly (تبدیل ارز)، CoinMarketCap و LiveCoinWatch (قیمت لحظه‌ای)، Twilio (SMS)، Telegram Bot API، Cloudflare Turnstile (CAPTCHA). **هیچ ابزار APM/Monitoring مثل Sentry یافت نشد (Not Found).**

### لایه API
REST روی DRF با مستندسازی `drf-spectacular`؛ Authentication عمدتاً Session-based + Token برای مرچنت (`ShopTokenAuthentication`)؛ **JWT یافت نشد (Not Found)**؛ Versioning از طریق Deployment مجزا (gateway-public/merchant/support/admin) نه URL-path.

---

## ۳. Blockchain Architecture & Node Infrastructure

### اتصال به شبکه‌ها
هر شبکه یک سرویس Go مستقل دارد:
- **Ethereum/BSC**: `apps/backend/evm/internal/blockchain/ethereum/ethereum.go` — با `go-ethereum`'s `ethclient.Dial(url)` (اتصال جدید در هر فراخوانی، نه Connection Pool).
- **Tron**: `apps/backend/evm/internal/blockchain/tron/tron.go` — با `gotron-sdk` روی gRPC.
- **TON**: `apps/backend/ton/internal/blockchain/blockchain.go` — با `tonutils-go` (`liteclient.ConnectionPool`).

### RPC: نود اختصاصی یا Provider خارجی؟
آدرس RPC صرفاً از طریق متغیر محیطی (`RPC_URL`, `ETHEREUM_RPC_URL`, `BNB_RPC_URL`, `TRON_RPC_URL`, `TON_GRPC_URL`) تزریق می‌شود. **در خود Repository هیچ نود self-hosted (geth/erigon) و هیچ نام Provider تجاری (مثل Infura/Alchemy) یافت نشد** — یعنی این انتخاب در لایه Deployment/`.env` انجام می‌شود و از کد قابل تشخیص نیست (**Inferred / Open Question**). سرویس Tron از یک `ApiKey` اختیاری پشتیبانی می‌کند که با سرویس‌هایی مانند TronGrid سازگار است.

**تفاوت مفهومی (برای شفافیت گزارش):**
- **Blockchain Node**: نرم‌افزاری که وضعیت کامل یا سبک زنجیره را نگه می‌دارد و امکان Query/Broadcast می‌دهد.
- **RPC Provider**: سرویسی که دسترسی به یک Node (خودش یا میزبانی‌شده) را از طریق API به بیرون عرضه می‌کند.
- **Blockchain Explorer**: رابط/API برای مرور انسانی تراکنش‌ها و بلاک‌ها (در این Repo استفاده‌ی مستقیم یافت نشد).
- **Indexer**: سرویسی که داده‌ی Chain را از قبل پردازش و قابل Query سریع می‌کند؛ در این پروژه چنین سرویس خارجی یافت نشد — خود Workflowهای Temporal نقش یک Indexer داخلی ساده (Block Scanner) را ایفا می‌کنند.
- **Wallet Provider**: سرویس تولید/نگهداری کیف پول؛ در این پروژه داخلی (در همان سرویس‌های Go) پیاده‌سازی شده، نه بیرون‌سپاری‌شده.

### نحوه‌ی تشخیص تراکنش ورودی — Polling/Block Scanning
هیچ WebSocket یا Event Subscription (`SubscribeNewHead`) یافت نشد. به جای آن:
- یک Scheduler Temporal (`apps/temporal/evm/scheduler/block/cmd/main.go`) به‌صورت دوره‌ای Workflow به نام `IndexWalletTransactionsWorkflow` را فعال می‌کند.
- این Workflow محدوده‌ی بلاک جدید را محاسبه کرده (حداکثر ۵۰ بلاک در هر اجرا) و یک Child Workflow به نام `IndexBlockWorkflow` اجرا می‌کند که بلاک‌به‌بلاک تراکنش‌ها را با لیست آدرس‌های Wallet مطابقت می‌دهد و در صورت تطبیق، رکورد `Transaction` می‌سازد.
- هر بلاک تا ۶ بار Retry می‌شود (`maximumAttempts: 6`) با تأخیر ۳۰ ثانیه‌ای.

### Failover
هیچ مکانیزم صریح Failover بین چند RPC Endpoint یافت نشد؛ تحمل خطا عمدتاً از طریق Retry Policy داخلی Temporal تأمین می‌شود، نه Multi-Provider.

### Confirmation
فیلد `min_confirmation` (پیش‌فرض ۱۰) روی مدل شبکه در Django تعریف شده (`core/models.py:1343`) اما **مصرف‌کننده‌ی فعال این فیلد در کد بررسی‌شده پیدا نشد** — یعنی منطق واقعی شمارش Confirmation یا در لایه Go (که عمق کامل آن بررسی نشده) پیاده‌سازی شده یا **Partially Implemented** است. وضعیت `CONFIRMING` روی `Payment`/`Withdrawal` وجود دارد اما گیت دقیق آن نامشخص باقی ماند (**Open Question برای بررسی عمیق‌تر لایه Go**).

---

## ۴. Payment Lifecycle

### ۱. ایجاد Payment Request
نقطه ورود: `PaymentViewSet` در `backend/srvs/gateway/public/views.py` (مسیرهایی مانند `/invoices/<pk>/payments`، POS، Donation، Subscription). سریالایزرهای مرتبط مانند `InvoiceGeneratePaymentSerializer` ورودی حداقلی (`currency`، و برای Donation `amount`+`currency`) را می‌گیرند. منطق واقعی محاسبه‌ی مبلغ، نرخ، fee/commission و due date در `Payment.save()` (`core/models.py:~3660`) قرار دارد.

### ۲. تخصیص آدرس Wallet
در همان `Payment.save()`: `self.wallet = currency.network.get_wallet()` که `Network.get_wallet()` (`core/models.py:1460`) یک کیف پول کاملاً تازه از طریق سرویس Go (`blockchain_client.post_wallet()`) می‌سازد. **هیچ Pool آدرس از پیش تولیدشده یا منطق استفاده‌ی مجدد یافت نشد** — هر Payment دقیقاً یک Wallet اختصاصی دارد.

تولید کلید: در لایه‌ی Go، برای ETH/BNB با `crypto.GenerateKey()` و برای Tron با `keys.GenerateKey()` — یعنی **هر آدرس یک جفت‌کلید کاملاً مستقل است، نه مشتق‌شده از یک HD Wallet با Derivation Path مشترک**. تنها استثنا TON است که از `wallet.NewSeed()` + `wallet.FromSeed(...)` استفاده می‌کند (هر کیف‌پول یک Seed جدا، نه یک ریشه‌ی HD مشترک با مسیر اشتقاق).

### ۳. تشخیص پرداخت
توسط همان Block Scanning بخش قبل، و در سمت Django توسط `Payment.extract_transactions()` که با فراخوانی `blockchain_client.get_transactions(wallet.address)` تراکنش‌های مرتبط را می‌گیرد.

### ۴. تطبیق تراکنش با Payment
معیار تطبیق: **آدرس Wallet + نام Currency (که شامل شبکه هم می‌شود)** — نه مبلغ:
```python
deposit_condition = self.wallet.address == tx["receiver"] and self.currency.name == tx["currency"]
```
جلوگیری از اتصال یک تراکنش به چند Payment: چون هر Payment آدرس اختصاصی خودش را دارد، تداخل عملاً منتفی است؛ علاوه بر این `Transaction.transaction_hash` دارای `unique=True` است و از درج دوباره جلوگیری می‌کند.

### ۵. تأیید پرداخت
بررسی تطابق مبلغ در `update_status()` انجام می‌شود (نه در مرحله‌ی Matching). مرحله‌ی قطعی‌سازی مالی `Payment.extract_internal_transactions()` است که به‌صورت atomic (`@db_transaction.atomic` + `select_for_update`) رکورد `InternalTransaction` می‌سازد و `confirmed_at` را ثبت می‌کند.

### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Customer
    participant API as Gateway API (Django)
    participant DB as PostgreSQL
    participant GO as Blockchain Service (Go)
    participant BC as Blockchain Node/RPC

    C->>API: POST /invoices/{id}/payments (currency)
    API->>DB: Payment.save() - محاسبه amount/fee/commission
    API->>GO: post_wallet() برای شبکه انتخابی
    GO->>GO: GenerateKey() / FromSeed()
    GO-->>API: آدرس اختصاصی جدید
    API->>DB: ذخیره Wallet + Payment.wallet
    C->>BC: واریز کریپتو به آدرس
    loop هر N ثانیه (Temporal Schedule)
        GO->>BC: دریافت بلاک‌های جدید (Polling)
        GO->>DB: تطبیق آدرس‌ها، ثبت Transaction
    end
    API->>DB: extract_transactions() - تطبیق آدرس+ارز
    API->>DB: update_status() - مقایسه مبلغ دریافتی/موردانتظار
    API->>DB: extract_internal_transactions() [Atomic + select_for_update]
    DB-->>API: InternalTransaction (Deposit) + confirmed_at
    API-->>C: وضعیت نهایی Payment
```

---

## ۵. Payment Status & Reconciliation

### State Machine
**`Payment.Status`**: `PENDING → CONFIRMING → COMPLETED` (مسیر موفق)، به‌علاوه شاخه‌های `EXPIRED`, `REJECTED`, `DELAYED`, `UNDERPAID`, `OVERPAID`, `MULTIPLE`, `RESOLVED`.
**`Withdrawal.Status`**: `APPROVING → PENDING → CONFIRMING → COMPLETED`، به‌علاوه `DISAPPROVED`, `FAILED`, `REFUNDED`.

### جدول سناریوها

| سناریو | تشخیص در کد | تأثیر بر وضعیت | نیاز به بررسی دستی | تأثیر بر موجودی Business |
|---|---|---|---|---|
| پرداخت کامل | `received_amount ≈ amount` در `update_status()` | → `COMPLETED` | خیر | Deposit کامل ثبت می‌شود |
| Underpayment | `received_amount < amount - threshold` | → `UNDERPAID` | عمدتاً بله (نیاز به تصمیم دستی برای تکمیل/رد) | Deposit به مبلغ واقعی دریافتی (طبق منطق موجود) |
| Overpayment | `received_amount > amount + threshold` | → `OVERPAID` | معمولاً بله | مازاد نیاز به رسیدگی |
| چند تراکنش مجزا (Partial) | `deposit_count > 1` | → `MULTIPLE` | بله | جمع واریزی‌ها لحاظ می‌شود |
| پرداخت تکراری | `transaction_hash` unique؛ `extract_transactions` با `IntegrityError` آن را رد می‌کند؛ `Withdrawal.extract_transaction()` خطای صریح `DuplicateTransaction` می‌دهد | رد می‌شود | خیر (خودکار مسدود می‌شود) | بدون تأثیر |
| تراکنش Failed/Reverted | برای `Payment` **هیچ شاخه‌ی صریحی یافت نشد (Not Found)**؛ برای `Withdrawal` وضعیت `FAILED` و متد `fail()`/`refund()` وجود دارد | Withdrawal: → `FAILED`/`REFUNDED` | بله برای Withdrawal | مبلغ به Ledger بازگردانده می‌شود (`remove_initial_withdrawal`) |
| Pending/تأییدنشده | عدم وجود `confirmed_at` با وجود Deposit | → `CONFIRMING` | خیر (انتظار خودکار) | هنوز Deposit نهایی نشده |
| تأخیر در دریافت از Node | مدیریت در لایه Temporal با Retry/Sleep، نه در Django | بدون تغییر وضعیت Payment تا رسیدن داده | خیر | — |
| پرداخت به آدرس اشتباه | چون آدرس هر Payment یکتاست، "آدرس اشتباه" عملاً یعنی عدم تطبیق؛ منطق اختصاصی بازگشت وجه یافت نشد (**Not Found**) | باقی می‌ماند بدون تطبیق | بله (رسیدگی دستی احتمالی) | بدون تأثیر خودکار |
| شبکه اشتباه | فیلتر ضمنی از طریق `currency.name == tx["currency"]`؛ **وضعیت اختصاصی "Wrong Network" یافت نشد** | تراکنش نادیده گرفته می‌شود، نه Flag می‌شود | بله (در صورت کشف توسط پشتیبانی) | بدون تأثیر خودکار |
| Chain Reorganization | **هیچ منطق صریح تشخیص Reorg یافت نشد (Not Found)** | — | — | — |

---

## ۶. Wallet Management

- **ایجاد آدرس**: به‌ازای هر `Payment` یک Wallet تازه (`Network.get_wallet()` → سرویس Go → `GenerateKey()`/`FromSeed()`).
- **HD Wallet واقعی**: برای ETH/BNB/Tron یافت نشد — کلیدها مستقل تولید می‌شوند، نه با Derivation Path از یک ریشه مشترک. برای TON از الگوی Seed+Wallet Contract (V5R1) استفاده شده که باز هم هر Wallet Seed مستقل خودش را دارد.
- **ذخیره‌ی Private Key**: فیلد `Wallet.private_key` به‌صورت `TextField` در DB وجود دارد، اما رمزنگاری در سطح اپلیکیشن با RSA-OAEP/SHA-256 (`backend/libs/cipher`) پیش از ذخیره اعمال می‌شود (مقدار با پیشوند `ENCRYPTED:` مشخص می‌شود). دستورات مدیریتی مجزا (`encrypt_private_keys.py`, `decrypt_text.py`) برای رمزگشایی با کلید RSA operator (که در ریپو ذخیره نشده) وجود دارند. **هیچ KMS/HSM یافت نشد.**
- **مدل Custodial تأیید می‌شود**: دارایی مستقیماً به یک کیف‌پول کنترل‌شده توسط Business منتقل نمی‌شود؛ ابتدا به کیف‌پول تولیدشده توسط پلتفرم واریز می‌شود و موجودی Business صرفاً به‌صورت یک رکورد حسابداری داخلی (`InternalTransaction`) تخصیص می‌یابد. انتقال واقعی دارایی به آدرس دلخواه فقط در زمان Withdrawal رخ می‌دهد.
- **Gas Fee**: در لایه‌ی Go هنگام ساخت تراکنش (LegacyTx/DynamicFeeTx برای EVM) محاسبه می‌شود؛ جزئیات دقیق استراتژی Gas (مثلاً EIP-1559 fee bumping) در این بررسی سطحی عمیقاً دنبال نشد (**Partially Explored**).
- **Treasury/Hot Wallet**: ارجاعاتی به `hot_wallet` و `HOTWALLET_AUTOWITHDRAW_LIMIT` در کد یافت شد که نشان‌دهنده‌ی وجود یک کیف‌پول عملیاتی مرکزی (Hot Wallet) برای Withdrawalهای خودکار زیر سقف معین است.

---

## ۷. Network, Currency & Fees

### جدول شبکه‌ها و ارزهای پشتیبانی‌شده (از فیکسچر `core.network`/`core.coin`/`core.currency`)

| شبکه | Native Coin | توکن‌های پشتیبانی‌شده | استاندارد توکن | وضعیت |
|---|---|---|---|---|
| Ethereum | ETH | USDT, USDC, DAI | ERC20 | Implemented |
| BNB Smart Chain | BNB | USDT, USDC, BUSD, DAI | BEP20 | Implemented |
| Tron | TRX | USDT | TRC20 | Implemented |
| Bitcoin | BTC | — | — | Defined (پشتیبانی فعال سرویس بک‌اند مستقیماً دیده نشد) |
| Bitcoin Cash | BCH | — | — | Defined |
| Litecoin | LTC | — | — | Defined |
| Dogecoin | DOGE | — | — | Defined |
| Dash | DASH | — | — | Defined |
| Zcash | ZEC | — | — | Defined |
| Monero | XMR | — | — | `disable: true` → غیرفعال |
| Ripple | XRP | — | — | Defined |
| TON | TON | — | — | `popular: false`، سرویس Go مستقل دارد (Implemented در حد زیرساخت) |

توضیح: **Chain ID (EIP-155) در دیتابیس ذخیره نمی‌شود** — شبکه‌ها با یک کلید رشته‌ای داخلی (مثل `eth-api`) شناسایی می‌شوند. آدرس قرارداد توکن‌ها (مثل `0xdAC17F9...` برای USDT-ERC20) فقط در کانفیگ سرویس Go (`apps/backend/evm/internal/config/config.go`) هارد‌کد شده، نه در جدول دیتابیس.

### محاسبه و اعمال کارمزد
- **Network Fee**: روی `Transaction.fee` (مبلغ واقعی on-chain) ثبت می‌شود؛ جدا از `TransactionRequest.fee`.
- **Platform Fee/Commission**: از `Shop.commission_rate` مشتق و در لحظه‌ی ساخت/تأیید هر `TransactionRequest` به‌صورت snapshot در `commission`/`fee`/`extra_fee` ذخیره می‌شود.
- محل کسر: برای Withdrawal به‌صراحت در کد دیده شد — `amount - fee - commission` هنگام کسر از Ledger (`InternalTransaction.add_initial_withdraw`). برای Payment، کسر کارمزد از طریق محاسبه‌ی مبلغ خالص در `extract_internal_transactions()` انجام می‌شود، یعنی **کارمزد از مبلغ دریافتی/تسویه کسر می‌شود، نه از یک موجودی جداگانه‌ی Business**.
- فیلدهای `fee_paid_by_user`/`commission_paid_by_user` این امکان را می‌دهند که هزینه به پرداخت‌کننده منتقل شود یا توسط کسب‌وکار جذب شود.

---

## ۸. Settlement & Withdrawal

۱. موجودی قابل برداشت از طریق `Shop.balance(currency)` **به‌صورت Real-time و بر پایه‌ی Ledger** (نه یک فیلد ذخیره‌شده) محاسبه می‌شود — جمع Deposit منهای جمع Withdraw از `InternalTransaction`.
۲. **ایجاد درخواست**: از طریق `WithdrawalsViewSet` (`merchant/views.py:943`) با الزام OTP؛ یا `WithdrawalApiViewSet` با احراز هویت API Key.
۳. **اعتبارسنجی آدرس مقصد**: در حالت `check_shop_wallet=True`، آدرس باید از قبل به‌عنوان `ShopWallet` ثبت و تأیید شده باشد؛ در غیر این صورت، اعتبارسنجی عمومی فرمت آدرس در این مسیر بررسی‌شده یافت نشد.
۴. **تأیید دستی/خودکار**: اگر `shop.auto_withdraw` فعال و مبلغ زیر سقف `HOTWALLET_AUTOWITHDRAW_LIMIT` باشد، `approve()` به‌صورت خودکار فراخوانی می‌شود؛ در غیر این صورت تیم پشتیبانی مطلع می‌شود (`send_withdrawal_notification`) تا تأیید دستی انجام شود.
۵. **ساخت/امضا/ارسال تراکنش**: `approve()` موجودی Hot Wallet را دوباره زیر `select_for_update()` بررسی می‌کند و سپس `network_client.start_withdrawal_workflow(...)` را فراخوانی می‌کند که یک **Temporal Workflow** در سرویس Go راه می‌اندازد — یعنی ارسال on-chain **Asynchronous** است، نه مسدودکننده در مسیر API.
۶. **امضا**: کلید خصوصی (از DB رمزگشایی‌شده) در لایه Go مستقیماً برای `types.SignTx`/معادل آن استفاده می‌شود؛ کلید به‌صورت متن ساده در طول فراخوانی‌های داخلی منتقل می‌شود (نه HSM).
۷. **شکست تراکنش**: `Withdrawal.fail()` وضعیت را `FAILED` می‌کند؛ امکان `refund()` برای بازگرداندن مبلغ به Ledger وجود دارد.
۸. **جلوگیری از برداشت بیش از موجودی**: بررسی صریح `self.amount > shop.balance(currency)` که در صورت نقض، `InsufficientBalance` raise می‌کند؛ بلافاصله در زمان ایجاد Withdrawal، `add_initial_withdraw` مبلغ را از Ledger کسر می‌کند تا مانع Double-Withdraw هم‌زمان شود — همراه با `select_for_update` در `approve()` برای جلوگیری از Race Condition.

### انواع Balance
در این سیستم فقط یک مفهوم «موجودی محاسبه‌شده» (`Shop.balance(currency)`) و «موجودی Affiliate» (`affiliate_balance()`) دیده شد. **تفکیک صریح Total/Available/Pending/Locked/Withdrawable به‌عنوان فیلدهای مجزا در کد یافت نشد (Not Found)** — وضعیت‌های `CONFIRMING`/`APPROVING` به‌طور غیرمستقیم نقش «Pending» را ایفا می‌کنند چون هنوز `InternalTransaction` ثبت نشده یا تازه کسر شده است.

---

## ۹. Commission & Business Revenue Model

- پلتفرم از طریق `Shop.commission_rate` (پیش‌فرض ۱٪، به‌صورت Percentage) درآمد کسب می‌کند و این نرخ **به‌ازای هر Shop قابل تنظیم است** (نه یک‌سان برای همه).
- کارمزد شبکه (`Transaction.fee`) و کارمزد پلتفرم (`TransactionRequest.commission`) **مجزا از هم ذخیره می‌شوند**.
- کارمزد هم در لحظه‌ی ثبت Payment و هم در لحظه‌ی ثبت Withdrawal به‌صورت snapshot محاسبه و در فیلدهای همان رکورد ذخیره می‌شود؛ یک نقطه‌ی تمرکز واحد "محاسبه‌ی کمیسیون" در کد یافت نشد.
- **هیچ جدول اختصاصی "Platform Revenue" یافت نشد** — درآمد با Aggregate روی فیلدهای `commission`/`fee` در کوئری‌ست‌هایی مثل `annotate_standard_fee_and_commission` و متدهای `estimated_commission_calculator`/`estimated_fee_calculator` محاسبه می‌شود.
- حداقل/حداکثر کارمزد به‌صورت صریح در این بررسی یافت نشد (**Not Found**، احتمال وجود در منطق محاسبه‌ی Dust دیده شد: `Transaction.dust` که Deposit‌های کوچک‌تر از مجموع fee+commission را Flag می‌کند).

### مثال عددی ساده (فرضی، صرفاً برای توضیح منطق)
فرض: `commission_rate = 1%`، مبلغ Payment = ۱۰۰ واحد، Network Fee واقعی ۲ واحد.
- Commission پلتفرم = ۱۰۰ × ۱٪ = ۱ واحد.
- در صورتی‌که `fee_paid_by_user = false`، مبلغ خالص واریزی به Ledger کسب‌وکار ≈ ۱۰۰ − ۱ (commission) = ۹۹ واحد؛ Network Fee جداگانه و معمولاً از سمت واریزکننده یا از Hot Wallet پرداخت می‌شود (جزئیات دقیق تخصیص Network Fee بین طرفین به‌صورت عمیق در این بررسی سطحی ردیابی نشد — **Open Question**).

---

## ۱۰. Database & Financial Data Integrity

### مدل‌های کلیدی (`backend/srvs/gateway/core/models.py`)
- `Shop` (۱۶۷۵) — واحد کسب‌وکار.
- `Member` (۲۳۰۴) — کارکنان/اعضا با نقش.
- `PreliminaryTransaction` (۲۴۹۲) پدر مشترک `Invoice`, `DonationLink`, `PosLink`, `Subscription`, `MassWithdrawal`.
- `TransactionRequest` (۲۸۳۱) پدر مشترک `Payment`, `Withdrawal`, `Conversion`, `FiatPayment` — محل نگهداری `fee`/`commission`/`extra_fee`.
- `Wallet` (۳۰۴۶) و `ShopWallet` (۲۴۱۷).
- `Transaction` (۵۳۰۳) — رکورد هر تراکنش on-chain.
- `InternalTransaction` (۵۵۳۳) — حسابداری داخلی/Ledger.

### یکپارچگی مالی
- مقادیر مالی به‌صورت **عدد صحیح (کوچک‌ترین واحد ارز)** یا `Decimal` (برای نرخ‌ها مثل `commission_rate`) ذخیره می‌شوند؛ شواهدی از استفاده‌ی اشتباه از Float برای مبالغ یافت نشد.
- جلوگیری از Race Condition: استفاده از `select_for_update()` در `Payment.extract_internal_transactions()` و `Withdrawal.approve()`.
- جلوگیری از Double Processing: `Transaction.transaction_hash` دارای constraint `unique=True`؛ خطای `IntegrityError`/`DuplicateTransaction` به‌صراحت مدیریت می‌شود.
- Atomic Operations: استفاده از `@db_transaction.atomic` حول عملیات بحرانی ledger.
- **سیستم Ledger**: تک‌ارزی Append-Only (هر رکورد `InternalTransaction` یک حرکت Deposit/Withdraw/Affiliate است) — **نه یک سیستم کامل Double-Entry Accounting** با جفت حساب بدهکار/بستانکار. این یک نکته‌ی معماری قابل توجه است: دقت و قابلیت Audit آن نسبت به Double-Entry واقعی محدودتر است.
- Idempotency: عمدتاً از طریق unique constraint روی `transaction_hash` تأمین می‌شود، نه یک کلید Idempotency عمومی سطح API.

---

## ۱۱. Security Review

- **Private Key**: رمزنگاری RSA-OAEP در سطح اپلیکیشن پیش از ذخیره در Postgres (`backend/libs/cipher`)؛ کلید رمزگشایی به‌صورت آرگومان CLI عملیاتی تأمین می‌شود، نه KMS/HSM.
- **Authentication**: عمدتاً Session-based (`django-allauth` + 2FA) برای کاربران، و `ShopTokenAuthentication` (Token سفارشی) برای مرچنت/API؛ JWT یافت نشد.
- **Authorization**: `IsOwnerOrMemberPermission` و متدهای `available_shops` تضمین می‌کنند یک Business نتواند داده‌ی مالی Business دیگر را ببیند (فیلتر در سطح QuerySet، نه فقط Permission سطحی).
- **جلوگیری از Duplicate Transaction**: Constraint یکتای `transaction_hash`.
- **Rate Limiting**: `ScopedRateThrottle` با Scope مجزا برای `public`/`merchant`/`support`.
- **Audit Log اختصاصی**: یافت نشد؛ تنها فیلدهای `moderator`/`moderated_at` روی `TransactionRequest` ردیابی جزئی انجام می‌دهند.
- **کلیدهای RPC Provider**: صرفاً از طریق متغیر محیطی (`envconfig`)، بدون Vault/KMS در این بررسی.
- **امنیت Background Worker**: مکانیزم اختصاصی ایزوله‌سازی Workerها (غیر از محیط Deployment عمومی) یافت نشد.

---

## ۱۲. نقاط قوت، چالش‌ها و پیشنهادها

### نقاط قوت
- تفکیک واضح مسئولیت بین منطق تجاری (Django) و تعامل خام با بلاکچین (سرویس‌های Go).
- استفاده از Temporal برای Retry/Scheduling به‌جای Cron ساده، که مقاومت در برابر خطای گذرا را بهبود می‌دهد.
- آدرس اختصاصی به‌ازای هر Payment، که منطق Matching را بسیار ساده و کم‌خطا می‌کند.
- کنترل دسترسی سخت‌گیرانه در سطح QuerySet برای جداسازی داده‌ی مالی بین کسب‌وکارها.

### چالش‌ها و ریسک‌ها
- عدم شفافیت منطق Confirmation Count در لایه‌ی بررسی‌شده — ریسک تأیید زودهنگام پرداخت.
- Ledger تک‌ارزی Append-Only به‌جای Double-Entry واقعی — محدودیت در Audit و تطبیق دقیق مالی.
- وابستگی کامل به متغیر محیطی برای RPC بدون Failover چندگانه مشاهده‌شده در کد — ریسک Single Point of Failure روی ارتباط با هر شبکه.
- تولید کلید خصوصی مستقل (نه HD Wallet با Derivation استاندارد) برای هر آدرس — افزایش حجم کلیدهای حساس قابل مدیریت/پشتیبان‌گیری.
- عدم وجود Audit Log متمرکز برای عملیات مالی حساس.
- عدم پیاده‌سازی صریح تشخیص Chain Reorganization.

### پیشنهادهای فنی
- پیاده‌سازی و اعمال صریح `min_confirmation` در تصمیم‌گیری نهایی تأیید Payment/Withdrawal، با مقدار متفاوت به‌ازای هر شبکه.
- افزودن یک جدول/Audit Trail اختصاصی برای تمام عملیات مالی حساس (تغییر وضعیت Payment/Withdrawal، تغییر Commission Rate).
- در نظر گرفتن حرکت به HD Wallet با Derivation Path استاندارد (BIP32/44) برای کاهش پیچیدگی مدیریت و پشتیبان‌گیری کلید در مقیاس بزرگ.
- بررسی افزودن Failover چندنودی/Multi-RPC برای هر شبکه، به‌خصوص برای EVM/Tron.
- شفاف‌سازی و مستندسازی رسمی رفتار سیستم در برابر Reorg و "پرداخت به شبکه اشتباه" به‌جای رفتار ضمنی فعلی.

---

## Final Conclusion

سیستم یک پلتفرم Custodial پرداخت کریپتو B2B با معماری دوبخشی (Django برای منطق تجاری/Ledger، Go+Temporal برای تعامل بلاکچین) است. مسیر پول از ایجاد Payment تا تخصیص موجودی داخلی به‌خوبی در کد قابل ردیابی و عمدتاً Atomic/ایمن از نظر Race Condition است، اما چند نقطه‌ی حیاتی — به‌ویژه سیاست دقیق Confirmation و نبود Double-Entry Ledger کامل — نیازمند بررسی تکمیلی مستقیم در لایه‌ی Go یا گفت‌وگو با تیم توسعه است تا با قطعیت کامل مستند شوند.
