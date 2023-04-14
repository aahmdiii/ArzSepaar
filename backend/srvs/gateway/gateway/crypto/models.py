from __future__ import annotations

from datetime import timedelta, datetime
from decimal import Decimal
from time import sleep
from typing import List
from uuid import uuid4

from django.db import IntegrityError
from django.db.models import (
    RESTRICT,
    BigIntegerField,
    DateTimeField,
    DecimalField,
    ForeignKey,
    IntegerChoices,
    Model,
    SmallIntegerField,
    TextField,
    UUIDField,
    ManyToManyField,
    BooleanField,
    URLField,
    OneToOneField,
    Sum,
    Min,
    Count,
    Manager,
)
from django.shortcuts import get_object_or_404
from django.utils import timezone

from backend.adapters.binance_api import (
    BinanceApiAdapter,
)
from backend.adapters.blockchain import (
    AsyncBlockchainAdapter,
    BlockchainAdapter,
)
from backend.adapters.hooker import (
    HookerAdapter,
)
from backend.libs.coinmarketcap import (
    CoinMarketCapAdapter,
)
from backend.libs.rabbit import (
    RabbitConnection,
)
from backend.srvs.gateway.gateway.account.models import (
    User,
)
from backend.srvs.gateway.gateway.crypto.exceptions import (
    InvalidCurrency,
    InsufficientNativeCurrency,
    DustTransaction,
    MultipleDeposit,
)
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_DECIMAL_PLACES,
    CRYPTO_MAX_DIGITS,
    BINANCE_API_URL,
    COIN_MARKET_CAP_API_URL,
    COIN_MARKET_CAP_SECRET_KEY,
    PRICE_DECIMALS,
    RABBIT_URL,
    HOOKER_QUEUE,
    INVOICE_EXPIRATION,
    PERCENTAGE_MAX_DIGITS,
    PERCENTAGE_DECIMAL_PLACES,
    ROUND_DECIMAL,
    PRICE_MAX_DIGITS,
)
from backend.srvs.gateway.gateway.crypto.utils import random_reference

hooker = HookerAdapter(rabbit_url=RABBIT_URL, queue=HOOKER_QUEUE)
binance = BinanceApiAdapter(BINANCE_API_URL)
coin_market_cap = CoinMarketCapAdapter(
    coin_market_cap_api_url=COIN_MARKET_CAP_API_URL,
    coin_market_cap_secret_key=COIN_MARKET_CAP_SECRET_KEY,
)
rabbit_connection = RabbitConnection(url=RABBIT_URL)


class BaseAbstractModel(Model):
    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    created_at: DateTimeField[datetime] = DateTimeField(
        auto_now_add=True,
        db_index=True,
    )
    modified_at: DateTimeField[datetime] = DateTimeField(
        auto_now=True,
        db_index=True,
    )

    class Meta:
        abstract = True


class ShopManager(Manager):
    def get_by_natural_key(self, name: str) -> "Shop":
        return self.get(name=name)


class Shop(BaseAbstractModel):
    name: TextField[str] = TextField()
    owner: ForeignKey[User] = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="shops",
        db_index=True,
    )
    active: BooleanField[bool] = BooleanField(default=True)
    default: BooleanField[bool] = BooleanField(default=False)
    webhook_url: URLField[str] = URLField(null=True)
    commission: SmallIntegerField[int] = SmallIntegerField(default=0)
    underpaid_threshold: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    overpaid_threshold: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    fixed_rate: BooleanField = BooleanField(default=True)
    fee_paid_by_user: BooleanField = BooleanField(default=True)

    objects = ShopManager()

    def __str__(self) -> str:
        return self.name

    def natural_key(self) -> tuple:
        return (self.name,)


class NetworkManager(Manager):
    def get_by_natural_key(self, name: str) -> Model:
        return self.get(name=name)


class Network(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    native_coin: OneToOneField["Coin"] = OneToOneField(
        to="Coin",
        on_delete=RESTRICT,
        related_name="native_network",
        null=True,
    )
    hot_wallet: TextField[str] = TextField()
    bank_wallet: TextField[str] = TextField(null=True)
    disable: BooleanField[bool] = BooleanField(default=False, null=False)
    loan_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
    )
    token_standard: TextField[str] = TextField(
        unique=True,
        max_length=10,
        null=True,
    )
    api: TextField[str] = TextField()
    explorer_url: TextField[str] = TextField(null=True)

    objects = NetworkManager()

    def __str__(self) -> str:
        return self.name

    def natural_key(self) -> tuple:
        return (self.name,)

    @property
    def async_blockchain_adapter(self) -> AsyncBlockchainAdapter:
        return AsyncBlockchainAdapter(
            rabbit_url=RABBIT_URL,
            queue=f"{self.native_coin.code.lower()}-requests",
        )

    @property
    def blockchain_adapter(self) -> BlockchainAdapter:
        return BlockchainAdapter(
            api_url=self.api,
        )


class CoinManager(Manager):
    def get_by_natural_key(self, code: str) -> Model:
        return self.get(code=code)


class Coin(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    code: TextField[str] = TextField(unique=True)
    fluctuate: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    decimals: SmallIntegerField[int] = SmallIntegerField()
    disable: BooleanField[bool] = BooleanField(default=False, null=False)
    networks: ManyToManyField[List[Network]] = ManyToManyField(
        to=Network,
        related_name="currencies",
        through="Currency",
    )
    price: DecimalField[Decimal] = DecimalField(
        max_digits=PRICE_MAX_DIGITS + PRICE_DECIMALS,
        decimal_places=0,
        default=0,
    )

    objects = CoinManager()

    def __str__(self) -> str:
        return f"{self.name} ({self.code})"

    def natural_key(self) -> tuple:
        return (self.code,)

    @property
    def standard_price(self) -> float:
        return self.price / 10**PRICE_DECIMALS


class Currency(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    coin: ForeignKey[Coin] = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
    )
    network: ForeignKey[Network] = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
    )
    fee: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )

    def __str__(self) -> str:
        return self.name

    @property
    def standard_name(self) -> str:
        token_standard = self.network.token_standard

        standard_name = self.coin.code
        if token_standard and self.coin.code != self.network.native_coin.code:
            standard_name += f" ({token_standard})"

        return standard_name

    @property
    def native(self) -> bool:
        return self.network.native_coin == self.coin

    @property
    def async_blockchain_adapter(self) -> AsyncBlockchainAdapter:
        return self.network.async_blockchain_adapter

    @property
    def blockchain_adapter(self) -> BlockchainAdapter:
        return self.network.blockchain_adapter


class Exchange(Model):
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
    )
    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
    )
    percentage: SmallIntegerField[int] = SmallIntegerField(default=0)


class InvoiceManager(Manager):
    def update_expired_statuses(self):
        now = timezone.now()
        ago = now - timedelta(minutes=60)

        invoices = self.get_queryset().filter(
            created_at__lt=ago,
            status=Invoice.Status.NEW,
        )

        for invoice in invoices:
            invoice.status = Invoice.Status.EXPIRED
            invoice.save()

    def get_by_natural_key(self, address: str) -> Model:
        return self.get(address=address)


class Invoice(BaseAbstractModel):
    class Method(IntegerChoices):
        ONLINE: int = 1
        MANUAL: int = 2

    class Status(IntegerChoices):
        NEW: int = 1
        PENDING: int = 2
        CONFIRMING: int = 3
        EXPIRED: int = 4
        COMPLETED: int = 5
        REJECTED: int = 6
        REFUNDING: int = 7
        REFUNDED: int = 8
        CANCELED: int = 9
        DELAYED: int = 10
        UNDERPAID: int = 11
        OVERPAID: int = 12
        MULTIPLE: int = 13

    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="invoices",
        db_index=True,
    )
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )
    method: SmallIntegerField[int] = SmallIntegerField(
        choices=Method.choices,
    )
    status: SmallIntegerField[int] = SmallIntegerField(
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    commission: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    underpaid_threshold: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    overpaid_threshold: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    description: TextField[str] = TextField(
        max_length=100,
        null=True,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="invoices",
        db_index=True,
    )
    reference: TextField[str] = TextField(
        null=True,
        default=random_reference,
    )

    objects = InvoiceManager()

    def __str__(self) -> str:
        return f"${self.amount} {self.shop.name}"

    def save(self, *args, **kwargs):
        if self._state.adding:
            self.commission = self.shop.commission
            self.underpaid_threshold = self.shop.underpaid_threshold
            self.overpaid_threshold = self.shop.overpaid_threshold

        super().save(*args, **kwargs)

        self.publish()

    @property
    def standard_status(self) -> str:
        status = None
        for choice in self.Status.choices:
            value, name = choice
            if value == self.status:
                status = name.upper()
        return status

    def publish(self):
        deposited_at = None
        if self.deposited_at:
            deposited_at = str(self.deposited_at)

        payment_rate = None
        if self.payment_rate:
            payment_rate = float(self.payment_rate)

        hook = {
            "url": self.shop.webhook_url,
            "invoice": {
                "shop_name": self.shop.name,
                "order_id": "",
                "order_description": self.description,
                "order_token": "",
                "invoice_id": str(self.id),
                "invoice_currency": self.currency.name,
                "invoice_amount": self.standard_amount,
                "invoice_reference": self.reference,
                "invoice_status": self.standard_status,
                "payment_address": self.payment_address,
                "payment_currency": self.payment_currency_name,
                "payment_amount": self.payment_standard_amount,
                "payment_received_amount": self.payment_standard_received_amount,
                "payment_outcome_amount": self.payment_standard_outcome_amount,
                "payment_rate": payment_rate,
                "created_at": str(self.created_at),
                "modified_at": str(self.modified_at),
                "deposited_at": deposited_at,
            },
        }

        hooker.publish_hook(hook)

    def update_status(self):
        deposits = self.payment.deposits
        total_deposit = deposits.aggregate(Sum("amount"))["amount__sum"] or 0
        if total_deposit > 0:
            first_deposit_date = deposits.aggregate(Min("block_date"))[
                "block_date__min"
            ]
            deposit_count = deposits.aggregate(Count("block_date"))["block_date__count"]

            overpaid = total_deposit > (
                self.payment.amount + (self.payment.amount * self.overpaid_threshold)
            )
            underpaid = total_deposit < (
                self.payment.amount - (self.payment.amount * self.underpaid_threshold)
            )
            delayed = first_deposit_date > self.payment.due_date
            multiple = deposit_count > 1

            if delayed:
                self.status = Invoice.Status.DELAYED
            elif multiple:
                self.status = Invoice.Status.MULTIPLE
            elif underpaid:
                self.status = Invoice.Status.UNDERPAID
            elif overpaid:
                self.status = Invoice.Status.OVERPAID
            else:
                self.status = Invoice.Status.COMPLETED
        elif hasattr(self, "payment") and self.payment.due_date < timezone.now():
            self.status = Invoice.Status.EXPIRED

        self.save()

    @property
    def standard_amount(self) -> float:
        return float(self.amount / (10**self.currency.coin.decimals))

    @property
    def payment(self) -> "Payment":
        raise NotImplementedError()

    @property
    def payment_address(self) -> str | None:
        if hasattr(self, "payment"):
            return self.payment.address

    @property
    def payment_currency_name(self) -> str | None:
        if hasattr(self, "payment"):
            return self.payment.currency.name

    @property
    def payment_standard_amount(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.standard_amount

    @property
    def payment_standard_received_amount(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.standard_received_amount

    @property
    def payment_standard_outcome_amount(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.standard_outcome_amount

    @property
    def payment_fixed_rate(self) -> bool | None:
        if hasattr(self, "payment"):
            return self.payment.fixed_rate

    @property
    def payment_fee_paid_by_user(self) -> bool | None:
        if hasattr(self, "payment"):
            return self.payment.fee_paid_by_user

    @property
    def payment_rate(self) -> float | None:
        if hasattr(self, "payment"):
            return self.payment.rate

    @property
    def deposit_hash(self) -> str | None:
        if hasattr(self, "payment"):
            return self.payment.deposit_hash

    @property
    def deposited_at(self) -> DateTimeField | None:
        if hasattr(self, "payment"):
            return self.payment.deposited_at


class PaymentManager(Manager):
    def update_expired_date(self):
        now = timezone.now()
        payments = self.get_queryset().filter(
            due_date__lt=now,
            completed_at__isnull=True,
            expired_at__isnull=True,
            method=Payment.Method.ONLINE,
        )

        for payment in payments:
            payment.expired_at = now
            payment.save()


class Payment(BaseAbstractModel):
    class Method(IntegerChoices):
        ONLINE: int = 1
        MANUAL: int = 2

    invoice: OneToOneField[Invoice] = OneToOneField(
        to=Invoice,
        on_delete=RESTRICT,
        db_index=True,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="payments",
        db_index=True,
    )
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    received_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=False,
        default=0,
    )
    address: TextField[str] = TextField(unique=True, db_index=True)
    private_key: TextField[str] = TextField()
    completed_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    expired_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    due_date: DateTimeField[datetime] = DateTimeField(null=True)
    fee: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    commission: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    rate: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
    )
    fixed_rate: BooleanField[bool] = BooleanField()
    fee_paid_by_user: BooleanField[bool] = BooleanField()

    method: SmallIntegerField[int] = SmallIntegerField(
        choices=Method.choices,
        default=Method.ONLINE,
    )

    objects = PaymentManager()

    @property
    def standard_currency(self) -> str:
        name: str = self.currency.coin.code
        if self.currency.network.token_standard:
            name += self.currency.network.token_standard

        return name.upper()

    @property
    def standard_amount(self) -> float:
        standard_amount = self.standardize_crypto(
            self.amount,
        )

        return standard_amount

    @property
    def standard_fee(self) -> float:
        standard_fee = self.standardize_crypto(
            self.fee,
        )

        return standard_fee

    @property
    def standard_received_amount(self) -> float:
        received_amount = self.standardize_crypto(
            self.received_amount,
        )

        return received_amount

    @property
    def standard_outcome_amount(self) -> float:
        if self.received_amount == 0:
            return 0.0

        outcome_amount = self.received_amount - self.fee
        standard_outcome_amount = self.standardize_crypto(
            outcome_amount,
        )

        return standard_outcome_amount

    @property
    def deposit_hash(self) -> str | None:
        if not self.deposits.exists():
            return None

        return self.deposits.first().transaction_hash

    @property
    def deposited_at(self) -> DateTimeField | None:
        if not self.deposits.exists():
            return None

        return self.deposits.first().block_date

    @property
    def deposits(self) -> ManyToManyField[List["Deposit"]]:
        raise NotImplementedError()

    @property
    def transfers(self) -> ManyToManyField[List["Transfer"]]:
        raise NotImplementedError()

    @property
    def loans(self) -> ManyToManyField[List["Loan"]]:
        raise NotImplementedError()

    @property
    def repays(self) -> ManyToManyField[List["Repay"]]:
        raise NotImplementedError()

    @property
    def deposits_count(self) -> int:
        if not self.deposits.exists():
            return 0
        return len(self.deposits.all())

    @property
    def transfers_count(self) -> int:
        if not self.transfers.exists():
            return 0
        return len(self.transfers.all())

    @property
    def loans_count(self) -> int:
        if not self.loans.exists():
            return 0
        return len(self.loans.all())

    @property
    def repays_count(self) -> int:
        if not self.repays.exists():
            return 0
        return len(self.repays.all())

    @property
    def async_blockchain_adapter(self) -> AsyncBlockchainAdapter:
        return self.currency.async_blockchain_adapter

    @property
    def blockchain_adapter(self) -> BlockchainAdapter:
        return self.currency.blockchain_adapter

    @property
    def balance(self) -> int:
        total_transfer = self.transfers.aggregate(Sum("amount"))["amount__sum"] or 0
        total_deposit = self.deposits.aggregate(Sum("amount"))["amount__sum"] or 0

        return total_deposit - total_transfer

    def extract_transaction(self):
        transactions = self.blockchain_adapter.get_transaction(
            self.address,
        )

        for tx in transactions:
            native_currency = Currency.objects.get(
                coin=self.currency.network.native_coin,
            )
            deposit_condition = (
                self.address == tx["receiver"]
                and self.currency.name == tx["currency"]
                and self.enough(int(tx["amount"]))
            )
            transfer_condition = (
                self.address == tx["sender"] and self.currency.name == tx["currency"]
            )
            loan_condition = (
                self.currency.network.bank_wallet == tx["sender"]
                and tx["currency"] == native_currency.name
            )
            repay_condition = (
                self.currency.network.bank_wallet == tx["receiver"]
                and native_currency.name == tx["currency"]
            )

            if deposit_condition:
                model = Deposit
            elif transfer_condition:
                model = Transfer
            elif loan_condition:
                model = Loan
            elif repay_condition:
                model = Repay
            else:
                continue

            try:
                block_date = timezone.datetime.fromtimestamp(tx["time"])
                transaction = {
                    "transaction_hash": tx["hash"],
                    "sender": tx["sender"],
                    "receiver": tx["receiver"],
                    "amount": int(tx["amount"]),
                    "currency": self.currency,
                    "block_date": block_date,
                    "payment": self,
                }
                model.objects.create(**transaction)
            except IntegrityError:
                pass

    def standardize_crypto(self, crypto_amount: Decimal) -> float:
        decimals: int = self.currency.coin.decimals
        return float(crypto_amount / (10**decimals))

    def transfer(self):
        if not self.currency.native and not self.loans.exists():
            raise InsufficientNativeCurrency(detail="not enough native currency")

        if self.enough(self.balance):
            transaction = {
                "sender": self.address,
                "receiver": self.currency.network.hot_wallet,
                "amount": int(self.balance),
                "currency": self.currency.name,
                "private_key": self.private_key,
            }
            self.async_blockchain_adapter.send_transaction(transaction)

    def loan(self):
        if self.currency.native:
            raise InvalidCurrency(detail="native currencies cannot have loan")

        native_currency = Currency.objects.get(
            coin=self.currency.network.native_coin,
        )
        if self.enough(self.balance):
            transaction = {
                "receiver": self.address,
                "amount": int(self.currency.network.loan_amount),
                "currency": native_currency.name,
            }
            self.async_blockchain_adapter.send_bank_transaction(transaction)

    def transfer_or_loan(self):
        if self.currency.native:
            self.transfer()
        else:  # We loan some money to the wallet
            self.loan()

    def repay(self):
        if self.currency.native:
            raise InvalidCurrency(detail="native currency cant have repay")

        sleep(9)  # TODO: remove this after implementation of block confirmation

        native_currency = Currency.objects.get(
            coin=self.currency.network.native_coin,
        )
        balance = self.blockchain_adapter.get_balance(self.address)
        if balance > 0:
            transaction = {
                "sender": self.address,
                "receiver": self.currency.network.bank_wallet,
                "amount": int(balance),
                "currency": native_currency.name,
                "private_key": self.private_key,
            }
            self.async_blockchain_adapter.send_transaction(transaction)

    # TODO: Maybe move this to Fee model
    def enough(self, amount: int) -> bool:
        fee = self.currency.fee

        native_rate = self.currency.network.native_coin.price
        fee_fiat = fee * native_rate / 10**self.currency.network.native_coin.decimals

        rate = self.currency.coin.price
        currency_fiat = amount * rate / 10**self.currency.coin.decimals

        return fee_fiat < currency_fiat

    def save(self, *args, **kwargs):
        invoice: Invoice = self.invoice
        if self._state.adding:
            # If user did not provide these options we will read them from shop
            if self.fixed_rate is None:
                self.fixed_rate = invoice.shop.fixed_rate
            if self.fee_paid_by_user is None:
                self.fee_paid_by_user = invoice.shop.fee_paid_by_user

            # As the price of the coins changes a lot, we need this
            due_date = timezone.now() + timedelta(seconds=INVOICE_EXPIRATION)
            self.due_date = due_date

            # We have to pay network fee three times for non-native coins
            currency: Currency = self.currency
            fee = currency.fee
            if not currency.native:
                native_currency = Currency.objects.get(
                    coin=currency.network.native_coin
                )
                fee += native_currency.fee * 2

                # Convert decimal points from native coin to payment coin
                fee = fee / 10**currency.network.native_coin.decimals
                fee = fee * 10**currency.coin.decimals

            # We calculate exchange rate between invoice currency and payment
            # currency and store it, because it is going to change over time.
            rate = invoice.currency.coin.price / currency.coin.price
            self.rate = rate

            # This the base amount of the payment, without fee and commission
            base_amount = (
                (invoice.amount / (10**invoice.currency.coin.decimals))
                * 10**self.currency.coin.decimals
                * rate
            )
            native_rate = currency.network.native_coin.price / currency.coin.price

            # Total payment amount is depend on who going to pay the fee
            decimal_diff = currency.coin.decimals - ROUND_DECIMAL
            denominator = 1
            if decimal_diff > 0:
                denominator = 10**decimal_diff

            # We have to consider exchange rate between native coin and coin
            # because "fee" currency is same as native coin
            self.fee = ((fee * native_rate) // denominator) * denominator

            # We include network fluctuate in commission
            self.commission = base_amount * currency.coin.fluctuate

            total_amount: Decimal
            if self.fee_paid_by_user:
                total_amount = base_amount + self.commission + self.fee
            else:
                total_amount = base_amount + self.commission

            # This algorithm is going to round our total amount
            total_amount = (total_amount // denominator) * denominator

            self.amount = total_amount

            if not self.enough(int(base_amount)):
                raise DustTransaction(
                    f"your invoice amount should be more than network fee "
                    f"({self.standard_fee:.2f} {invoice.currency.coin.code})"
                )

            # When we have a payment for our invoice we change it status from
            # "NEW" to "PENDING"
            invoice.status = Invoice.Status.PENDING
            invoice.save()

        invoice.update_status()
        super().save(*args, **kwargs)


class TransactionAbstractModel(BaseAbstractModel):
    payment: ForeignKey[Payment] = ForeignKey(
        to=Payment,
        on_delete=RESTRICT,
        db_index=True,
        related_name="%(class)ss",
    )
    transaction_hash: TextField[str] = TextField(unique=True)
    sender: TextField[str] = TextField()
    receiver: TextField[str] = TextField()
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    block_date: DateTimeField[datetime] = DateTimeField()
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="%(class)ss",
    )

    def fill_payment(self, **query):
        payment = get_object_or_404(
            Payment,
            **query,
        )
        self.payment = payment

    class Meta:
        abstract = True


class Deposit(TransactionAbstractModel):
    fiat_amount: BigIntegerField[int] = BigIntegerField(null=True)

    def __str__(self) -> str:
        return self.transaction_hash

    def save(self, *args, **kwargs):
        self.fill_payment(address=self.receiver)
        payment:Payment = self.payment

        if not payment.enough(self.amount):
            raise DustTransaction()

        if payment.currency != self.currency:
            raise InvalidCurrency()

        if payment.deposits.exists():
            raise MultipleDeposit()

        super().save(*args, **kwargs)

        payment.received_amount += self.amount
        if payment.received_amount >= payment.amount:
            payment.completed_at = timezone.now()

        payment.save()


class Transfer(TransactionAbstractModel):
    def save(self, *args, **kwargs):
        self.fill_payment(address=self.sender)
        super().save(*args, **kwargs)


class Loan(TransactionAbstractModel):
    def save(self, *args, **kwargs):
        self.fill_payment(address=self.receiver)
        super().save(*args, **kwargs)


class Repay(TransactionAbstractModel):
    def save(self, *args, **kwargs):
        self.fill_payment(address=self.sender)
        super().save(*args, **kwargs)


class Withdrawal(BaseAbstractModel):
    class Status(IntegerChoices):
        PENDING: int = 1
        COMPLETED: int = 2
        FAILED: int = 3

    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    network: ForeignKey[Network] = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    currency: ForeignKey[Coin] = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    fiat_amount: BigIntegerField[int] = BigIntegerField()
    crypto_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    address: TextField[str] = TextField(unique=True, db_index=True)
    delivered_at: DateTimeField[datetime] = DateTimeField(null=True)
    failed_at: DateTimeField[datetime] = DateTimeField(null=True)
    failed_reason: TextField[str] = TextField(null=True)
    status: TextField[str] = TextField(
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    external_reference: TextField[str] = TextField(null=True)
    transaction_hash: TextField[str] = TextField(unique=True, null=True)
    note: TextField[str] = TextField(null=True)
