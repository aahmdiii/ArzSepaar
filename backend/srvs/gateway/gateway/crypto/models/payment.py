from __future__ import annotations
from decimal import Decimal
from datetime import datetime, timedelta
from random import randint
from time import sleep
from typing import List
from uuid import uuid4

import requests
from django.db import IntegrityError
from django.db.models import (
    Manager,
    IntegerChoices,
    OneToOneField,
    RESTRICT,
    ForeignKey,
    DecimalField,
    TextField,
    DateTimeField,
    BooleanField,
    SmallIntegerField,
    ManyToManyField,
    Sum,
)
from django.utils import timezone

from backend.adapters.blockchain import AsyncBlockchainAdapter, BlockchainAdapter
from backend.srvs.gateway.gateway.crypto.exceptions import (
    InsufficientNativeCurrency,
    InvalidCurrency,
    DustTransaction,
    ServiceUnavailable,
)
from backend.srvs.gateway.gateway.crypto.models import Invoice, Currency
from backend.srvs.gateway.gateway.crypto.models.deposit import Deposit
from backend.srvs.gateway.gateway.crypto.models.transfer import Transfer
from backend.srvs.gateway.gateway.crypto.models.repay import Repay
from backend.srvs.gateway.gateway.crypto.models.loan import Loan

from backend.srvs.gateway.gateway.crypto.models._abstract_base import BaseAbstractModel
from backend.srvs.gateway.gateway.crypto.settings import (
    CRYPTO_MAX_DIGITS,
    CRYPTO_DECIMAL_PLACES,
    ROUND_DECIMAL,
    INVOICE_EXPIRATION,
    FAKE_WALLET,
)


class PaymentManager(Manager):
    def update_expired_date(self):
        now = timezone.now()
        payments = self.get_queryset().filter(
            due_date__lt=now,
            received_amount=0,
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
        MOCK: int = 3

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

    @staticmethod
    def mock(invoice: Invoice) -> Payment:
        payment: Payment = Payment()

        payment.invoice = invoice
        payment.method = Payment.Method.MOCK

        created_at = invoice.created_at + timedelta(minutes=randint(1, 15))
        payment.created_at = created_at
        payment.modified_at = created_at

        currency = Currency.objects.order_by("?").first()
        payment.currency = currency

        wallet = payment.get_wallet(currency)
        payment.private_key = wallet["private_key"]
        payment.address = wallet["address"]

        return payment

    @staticmethod
    def get_wallet(currency: Currency) -> dict:
        if not FAKE_WALLET:
            try:
                wallet = currency.blockchain_adapter.get_wallet()
            except requests.exceptions.ConnectionError:
                raise ServiceUnavailable(
                    detail=f"{currency.network.name} API is unavailable"
                )
        else:
            wallet = {
                "address": str(uuid4()),
                "private_key": str(uuid4()),
            }
        return wallet
