from __future__ import (
    annotations,
)

import contextlib
import decimal
import time
from datetime import (
    date,
    datetime,
    timedelta,
)
from decimal import (
    Decimal,
)
from operator import (
    itemgetter,
)
from random import (
    choice,
    randint,
    random,
)
from time import (
    sleep,
)
from typing import (
    NoReturn,
)
from uuid import (
    UUID,
    uuid4,
)

import pytz
import requests
from allauth_2fa.utils import (
    get_device_base32_secret,
)
from backend.clients.address import (
    AddressClient,
)
from backend.clients.binance import (
    AsyncBinanceClient,
    BinanceClient,
)
from backend.clients.blockchain import (
    AsyncBlockchainClient,
    BlockchainClient,
)
from backend.clients.crystal_intelligence import (
    AsyncCrystalIntelligenceClient,
)
from backend.clients.extractor import (
    AsyncExtractorClient,
)
from backend.clients.htx import (
    AsyncHTXClient,
    HTXClient,
)
from backend.libs.changelly import (
    CurrencyType,
    SupportedFlow,
)
from backend.libs.livecoinwatch import (
    LiveCoinWatchAdapter,
)
from backend.libs.log import (
    log,
)
from backend.libs.prostor import (
    ProstorAdapter,
    ProstorSendMessageError,
)
from backend.libs.telegram import (
    Bot,
)
from backend.libs.twilio import (
    TwilioAdapter,
    TwilioSendMessageError,
)
from django.contrib.auth.models import (
    AbstractUser,
    Group,
    UserManager as BaseUserManager,
)
from django.contrib.postgres.expressions import (
    ArraySubquery,
)
from django.contrib.postgres.fields import (
    ArrayField,
)
from django.core.mail import (
    send_mail,
)
from django.core.validators import (
    RegexValidator,
)
from django.db import (
    IntegrityError,
    connection,
    transaction as db_transaction,
)
from django.db.models import (
    RESTRICT,
    BigIntegerField,
    BooleanField,
    Case,
    CharField,
    Count,
    DateField,
    DateTimeField,
    DecimalField,
    EmailField,
    F,
    FloatField,
    ForeignKey,
    GenericIPAddressField,
    IntegerField,
    JSONField,
    Manager,
    ManyToManyField,
    Min,
    Model,
    OneToOneField,
    OuterRef,
    Q,
    QuerySet,
    SlugField,
    SmallIntegerField,
    Subquery,
    Sum,
    TextChoices,
    TextField,
    URLField,
    UUIDField,
    Value,
    When,
)
from django.db.models.expressions import (
    CombinedExpression,
    ExpressionWrapper,
)
from django.db.models.functions import (
    Coalesce,
    Concat,
    JSONObject,
    Lower,
    Trunc,
)
from django.db.models.manager import (
    BaseManager,
)
from django.template.loader import (
    render_to_string,
)
from django.utils import (
    timezone,
)
from django.utils.timezone import (
    make_aware,
)
from django_otp import (
    devices_for_user,
)
from phonenumber_field.modelfields import (
    PhoneNumberField,
)
from phonenumber_field.phonenumber import (
    PhoneNumber,
)
from rest_framework.authtoken.models import (
    Token as BaseToken,
)
from rest_framework.exceptions import (
    APIException,
    ValidationError,
)
from typing_extensions import (
    Self,
)
from view_table.models import (
    ViewTable,
)

from backend.srvs.gateway.auth.settings import (
    TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN,
    TWILIO_PHONE_NUMBER,
)
from backend.srvs.gateway.core.changelly import (
    changelly,
)
from backend.srvs.gateway.core.exceptions import (
    AlreadyApproved,
    AlreadyDisapproved,
    AlreadyOrderCreatedFiatPaymentError,
    AmountTooHigh,
    ConversionIsDisabledError,
    ConversionWithdrawalAlreadyExistsError,
    CurrencyIsNotConvertableError,
    DepositExistsError,
    DisabledCoin,
    Disapproved,
    DonationFieldRequired,
    Duplicate,
    DuplicateSubscriptionCustomerException,
    DuplicateTransaction,
    DustManualCollectTransactionError,
    DustTransaction,
    ExternalOrderNotCreatedFiatPaymentError,
    FiatMustNotHaveNetworkError,
    FiatPaymentDestinationCurrencyRequiredError,
    FixedRateRequiredError,
    GeneratePreliminaryForDeactivatedShop,
    InsufficientBalance,
    InsufficientNativeCurrency,
    InvalidAddress,
    InvalidChangeCurrencyError,
    InvalidCurrency,
    InvalidDecimals,
    InvalidFiatPaymentCurrencyError,
    InvalidFiatPaymentDestinationCurrencyError,
    InvalidInvoice,
    InvalidMethodOrProviderFiatPaymentError,
    InvalidPaymentCurrencyError,
    InvalidPaymentStatus,
    InvalidShopWalletForWithdrawalError,
    InvalidTransactionHash,
    MultipleDeposit,
    NoDepositError,
    NoHTXWithdrawalTransactionFoundError,
    NonFiatMustHaveNetworkError,
    NotFailedWithdrawalError,
    OTPNotEnabledException,
    PaymentNotConverted,
    RefundedWithdrawalError,
    ServiceUnavailable,
    SubscriptionInactiveError,
    TooManyReferralLinksException,
    TooManyShops,
    TransferToBinanceNotFound,
    TroubleshootTimeLimitError,
    UnableToSendMessage,
    UnavailableNetwork,
    UnderMinimumAcceptedAmount,
)
from backend.srvs.gateway.core.redis import (
    redis,
)
from backend.srvs.gateway.core.settings import (
    ADDRESS_API_URL,
    BINANCE_API_URL,
    BINANCE_QUEUE,
    CHECKOUT_SUBSCRIPTION_URL,
    CRYPTO_DECIMAL_PLACES,
    CRYPTO_MAX_DIGITS,
    CRYSTAL_REQUESTS_QUEUE,
    DISABLE_CONVERSION,
    DISABLE_KYT,
    FIX_FIAT_PAYMENT_DESTINATION_CURRENCY,
    HOTWALLET_AUTOWITHDRAW_LIMIT,
    HTX_API_URL,
    HTX_QUEUE,
    KYT_MAX_ACCEPTABLE_RISK_SCORE,
    LIVE_COIN_WATCH_API_KEY,
    LIVE_COIN_WATCH_API_URL,
    MAX_ESTIMATED_AMOUNT,
    MAX_NUM_REFERRAL_LINKS,
    MAX_NUM_SHOPS,
    MIN_BANK_DEPOSIT_AMOUNT,
    MIN_CONVERTABLE_AMOUNT,
    MOCK_TRANSACTION_DELAYED_RATE,
    NOTIFY_GROUP,
    PAYMENT_EXPIRATION,
    PERCENTAGE_DECIMAL_PLACES,
    PERCENTAGE_MAX_DIGITS,
    PRICE_DECIMALS,
    PRICE_MAX_DIGITS,
    PROSTOR_API_PASSWORD,
    PROSTOR_API_URL,
    PROSTOR_API_USERNAME,
    RABBIT_URL,
    REGEX_VALIDATOR_STRING,
    ROUND_DECIMAL,
    SHOP_NAME_REGEX_VALIDATOR_STRING,
    TELEGRAM_BOT_TOKEN,
    TROUBLESHOOT_MINIMUM_TIMELIMIT,
)
from backend.srvs.gateway.core.utils import (
    random_hmac_secret,
    random_reference,
)
from backend.srvs.gateway.settings import (
    EMAIL_HOST_USER,
)
from backend.types import (
    CrystalTransaction,
    HeightTransaction,
    TransactionType,
    WithdrawTransaction,
)

# region declarations

twilio = TwilioAdapter(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER)
prostor = ProstorAdapter(
    api_url=PROSTOR_API_URL,
    username=PROSTOR_API_USERNAME,
    password=PROSTOR_API_PASSWORD,
)
async_binance = AsyncBinanceClient(rabbit_url=RABBIT_URL, queue=BINANCE_QUEUE)
async_crystal = AsyncCrystalIntelligenceClient(
    rabbit_url=RABBIT_URL,
    queue=CRYSTAL_REQUESTS_QUEUE,
)
binance = BinanceClient(BINANCE_API_URL)
htx = HTXClient(HTX_API_URL)
async_htx = AsyncHTXClient(rabbit_url=RABBIT_URL, queue=HTX_QUEUE)
AFFILIATION_REWARD_RATE = {
    1: Decimal(0.4),
    2: Decimal(0.09),
    3: Decimal(0.01),
}
address_validator = AddressClient(
    api_url=ADDRESS_API_URL,
)
live_coin_watch = LiveCoinWatchAdapter(
    api_url=LIVE_COIN_WATCH_API_URL,
    api_key=LIVE_COIN_WATCH_API_KEY,
    price_decimals=PRICE_DECIMALS,
)
REGEX_VALIDATOR = RegexValidator(REGEX_VALIDATOR_STRING)
SHOP_NAME_REGEX_VALIDATOR = RegexValidator(SHOP_NAME_REGEX_VALIDATOR_STRING)

bot = Bot(token=TELEGRAM_BOT_TOKEN)


# endregion


# region managers


class UserManager(BaseUserManager):
    def create_user(
            self: Self,
            username=None,
            email=None,
            password=None,
            **extra_fields,
    ):
        if not email:
            raise ValueError("User must have email!")

        user = self.model(email=email)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(
            self: Self,
            username=None,
            email=None,
            password=None,
            **extra_fields,
    ):
        user = self.create_user(email=email, password=password)
        user.is_staff = True
        user.is_superuser = True
        user.save(using=self._db)
        return user

    def send_withdrawal_notification(
            self: Self,
            *,
            reference: str,
            user_email: str,
            shop_name: str,
            standard_amount: Decimal,
            standard_currency: str,
            address: str,
            status: str,
    ) -> None:
        users = self.filter(groups__name=NOTIFY_GROUP)
        user: User
        for user in users:
            if not user.telegram_chat_id:
                continue

            with contextlib.suppress(Exception):
                bot.send_withdrawal_notification(
                    reference=reference,
                    user_email=user_email,
                    shop=shop_name,
                    amount=standard_amount,
                    currency=standard_currency,
                    address=address,
                    chat_id=user.telegram_chat_id,
                    status=status,
                )


class NetworkManager(Manager):
    def get_by_natural_key(self: Self, name: str) -> Model:
        return self.get(name=name)


class CurrencyManager(Manager):
    def get_by_natural_key(self: Self, name: str) -> Model:
        return self.get(name=name)

    def update_fiat_availability_for_payment(self: Self):
        changelly_fiat_currencies = changelly.currencies(
            flow=SupportedFlow.SELL,
            type=CurrencyType.FIAT,
        )

        available_fiats_code = []
        for available_fiat in changelly_fiat_currencies:
            available_fiat_code = available_fiat["code"]
            available_fiats_code.append(available_fiat_code)

        enabled_fiats = self.filter(fiat=True, disable=False)
        for fiat in enabled_fiats:
            if fiat.coin.code in available_fiats_code:
                fiat.payment_allowed = True
            else:
                fiat.payment_allowed = False

            fiat.save()


class ShopManager(Manager):
    def get_by_natural_key(self: Self, name: str) -> Shop:
        return self.get(name=name)


class CoinManager(Manager):
    def get_by_natural_key(self: Self, code: str) -> Model:
        return self.get(code=code)


class ShopCurrencyManager(Manager):
    def filter_enabled(self: Self) -> QuerySet:
        return super().filter(currency__disable=False)


class InvoiceManager(Manager):
    def get_by_natural_key(self: Self, address: str) -> Model:
        return self.get(address=address)


class TransactionRequestQuerySet(QuerySet):
    def annotate_type(self: Self) -> QuerySet:
        return super().annotate(
            type=Case(
                When(
                    payment__isnull=False,
                    then=Value("PAYMENT"),
                ),
                When(
                    conversion__isnull=False,
                    then=Value("CONVERSION"),
                ),
                When(
                    withdrawal__isnull=False,
                    then=Value("WITHDRAWAL"),
                ),
                default=Value("NOTHING"),
            ),
        )


class TransactionRequestManager(BaseManager.from_queryset(TransactionRequestQuerySet)):
    pass


class PaymentQuerySet(QuerySet):
    def annotate_currency(self: Self) -> QuerySet:
        return super().annotate(
            currency_name=Concat(
                F("currency__coin__code"),
                Coalesce(
                    F("currency__network__token_standard"),
                    Value(""),
                ),
                output_field=CharField(),
            ),
            currency_=F("currency__name"),
            network_=F("currency__network__name"),
            network_token_standard_=F("currency__network__token_standard"),
            coin_name_=F("currency__coin__name"),
            coin_code_=F("currency__coin__code"),
            coin_is_native_=ExpressionWrapper(
                Q(currency__coin=F("currency__network__native_coin")),
                output_field=BooleanField(),
            ),
        )

    def annotate_address_and_explorer_link(self: Self) -> QuerySet:
        return super().annotate(
            wallet_address_=F("wallet__address"),
            network_explorer_url_=F("currency__network__explorer_url"),
        )

    def annotate_transactions_list(self: Self) -> QuerySet:
        txs = (
            Transaction.objects.filter(
                transaction_request=OuterRef("pk"),
            )
            .annotate(
                data=JSONObject(
                    pk=F("pk"),
                    type=F("type"),
                    hash=F("transaction_hash"),
                    created_at=F("created_at"),
                ),
            )
            .order_by("created_at")
            .values_list("data")
        )
        return super().annotate(txs=ArraySubquery(txs))

    def annotate_deposit_detail(self: Self) -> QuerySet:
        deposits = Transaction.objects.filter(
            transaction_request=OuterRef("pk"),
            type=Transaction.Type.DEPOSIT,
        ).order_by("created_at")
        return super().annotate(
            deposit_hash_=Subquery(deposits.values_list("transaction_hash")[:1]),
            deposit_block_date_=Subquery(deposits.values_list("block_date")[:1]),
        )

    def annotate_standard_amount(self: Self) -> QuerySet:
        return super().annotate(
            standard_amount_=(
                    F("amount") / (Value(10) ** F("currency__coin__decimals"))
            ),
        )

    def annotate_standard_value(self: Self) -> QuerySet:
        return super().annotate(
            standard_value=(
                    F("amount")
                    * F("currency__coin__price")
                    / (Value(10) ** (F("currency__coin__decimals") + Value(PRICE_DECIMALS)))
            ),
        )

    def annotate_invoice_standard_amount(self: Self) -> QuerySet:
        return super().annotate(
            invoice_standard_amount_=(
                    F("preliminary_transaction__invoice__amount")
                    / (Value(10) ** F("currency__coin__decimals"))
            ),
            invoice_coin_code_=(
                F("preliminary_transaction__invoice__currency__coin__code")
            ),
            invoice_network_token_standard_=(
                F("preliminary_transaction__invoice__currency__network__token_standard")
            ),
            invoice_coin_is_native_=(
                ExpressionWrapper(
                    Q(
                        preliminary_transaction__invoice__currency__coin=F(
                            "preliminary_transaction__invoice__currency__network__native_coin",
                        ),
                    ),
                    output_field=BooleanField(),
                )
            ),
        )

    def annotate_standard_received_amount(self: Self) -> QuerySet:
        received_amount = (
            Transaction.objects.filter(
                transaction_request=OuterRef("pk"),
                type__in=(
                    Transaction.Type.DEPOSIT,
                    Transaction.Type.MANUAL_COLLECT,
                ),
            )
            .values("transaction_request_id")
            .annotate(
                total=Sum("amount"),
            )
            .values_list("total")
        )

        return super().annotate(
            standard_received_amount_=ExpressionWrapper(
                Coalesce(Subquery(received_amount), Value(0))
                / (Value(10) ** F("currency__coin__decimals")),
                output_field=DecimalField(),
            ),
        )

    def annotate_standard_outcome_amount(self: Self) -> QuerySet:
        outcome_amount = (
            InternalTransaction.objects.filter(
                transaction_request=OuterRef("pk"),
                type=InternalTransaction.Type.Deposit,
            )
            .values("transaction_request_id")
            .annotate(
                total=Sum("amount"),
            )
            .values_list("total")
        )

        return super().annotate(
            standard_outcome_amount_=ExpressionWrapper(
                Coalesce(Subquery(outcome_amount), Value(0))
                / (Value(10) ** F("currency__coin__decimals")),
                output_field=DecimalField(),
            ),
        )

    def annotate_standard_fee_and_commission(self: Self) -> QuerySet:
        deposit_txs_count = (
            Transaction.objects.filter(
                transaction_request=OuterRef("pk"),
                type__in=(
                    Transaction.Type.DEPOSIT,
                    Transaction.Type.MANUAL_COLLECT,
                ),
            )
            .values("transaction_request_id")
            .annotate(
                count=Count("pk", distinct=True),
            )
            .values_list("count")
        )

        return super().annotate(
            deposit_txs_count=Subquery(deposit_txs_count),
            standard_fee_=ExpressionWrapper(
                ((F("fee") + F("extra_fee")) * Coalesce("deposit_txs_count", Value(1)))
                / (Value(10) ** F("currency__coin__decimals")),
                output_field=DecimalField(),
            ),
            standard_commission_=ExpressionWrapper(
                (F("commission") * Coalesce("deposit_txs_count", Value(1)))
                / (Value(10) ** F("currency__coin__decimals")),
                output_field=DecimalField(),
            ),
        )

    def annotate_preliminary_reference(self: Self) -> QuerySet:
        return super().annotate(
            preliminary_reference_=F("preliminary_transaction__reference"),
            preliminary_model_=Case(
                When(
                    preliminary_transaction__invoice__isnull=False,
                    then=Value("INVOICE"),
                ),
                When(
                    preliminary_transaction__donationlink__isnull=False,
                    then=Value("DONATION"),
                ),
                When(
                    preliminary_transaction__subscription__isnull=False,
                    then=Value("SUBSCRIPTION"),
                ),
                When(
                    preliminary_transaction__poslink__isnull=False,
                    then=Value("POS"),
                ),
                When(
                    preliminary_transaction__masswithdrawal__isnull=False,
                    then=Value("MASSWITHDRAWAL"),
                ),
                default=Value("DIRECT"),
            ),
        )


class PaymentManager(BaseManager.from_queryset(PaymentQuerySet)):
    def update_expired_date(self: Self) -> NoReturn:
        now = timezone.now()
        payments = self.get_queryset().filter(
            due_date__lt=now,
            expired_at__isnull=True,
            confirmed_at__isnull=True,
            rejected_at__isnull=True,
            transactions__isnull=True,
            method=TransactionRequest.Method.ONLINE,
        )

        for payment in payments:
            payment.expired_at = now
            payment.save()


class FiatPaymentQuerySet(QuerySet):
    def annotate_currency(self: Self) -> QuerySet:
        return super().annotate(
            currency_name=Concat(
                F("currency__coin__code"),
                Coalesce(
                    F("currency__network__token_standard"),
                    Value(""),
                ),
                output_field=CharField(),
            ),
            currency_=F("currency__name"),
            coin_code_=F("currency__coin__code"),
        )

    def annotate_destination_currency(self: Self) -> QuerySet:
        return super().annotate(
            destination_currency_name=Concat(
                F("destination_currency__coin__code"),
                Coalesce(
                    F("destination_currency__network__token_standard"),
                    Value(""),
                ),
                output_field=CharField(),
            ),
            destination_currency_=F("destination_currency__name"),
            destination_network_=F("destination_currency__network__name"),
            destination_network_token_standard_=F(
                "destination_currency__network__token_standard",
            ),
            destination_coin_code_=F("destination_currency__coin__code"),
            destination_coin_is_native_=ExpressionWrapper(
                Q(
                    destination_currency__coin=F(
                        "destination_currency__network__native_coin",
                    ),
                ),
                output_field=BooleanField(),
            ),
        )

    def annotate_standard_amount(self: Self) -> QuerySet:
        return super().annotate(
            standard_amount_=(
                    F("amount") / (Value(10) ** F("currency__coin__decimals"))
            ),
        )

    def annotate_standard_received_amount(self: Self) -> QuerySet:
        return super().annotate(
            standard_received_amount_=ExpressionWrapper(
                Coalesce(F("received_amount"), Value(0))
                / (Value(10) ** F("currency__coin__decimals")),
                output_field=DecimalField(),
            ),
        )

    def annotate_standard_outcome_amount(self: Self) -> QuerySet:
        outcome_amount = (
            InternalTransaction.objects.filter(
                transaction_request=OuterRef("pk"),
                type=InternalTransaction.Type.Deposit,
            )
            .values("transaction_request_id")
            .annotate(
                total=Sum("amount"),
            )
            .values_list("total")
        )

        return super().annotate(
            standard_outcome_amount_=ExpressionWrapper(
                Coalesce(Subquery(outcome_amount), Value(0))
                / (Value(10) ** F("destination_currency__coin__decimals")),
                output_field=DecimalField(),
            ),
        )

    def annotate_standard_value(self: Self) -> QuerySet:
        return super().annotate(
            standard_value=(
                    F("amount")
                    * F("currency__coin__price")
                    / (Value(10) ** (F("currency__coin__decimals") + Value(PRICE_DECIMALS)))
            ),
        )

    def annotate_standard_fee_and_commission(self: Self) -> QuerySet:
        return super().annotate(
            standard_fee_=ExpressionWrapper(
                (F("fee") + F("extra_fee"))
                / (Value(10) ** F("currency__coin__decimals")),
                output_field=DecimalField(),
            ),
            standard_commission_=ExpressionWrapper(
                F("commission") / (Value(10) ** F("currency__coin__decimals")),
                output_field=DecimalField(),
            ),
        )

    def annotate_preliminary_reference(self: Self) -> QuerySet:
        return super().annotate(
            preliminary_reference_=F("preliminary_transaction__reference"),
        )


class FiatPaymentManager(BaseManager.from_queryset(FiatPaymentQuerySet)):
    pass


class ReferralLinkManager(Manager):
    def get_queryset(self: Self):
        return super().get_queryset().filter(is_deleted=False)


class SubscriptionCustomerManager(Manager):
    def send_emails(self: Self):
        subscription_customers: QuerySet[
            SubscriptionCustomer
        ] = self.get_queryset().filter(
            Q(subscription__active=True)
            & Q(is_deleted=False)
            & (
                    (Q(payments__isnull=True) & Q(sent_at__isnull=True))
                    | (
                            Q(
                                payments__confirmed_at__isnull=False,
                                payments__confirmed_at__gt=(
                                        F("payments__confirmed_at")
                                        + timedelta(days=1) * F("subscription__interval_day")
                                ),
                            )
                            & Q(
                        sent_at__gt=(
                                F("sent_at")
                                + timedelta(days=1) * F("subscription__interval_day")
                        ),
                    )
                    )
            ),
        )

        for subscription_customer in subscription_customers:
            msg_html = render_to_string(
                "merchant/invite_subscription_customer_email.html",
                {
                    "shop": subscription_customer.subscription.shop.name,
                    "link": f"{CHECKOUT_SUBSCRIPTION_URL}"
                            f"{subscription_customer.pk}/",
                },
            )
            send_mail(
                subject=subscription_customer.subscription.shop.name,
                from_email=EMAIL_HOST_USER,
                message="",
                html_message=msg_html,
                recipient_list=[subscription_customer.email],
                fail_silently=False,
            )
            subscription_customer.sent_at = timezone.now()
            subscription_customer.save()


# endregion


# region choices


class PermissionType(TextChoices):
    DISABLED: str = "DISABLED"
    VIEW: str = "VIEW"
    CHANGE: str = "CHANGE"


# endregion


# region models


class BaseAbstractModel(Model):
    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    created_at: DateTimeField[datetime] = DateTimeField(
        default=timezone.now,
        db_index=True,
    )
    modified_at: DateTimeField[datetime] = DateTimeField(
        auto_now=True,
        db_index=True,
    )

    class Meta:
        abstract = True


class User(AbstractUser):
    class Status(TextChoices):
        NEW: str = "NEW"
        GREETINGS: str = "GREETINGS"
        CREATED: str = "CREATED"
        PENDING: str = "PENDING"
        APPROVED: str = "APPROVED"
        DISAPPROVED: str = "DISAPPROVED"

    id: UUIDField[str] = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    username: CharField[str] = CharField(
        max_length=50,
        null=True,
        blank=True,
    )
    email: EmailField[str] = EmailField(
        max_length=255,
        unique=True,
    )
    country: CharField[str] = CharField(max_length=50, null=True, blank=True)
    language: CharField[str] = CharField(max_length=50, null=True, blank=True)
    phone: PhoneNumberField[str] = PhoneNumberField(null=True, blank=True)
    allowed_ip: CharField[str] = CharField(max_length=39, null=True, blank=True)
    company: CharField[str] = CharField(max_length=50, null=False, blank=True)
    referral_link: ForeignKey[ReferralLink] = ForeignKey(
        to="ReferralLink",
        on_delete=RESTRICT,
        related_name="registered_users",
        db_index=True,
        null=True,
        blank=True,
    )
    default_shop: ForeignKey[Shop] = ForeignKey(
        to="Shop",
        on_delete=RESTRICT,
        related_name="default_shop_users",
        null=True,
        blank=True,
    )
    greetings_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    kyc_created_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    kyc_pending_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    kyc_approved_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    kyc_disapproved_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    status: CharField[str] = CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    kyc_applicant_id: CharField[str] = CharField(
        max_length=24,
        null=True,
        blank=True,
    )
    telegram_chat_id: CharField[str] = CharField(
        max_length=24,
        null=True,
        blank=True,
    )
    timezone: CharField[str] = CharField(default="UTC", max_length=50)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    def save(self: Self, *args, **kwargs):
        self.email = self.email.lower()
        adding = self._state.adding

        if self.greetings_at is not None:
            self.status = User.Status.GREETINGS

        with db_transaction.atomic():
            if adding:
                shop: Shop = Shop.objects.create(name="default", owner=self)
                self.default_shop = shop
            super().save(*args, **kwargs)

    @property
    def shops(self: Self) -> ManyToManyField[list[Shop]]:
        raise NotImplementedError

    @property
    def available_shops(self: Self) -> QuerySet[Shop]:
        return Shop.objects.filter(
            Q(owner=self) | Q(members=self),
        ).distinct("id")

    @property
    def last_login_ip(self: Self) -> str:
        last_session = (
            Session.objects.filter(
                user=self,
            )
            .order_by("created_at")
            .last()
        )
        return last_session.ip_address

    @property
    def has_otp(self: Self) -> bool:
        devices = devices_for_user(self, confirmed=True)
        devices = list(devices)
        return len(devices) > 0

    @property
    def tokens(self: Self) -> QuerySet:
        raise NotImplementedError

    def update_kyc_state(self: Self, details: dict) -> None:
        match details["type"]:
            case "applicantCreated":
                self.kyc_created_at = timezone.now()
            case "applicantPending":
                self.kyc_pending_at = timezone.now()
            case "applicantReviewed" | "applicantWorkflowCompleted":
                if details["reviewResult"]["reviewAnswer"] == "GREEN":
                    self.kyc_applicant_id = details["applicantId"]
                    self.kyc_approved_at = timezone.now()
                    self.kyc_disapproved_at = None
                    self.update_kyc()
                else:
                    self.kyc_disapproved_at = timezone.now()
                    self.kyc_approved_at = None
        self.save()

    def approve_kyc(self):
        self.kyc_approved_at = timezone.now()
        self.kyc_disapproved_at = None
        self.status = self.Status.APPROVED

        self.save()

    def disapprove_kyc(self):
        self.kyc_disapproved_at = timezone.now()
        self.kyc_approved_at = None
        self.status = self.Status.DISAPPROVED

        self.save()

    def send_phone_otp(self: Self, phone: PhoneNumber):
        code = randint(100000, 999999)
        message = f"Hi there! Welcome to Zion. Your verification code is {code}."

        if phone.country_code and str(phone.country_code) == "7":  # Russia country code
            try:
                prostor.send(body=message, to=str(phone))
            except ProstorSendMessageError:
                raise UnableToSendMessage(
                    f"Unable to send message to {phone} with prosto.",
                )
        else:
            try:
                twilio.send(body=message, to=str(phone))
            except TwilioSendMessageError:
                raise UnableToSendMessage(
                    f"Unable to send message to {phone} with twilio",
                )

        redis.set(
            f"user:{self.id}",
            {
                "phone": str(phone),
                "code": code,
            },
            expire=120,
        )

    def verify_phone_otp(self: Self, verification_code: int) -> bool:
        user_details = redis.get(f"user:{self.id}")

        if user_details is None:
            # The verification code has expired.
            return False

        if verification_code == user_details["code"]:
            return True

        return False

    def verify_otp(self: Self, token):
        devices = self._get_otp_devices()
        device = devices[0]
        return device.verify_token(token)

    def get_otp_secret(self: Self):
        devices = self._get_otp_devices()
        otp_device = devices[0]

        secret = get_device_base32_secret(otp_device)
        return secret

    def _get_otp_devices(self: Self):
        devices = devices_for_user(self, confirmed=True)
        devices = list(devices)
        if not len(devices):
            raise OTPNotEnabledException

        return devices

    @property
    def support_permissions(self: Self):
        support_tabs = {
            "dashboard": [
                DailyTotalDepositStatsViewTable,
                DailyTotalNetworkStatsViewTable,
                MonthlyTotalBalanceViewTable,
            ],
            "users": [
                User,
            ],
            "shops": [
                Shop,
            ],
            "blockchain_txs": [
                Transaction,
            ],
            "txs": [
                Payment,
                Withdrawal,
                Conversion,
            ],
            "currencies": [
                Currency,
            ],
            "sessions": [
                Session,
            ],
            "wallets": [
                ShopWallet,
            ],
            "ips": [
                ShopIP,
            ],
        }

        self_groups: list = self.groups.values_list("pk", flat=True)
        groups_permissions = (
            Group.objects.prefetch_related("permissions")
            .filter(
                id__in=self_groups,
            )
            .values_list("permissions__codename", flat=True)
        )

        view_actions = ["view"]
        change_actions = ["add", "change", "delete"]

        support_privileges = {}
        for tab, models in support_tabs.items():
            tab_change_privilege = True
            for model in models:
                # checking change privilege
                for action in change_actions:
                    model_name = model.__name__.lower()
                    model_privilege = f"{action}_{model_name}"

                    if model_privilege not in groups_permissions:
                        tab_change_privilege = False
                        break

            if tab_change_privilege:
                support_privileges[tab] = PermissionType.CHANGE
                continue

            tab_view_privilege = True
            for model in models:
                # checking view privilege
                for action in view_actions:
                    model_name = model.__name__.lower()
                    model_privilege = f"{action}_{model_name}"
                    if model_privilege not in groups_permissions:
                        tab_view_privilege = False
                        break

            if tab_view_privilege:
                support_privileges[tab] = PermissionType.VIEW
                continue

            support_privileges[tab] = PermissionType.DISABLED

        return support_privileges

    @staticmethod
    def contact_us(name: str, phone: str):
        msg_html = render_to_string(
            "merchant/user_contact_us.html",
            {
                "name": name,
                "phone": phone,
            },
        )
        send_mail(
            subject="User requests support",
            from_email=EMAIL_HOST_USER,
            message="",
            html_message=msg_html,
            recipient_list=(EMAIL_HOST_USER,),
            fail_silently=False,
        )


class SupportGroup(Group):
    ips = ArrayField(
        GenericIPAddressField(),
        blank=True,
        null=True,
    )


class ReferralLink(BaseAbstractModel):
    class PageType(TextChoices):
        WEBSITE: str = "WEBSITE"
        REGISTER: str = "REGISTER"

    name: CharField = CharField(max_length=50)
    page: CharField[str] = CharField(
        max_length=25,
        choices=PageType.choices,
        default=PageType.WEBSITE,
        db_index=True,
    )
    shop: ForeignKey[Shop] = ForeignKey(
        to="Shop",
        on_delete=RESTRICT,
        related_name="referral_links",
        db_index=True,
        null=True,
        blank=True,
    )
    slug: SlugField[str] = SlugField(max_length=200, unique=True)
    default: BooleanField[bool] = BooleanField(default=False)
    visited_count: IntegerField = IntegerField(default=0)
    is_deleted: BooleanField[bool] = BooleanField(default=False, null=False)

    class Meta:
        ordering = ["-created_at"]

    objects = ReferralLinkManager()

    @property
    def earnings(self: Self) -> float:
        txs = InternalTransaction.objects.filter(
            shop=self.shop,
            transaction_request__payment__preliminary_transaction__shop__owner__referral_link__id=self.id,
        )
        return InternalTransaction.transactions_accumulated(txs)

    @property
    def registered_users(self: Self) -> QuerySet[User]:
        raise NotImplementedError

    @property
    def registrations_count(self: Self) -> int:
        return self.registered_users.count()

    def soft_delete(self: Self):
        if self.default:
            raise ValidationError("Default referral link could not be deleted.")

        self.is_deleted = True
        self.slug = str(self.id)
        self.save()

    def __str__(self: Self):
        return self.slug

    def save(self: Self, *args, **kwargs) -> None:
        adding = self._state.adding

        if adding:
            referral_links_count = self.shop.referral_links.count()
            if referral_links_count + 1 > MAX_NUM_REFERRAL_LINKS:
                raise TooManyReferralLinksException(
                    detail=f"You have created {referral_links_count} referral links."
                           f" Can not create more.",
                )
        super().save(*args, **kwargs)


class Session(BaseAbstractModel):
    user: ForeignKey = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="login_sessions",
        db_index=True,
    )
    ip_address: CharField = CharField(max_length=39)
    ordering_fields = ["-created_at"]


class Network(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    native_coin: OneToOneField[Coin] = OneToOneField(
        to="Coin",
        on_delete=RESTRICT,
        related_name="native_network",
        null=True,
        blank=True,
    )
    hot_wallet: TextField[str] = TextField()
    hot_wallet_secret: TextField[str] = TextField()
    bank_wallet: TextField[str] = TextField(null=True, blank=True)
    bank_balance: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
        blank=True,
    )
    delegate_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
        blank=True,
    )
    token_standard: TextField[str] = TextField(
        unique=True,
        max_length=10,
        null=True,
        blank=True,
    )
    api: TextField[str] = TextField()
    explorer_url: TextField[str] = TextField(null=True, blank=True)
    min_confirmation: SmallIntegerField[str] = SmallIntegerField(default=10)

    fee_fluctuate: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )

    delegate_energy_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
        blank=True,
    )
    objects = NetworkManager()

    def __str__(self: Self) -> str:
        return self.name

    def natural_key(self: Self) -> tuple:
        return (self.name,)

    @property
    def async_blockchain_client(self: Self) -> AsyncBlockchainClient:
        return AsyncBlockchainClient(
            rabbit_url=RABBIT_URL,
            queue=f"{self.native_coin.code.lower()}-requests",
        )

    @property
    def blockchain_client(self: Self) -> BlockchainClient:
        return BlockchainClient(
            api_url=self.api,
        )

    @property
    def async_extractor_client(self: Self) -> AsyncExtractorClient:
        return AsyncExtractorClient(
            rabbit_url=RABBIT_URL,
            queue=f"{self.native_coin.code.lower()}-wallets",
        )

    @property
    def standard_hotwallet_nativecoin_balance(self):
        hotwallet_nativecoin_balance = self.blockchain_client.get_balance(
            self.hot_wallet,
            self.native_coin.code,
        )
        standard_hotwallet_nativecoin_balance = hotwallet_nativecoin_balance / (
                10 ** self.native_coin.decimals
        )

        return standard_hotwallet_nativecoin_balance

    @property
    def standard_balance(self: Self) -> float:
        if not self.bank_balance:
            return 0
        return float(self.bank_balance / (10 ** self.native_coin.decimals))

    def get_balance(self: Self) -> int:
        return self.blockchain_client.get_balance(self.bank_wallet)

    def buy(
            self: Self,
            amount: float,
            hot_wallet_address: str,
            hot_wallet_pk: str,
            user_id: str,
    ):
        if amount < MIN_BANK_DEPOSIT_AMOUNT:
            raise UnderMinimumAcceptedAmount(
                f"Minimum accepted amount for this currency is "
                f"({MIN_BANK_DEPOSIT_AMOUNT:.2f} USD)",
            )

        with db_transaction.atomic():
            user = User.objects.get(id=user_id)

            withdrawal: Withdrawal = Withdrawal.objects.create(
                currency=self.native_coin.currencies.first(),
                amount=decimal.Decimal(
                    amount * 10 ** self.native_coin.decimals,
                ),
                address=self.bank_wallet,
                user=user,
                approved_at=timezone.now(),
                type=Withdrawal.Type.BANK_WITHDRAWAL,
                fee=0,
                commission=0,
            )

            transaction: WithdrawTransaction = {
                "withdrawal_id": str(withdrawal.id),
                "sender": hot_wallet_address,
                "receiver": self.bank_wallet,
                "amount": int(withdrawal.amount),
                "currency": withdrawal.currency.name,
                "private_key": hot_wallet_pk,
            }
            self.async_blockchain_client.send_withdraw_transaction(transaction)

    def generate_wallet(self: Self, number: int):
        for _ in range(number):
            if self.native_coin.code not in ("ETH", "TON", "BNB"):
                try:
                    raw_wallet = self.blockchain_client.get_wallet()
                except requests.exceptions.ConnectionError:
                    raise ServiceUnavailable(
                        detail=f"{self.name} API is unavailable",
                    )
            else:
                raise ServiceUnavailable(
                    detail=f"{self.name} API is unavailable",
                )
            wallet = Wallet(
                private_key=raw_wallet["private_key"],
                address=raw_wallet["address"],
                network=self,
            )
            wallet.save()

    def generate_one_wallet(self: Self) -> Wallet:
        try:
            raw_wallet = self.blockchain_client.post_wallet()
        except requests.exceptions.ConnectionError:
            raise ServiceUnavailable(
                detail=f"{self.name} API is unavailable",
            )
        wallet = Wallet(
            private_key=raw_wallet["private_key"],
            address=raw_wallet["address"],
            network=self,
        )
        wallet.save()
        return wallet

    def get_wallet(self: Self) -> Wallet:
        if self.native_coin.code in ("ETH", "TON", "BNB"):
            wallet = self.generate_one_wallet()
            wallet.read_at = timezone.now()
            wallet.save()
            return wallet
        else:
            with db_transaction.atomic():
                wallet: Wallet = Wallet.objects.filter(
                    network=self,
                    read_at__isnull=True,
                ).first()
                if not wallet:
                    wallet = (
                        Wallet.objects.filter(
                            network=self,
                            read_at__isnull=False,
                        )
                        .order_by("read_at")
                        .first()
                    )
                    if not wallet:
                        raise UnavailableNetwork

                wallet.read_at = timezone.now()
                wallet.save()
                return wallet

    @property
    def wallet_count(self: Self):
        count = (
            Wallet.objects.filter(
                network=self,
            )
            .order_by("read_at")
            .count()
        )
        return count

    @property
    def unused_wallet_count(self: Self):
        count = (
            Wallet.objects.filter(
                network=self,
                read_at__isnull=True,
            )
            .order_by("read_at")
            .count()
        )
        return count


class Coin(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    code: TextField[str] = TextField(unique=True)
    fluctuate: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        default=0,
    )
    decimals: SmallIntegerField[int] = SmallIntegerField()
    networks: ManyToManyField = ManyToManyField(
        to="Network",
        related_name="currencies",
        through="Currency",
    )
    price: DecimalField[Decimal] = DecimalField(
        max_digits=PRICE_MAX_DIGITS + PRICE_DECIMALS,
        decimal_places=0,
        default=0,
    )
    conversion_allowed_decimals: SmallIntegerField = SmallIntegerField()

    objects = CoinManager()

    def __str__(self: Self) -> str:
        return f"{self.name} ({self.code})"

    def natural_key(self: Self) -> tuple:
        return (self.code,)

    @property
    def standard_price(self: Self) -> float:
        return self.price / 10 ** PRICE_DECIMALS

    def get_price_history(self: Self, time: int) -> int:
        return live_coin_watch.get_currency_price_history(self.code, time)


class Currency(BaseAbstractModel):
    name: TextField[str] = TextField(unique=True)
    coin: ForeignKey[Coin] = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
        related_name="currencies",
    )
    network: ForeignKey[Network] = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
        null=True,
        blank=True,
    )
    fee: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )
    htx_withdrawal_fee: FloatField[float] = FloatField(default=0)
    convertable: BooleanField[bool] = BooleanField(default=False)
    disable: BooleanField[bool] = BooleanField(default=False, null=False)
    popular: BooleanField[bool] = BooleanField(default=False, null=False)
    stable: BooleanField[bool] = BooleanField(default=False, null=False)
    fiat: BooleanField[bool] = BooleanField(default=False)
    payment_allowed: BooleanField[bool] = BooleanField(default=True)

    objects = CurrencyManager()

    class Meta:
        verbose_name_plural = "currencies"

    def __str__(self: Self) -> str:
        return self.name

    def save(self: Self, *args: list, **kwargs: dict) -> NoReturn:
        adding = self._state.adding

        if self.fiat and self.network is not None:
            raise FiatMustNotHaveNetworkError

        if (not self.fiat) and self.network is None:
            raise NonFiatMustHaveNetworkError

        super().save(*args, **kwargs)

        if adding:
            with db_transaction.atomic():
                shops: QuerySet[Shop] = Shop.objects.all()
                for shop in shops:
                    ShopCurrency.objects.create(shop=shop, currency=self)

    def natural_key(self: Self) -> tuple:
        return (self.name,)

    @property
    def standard_name(self: Self) -> str:
        token_standard = None
        if self.network:
            token_standard = self.network.token_standard

        standard_name = self.coin.code
        if token_standard and self.coin.code != self.network.native_coin.code:
            standard_name += f" ({token_standard})"

        return standard_name

    @property
    def native(self: Self) -> bool:
        return self.network.native_coin == self.coin

    @property
    def async_blockchain_client(self: Self) -> AsyncBlockchainClient:
        return self.network.async_blockchain_client

    @property
    def blockchain_client(self: Self) -> BlockchainClient:
        return self.network.blockchain_client

    @property
    def standard_fee(self: Self) -> float:
        currency_fee = self.calculated_fee / (10 ** self.coin.decimals)
        return currency_fee

    @property
    def calculated_fee(self: Self) -> int:
        fee = self.fee
        if not self.native:
            native_currency = Currency.objects.get(
                coin=self.network.native_coin,
            )
            fee += native_currency.fee * 2

            # Convert decimal points from native coin to payment coin
            fee = fee / 10 ** self.network.native_coin.decimals
            fee = fee * 10 ** self.coin.decimals
        native_rate = self.network.native_coin.price / self.coin.price

        fee *= native_rate
        fee += fee * self.network.fee_fluctuate

        return fee

    @property
    def original_fee(self: Self) -> float:
        native_price = self.network.native_coin.price / 10 ** PRICE_DECIMALS
        standard_fee = self.fee / (10 ** self.network.native_coin.decimals)

        return standard_fee * native_price

    @property
    def standard_hotwallet_balance(self) -> int:
        hotwallet_balance = self.network.blockchain_client.get_balance(
            self.network.hot_wallet,
            self.name,
        )
        standard_hotwallet_balance = hotwallet_balance / (10 ** self.coin.decimals)

        return standard_hotwallet_balance

    @property
    def external_conversion_status(self: Self) -> bool:
        if not self.convertable:
            return False

        coin_code = self.coin.code.lower()
        network_token = ""
        if self.network.token_standard:
            network_token = self.network.token_standard.lower()

        currency_info = htx.get_currency(coin_code, network_token)

        if currency_info["deposit_status"] and currency_info["withdraw_status"]:
            return True

        return False

    @property
    def external_conversion_withdrawal_fee(self: Self) -> float:
        coin_code = self.coin.code.lower()
        network_token = ""
        if self.network.token_standard:
            network_token = self.network.token_standard.lower()

        currency_info = htx.get_currency(coin_code, network_token)

        return float(currency_info["withdraw_fee"])


class Shop(BaseAbstractModel):
    name: TextField[str] = TextField(
        validators=[SHOP_NAME_REGEX_VALIDATOR],
    )
    owner: ForeignKey[User] = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="owned_shops",
        db_index=True,
    )
    members: ManyToManyField[User] = ManyToManyField(
        to=User,
        related_name="shops",
        through="Member",
        db_index=True,
    )
    active: BooleanField[bool] = BooleanField(default=True)
    webhook_url: URLField[str] = URLField(null=True, blank=True)
    website_link: URLField[str] = URLField(null=True, blank=True)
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
    currencies: ManyToManyField = ManyToManyField(
        to="Currency",
        related_name="shops",
        through="ShopCurrency",
    )
    commission_rate: DecimalField[Decimal] = DecimalField(
        max_digits=5,
        decimal_places=4,
        default=0.01,
    )
    auto_convert_currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        db_index=True,
        null=True,
        blank=True,
    )
    auto_convert: BooleanField[bool] = BooleanField(default=False, null=False)
    hmac_secret: CharField[str] = CharField(
        default=random_hmac_secret,
        max_length=32,
    )
    mock: BooleanField = BooleanField(null=False, default=False)
    popular_enabled: BooleanField = BooleanField(null=False, default=True)
    stable_enabled: BooleanField = BooleanField(null=False, default=True)
    other_enabled: BooleanField = BooleanField(null=False, default=True)
    auto_withdraw: BooleanField = BooleanField(default=False)
    success_url: URLField = URLField(null=True, blank=True)
    cancel_url: URLField = URLField(null=True, blank=True)

    objects = ShopManager()

    def __str__(self: Self) -> str:
        return self.name

    def save(self: Self, *args: list, **kwargs: dict) -> None:
        adding = self._state.adding

        if adding:
            shops_count = self.owner.owned_shops.count()
            if shops_count + 1 > MAX_NUM_SHOPS:
                raise TooManyShops(
                    detail=f"You have created {shops_count} shops."
                           f" Can not create more.",
                )

            with db_transaction.atomic():
                super().save(*args, **kwargs)
                for currency in Currency.objects.all():
                    ShopCurrency.objects.create(
                        shop=self,
                        currency=currency,
                    )

                ReferralLink.objects.create(
                    name="default",
                    shop=self,
                    default=True,
                    slug=str(uuid4()),
                )
            return
        else:
            old: Shop = self.__class__.objects.get(pk=self.pk)
            # apply coin groups
            if old.popular_enabled != self.popular_enabled:
                ShopCurrency.objects.filter(
                    currency__popular=True,
                    shop=self,
                ).update(
                    active=self.popular_enabled,
                )
            if old.stable_enabled != self.stable_enabled:
                ShopCurrency.objects.filter(
                    currency__stable=True,
                    shop=self,
                ).update(
                    active=self.stable_enabled,
                )
            if old.other_enabled != self.other_enabled:
                ShopCurrency.objects.filter(
                    Q(currency__stable=False) and Q(currency__popular=False),
                    shop=self,
                ).update(active=self.other_enabled)

        super().save(*args, **kwargs)

    def natural_key(self: Self) -> tuple:
        return (self.name,)

    @property
    def referral_links(self: Self) -> ForeignKey[QuerySet]:
        raise NotImplementedError

    @property
    def default_referral_link(self: Self) -> ReferralLink:
        return ReferralLink.objects.filter(shop=self, default=True).first()

    @property
    def estimated_balance(self: Self) -> dict:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(shop=self.id, currency__disable=False)
        internal_txs_annotated = InternalTransaction.annotate_estimated_value(
            internal_txs,
        )

        ins = Sum(
            F("estimated_price"),
            filter=Q(type=InternalTransaction.Type.Deposit),
        )
        outs = Sum(
            F("estimated_price"),
            filter=Q(type=InternalTransaction.Type.Withdraw),
        )

        balances = internal_txs_annotated.values(
            "currency",
        ).annotate(
            balance=(
                    Coalesce(ins, decimal.Decimal(0)) - Coalesce(outs, decimal.Decimal(0))
            ),
            currency_name=F("currency__name"),
        )

        balances_aggregated = balances.aggregate(total=Sum("balance"))

        total = 0
        if balances_aggregated["total"]:
            total = balances_aggregated["total"]

        result = {
            "balance": total,
        }
        return result

    @property
    def balances(self: Self):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self.id,
            currency__disable=False,
        )

        ins = Sum(
            (F("amount")),
            filter=Q(type=InternalTransaction.Type.Deposit),
        )
        outs = Sum(
            (F("amount")),
            filter=Q(type=InternalTransaction.Type.Withdraw),
        )

        internal_txs_grouped_by = (
            internal_txs.values(
                "currency",
            )
            .annotate(
                balance=(
                        Coalesce(ins, decimal.Decimal(0))
                        - Coalesce(outs, decimal.Decimal(0))
                ),
                currency_name=F("currency__name"),
                currency_disable=F("currency__disable"),
                currency_fiat=F("currency__fiat"),
                network_token_standard=F("currency__network__token_standard"),
                coin_is_native=ExpressionWrapper(
                    Q(currency__coin=F("currency__network__native_coin")),
                    output_field=BooleanField(),
                ),
                coin_name=F("currency__coin__name"),
                coin_code=F("currency__coin__code"),
                coin_decimals=F("currency__coin__decimals"),
                value=(F("balance") * F("currency__coin__price"))
                      / (10 ** (F("currency__coin__decimals") + PRICE_DECIMALS)),
            )
            .annotate(
                balance=F("balance") / (10 ** F("coin_decimals")),
            )
        )

        balances_total = internal_txs_grouped_by.aggregate(total_value=Sum("value"))
        total = balances_total.get("total_value")
        if total and total > Decimal(0):
            internal_txs_grouped_by = internal_txs_grouped_by.annotate(
                percentage=(
                        (F("value") * Value(99.99, output_field=DecimalField()))
                        / Value(total, output_field=DecimalField())
                ),
            )

            internal_txs_grouped_by = internal_txs_grouped_by.order_by("-percentage")
        else:
            internal_txs_grouped_by = internal_txs_grouped_by.order_by("-value")

        return internal_txs_grouped_by

    @property
    def affiliate_balances(self: Self):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(shop=self.id, currency__disable=False)
        ins = Sum(
            (F("amount") / 10 ** F("currency__coin__decimals")),
            filter=Q(type=InternalTransaction.Type.Affiliate),
        )
        outs = Sum(
            (F("amount") / 10 ** F("currency__coin__decimals")),
            filter=Q(type=InternalTransaction.Type.Withdraw_Affiliate),
        )

        internal_txs_grouped_by = internal_txs.values(
            "currency",
        ).annotate(
            balance=(
                    Coalesce(ins, decimal.Decimal(0)) - Coalesce(outs, decimal.Decimal(0))
            ),
            currency_name=F("currency__name"),
            currency_disable=F("currency__disable"),
            currency_fiat=F("currency__fiat"),
            coin_is_native=ExpressionWrapper(
                Q(currency__coin=F("currency__network__native_coin")),
                output_field=BooleanField(),
            ),
            coin_name=F("currency__coin__name"),
            coin_code=F("currency__coin__code"),
        )
        internal_txs_grouped_by = internal_txs_grouped_by.order_by("-balance")
        return internal_txs_grouped_by

    @property
    def ips(self: Self) -> QuerySet:
        raise NotImplementedError

    @property
    def wallets(self: Self) -> QuerySet:
        raise NotImplementedError

    @property
    def enabled_currencies(self: Self) -> QuerySet:
        return self.shopcurrency_set.filter_enabled()

    def update(
            self,
            name: str | None = None,
            active: bool | None = None,
            webhook_url: str | None = None,
    ):
        if name is not None:
            self.name = name

        if active is not None:
            self.active = active

        if webhook_url is not None:
            self.webhook_url = webhook_url

        self.save()

    def balance(self: Self, currency: Currency) -> int:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self.id,
            currency=currency,
        )
        ins = Sum(
            F("amount"),
            filter=Q(type=InternalTransaction.Type.Deposit),
        )
        outs = Sum(
            F("amount"),
            filter=Q(type=InternalTransaction.Type.Withdraw),
        )

        internal_txs_grouped_by = (
            internal_txs.values(
                "currency",
            )
            .annotate(
                balance=(
                        Coalesce(ins, decimal.Decimal(0))
                        - Coalesce(outs, decimal.Decimal(0))
                ),
                currency_name=F("currency__name"),
            )
            .order_by("balance")
        )

        if not internal_txs_grouped_by.exists():
            return 0

        return internal_txs_grouped_by.first().get("balance")

    def affiliate_balance(self: Self) -> int:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self.id,
            type__in=(
                InternalTransaction.Type.Affiliate,
                InternalTransaction.Type.Withdraw_Affiliate,
            ),
        )
        ins = Sum(
            F("amount"),
            filter=Q(type=InternalTransaction.Type.Affiliate),
        )
        outs = Sum(
            F("amount"),
            filter=Q(type=InternalTransaction.Type.Withdraw_Affiliate),
        )

        internal_txs_grouped_by = (
            internal_txs.values(
                "currency",
            )
            .annotate(
                balance=(
                        Coalesce(ins, decimal.Decimal(0))
                        - Coalesce(outs, decimal.Decimal(0))
                ),
            )
            .order_by("balance")
        )

        if not internal_txs_grouped_by.exists():
            return 0

        return internal_txs_grouped_by.first().get("balance")

    def get_total_deposits_per_interval(
            self,
            since: date,
            until: date,
            interval: str = "day",
    ) -> QuerySet[Invoice]:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self.id,
            transaction_request__payment__isnull=False,
        )
        ins = Sum(
            InternalTransaction.estimated_value_calculator(),
            filter=Q(type=InternalTransaction.Type.Deposit),
        )

        internal_txs = (
            internal_txs.annotate(
                date=Trunc("created_at", interval),
            )
            .filter(
                date__gte=since,
                date__lte=until,
            )
            .annotate(
                total=(Coalesce(ins, decimal.Decimal(0))),
            )
            .values(
                "date",
            )
            .annotate(
                sum=Coalesce("total", decimal.Decimal(0)),
            )
        )

        return internal_txs

    def get_total_deposits_summary(self: Self) -> dict:
        result = {
            "all_time": self._get_total_deposits_all_time(),
        }

        today = timezone.now().date()
        last_month_beginning = today - timedelta(days=30)

        invoices = self.get_total_deposits_per_interval(
            last_month_beginning,
            today,
        )

        # last month
        last_month_aggregated = invoices.aggregate(total_sum=Sum("sum"))
        result["last_month"] = 0
        if last_month_aggregated["total_sum"]:
            result["last_month"] = last_month_aggregated["total_sum"]

        # last week
        last_week_beginning = today - timedelta(days=7)
        last_week_aggregated = invoices.filter(
            date__gte=last_week_beginning,
            date__lte=today,
        ).aggregate(total_sum=Sum("sum"))
        result["last_week"] = 0
        if last_week_aggregated["total_sum"]:
            result["last_week"] = last_week_aggregated["total_sum"]

        # today
        today_aggregated = invoices.filter(date=today).aggregate(
            total_sum=Sum("sum"),
        )
        result["today"] = 0
        if today_aggregated["total_sum"]:
            result["today"] = today_aggregated["total_sum"]

        return result

    def _get_total_deposits_all_time(self: Self) -> float:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self.id,
            transaction_request__payment__isnull=False,
        )

        ins = Sum(
            InternalTransaction.estimated_value_calculator(),
            filter=Q(type=InternalTransaction.Type.Deposit),
        )

        internal_txs = internal_txs.annotate(
            total=ins,
        )
        internal_txs_grouped_by = internal_txs.aggregate(sum=Sum("total"))
        total_sum = 0
        if internal_txs_grouped_by["sum"]:
            total_sum = internal_txs_grouped_by["sum"]

        return total_sum

    def affiliate_total(self: Self) -> [float, int]:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self,
            type=InternalTransaction.Type.Affiliate,
        )
        return (
            InternalTransaction.transactions_accumulated(
                internal_txs,
            ),
            internal_txs.count(),
        )

    def affiliate_withdrew(self: Self) -> float:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self,
            type=InternalTransaction.Type.Withdraw_Affiliate,
        )
        return InternalTransaction.transactions_accumulated(internal_txs)

    def affiliate_expected(self: Self) -> float:
        until = timezone.now().date()
        since = until - timedelta(days=30)

        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self,
            type=InternalTransaction.Type.Affiliate,
        )

        internal_txs = internal_txs.annotate(
            date=Trunc("created_at", "day"),
        ).filter(
            date__gte=since,
            date__lte=until,
        )

        total = InternalTransaction.transactions_accumulated(internal_txs)
        total = 5 * 12 * total

        return total

    def affiliate_incomes(
            self,
            since: date,
            until: date,
            reference: str,
            email: str,
    ) -> QuerySet[InternalTransaction]:
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            shop=self,
            type=InternalTransaction.Type.Affiliate,
        ).order_by(
            "-created_at",
        )
        internal_txs = internal_txs.annotate(
            reference=F(
                "transaction_request__payment__preliminary_transaction__reference",
            ),
        )

        internal_txs_filtered = internal_txs
        if reference:
            internal_txs_filtered = internal_txs_filtered.annotate(
                reference_lower=Lower(
                    "transaction_request__payment__"
                    "preliminary_transaction__reference",
                ),
            ).filter(
                reference_lower__icontains=reference.lower(),
            )
        if email:
            internal_txs_filtered = internal_txs_filtered.annotate(
                email_lower=Lower(
                    "transaction_request__payment__"
                    "preliminary_transaction__shop__owner__email",
                ),
            ).filter(
                email_lower__icontains=email.lower(),
            )

        if since or until:
            internal_txs_filtered = internal_txs_filtered.annotate(
                date=Trunc("created_at", "day"),
            )
            if since:
                internal_txs_filtered = internal_txs_filtered.filter(
                    date__gte=since,
                )

            if until:
                internal_txs_filtered = internal_txs_filtered.filter(
                    date__lte=until,
                )

        internal_txs_annotated = internal_txs_filtered.annotate(
            estimated_amount=InternalTransaction.estimated_value_calculator(),
        ).order_by("-created_at")

        return internal_txs_annotated

    def affiliate_referrals(self: Self, level: int, email: str):
        referrals = InternalTransaction.objects.filter(
            shop=self.id,
            type=InternalTransaction.Type.Affiliate,
        )
        if email:
            referrals = referrals.annotate(
                email_lower=Lower(
                    "transaction_request__payment__"
                    "preliminary_transaction__shop__owner__email",
                ),
            ).filter(
                email_lower__icontains=email.lower(),
            )
        if level:
            referrals = referrals.filter(
                level=level,
            )
        referrals = (
            referrals.values(
                "transaction_request__payment__"
                "preliminary_transaction__shop__owner__email",
            )
            .annotate(
                transaction_count=Count("transaction"),
                total_amount=Sum(F("amount") / 10 ** PRICE_DECIMALS),
                email=F(
                    "transaction_request__payment__"
                    "preliminary_transaction__shop__owner__email",
                ),
                level=F("level"),
            )
            .order_by("-total_amount")
        )

        return referrals

    def verify_ip(self: Self, address) -> bool:
        ip_exists = self.ips.filter(
            address=address,
            status=ShopIP.Status.APPROVED,
        ).exists()
        return ip_exists

    @property
    def all_tokens(self: Self) -> QuerySet[ShopToken]:
        return self.tokens.all()


class ShopToken(BaseToken):
    user = ForeignKey(
        User,
        related_name="tokens",
        on_delete=RESTRICT,
    )
    shop = ForeignKey(
        Shop,
        related_name="tokens",
        on_delete=RESTRICT,
    )


class Member(BaseAbstractModel):
    user: ForeignKey[User] = ForeignKey(
        to=User,
        on_delete=RESTRICT,
    )
    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
    )
    wallet: CharField[str] = CharField(
        max_length=25,
        choices=PermissionType.choices,
        default=PermissionType.DISABLED,
    )
    payments_tools: CharField[str] = CharField(
        max_length=25,
        choices=PermissionType.choices,
        default=PermissionType.DISABLED,
    )
    transactions: CharField[str] = CharField(
        max_length=25,
        choices=PermissionType.choices,
        default=PermissionType.DISABLED,
    )
    analytics: CharField[str] = CharField(
        max_length=25,
        choices=PermissionType.choices,
        default=PermissionType.DISABLED,
    )
    affiliate_programs: CharField[str] = CharField(
        max_length=25,
        choices=PermissionType.choices,
        default=PermissionType.DISABLED,
    )
    shop_settings: CharField[str] = CharField(
        max_length=25,
        choices=PermissionType.choices,
        default=PermissionType.DISABLED,
    )

    def save(self: Self, *args, **kwargs):
        membership: QuerySet[Member] = Member.objects.filter(
            user=self.user,
            shop=self.shop,
        )
        if membership.exists():
            return membership.update(
                wallet=self.wallet,
                payments_tools=self.payments_tools,
                transactions=self.transactions,
                analytics=self.analytics,
                affiliate_programs=self.affiliate_programs,
                shop_settings=self.shop_settings,
            )

        return super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        with db_transaction.atomic():
            user: User = self.user

            if user.default_shop == self.shop.id:
                user.default_shop = user.available_shops.exclude(
                    id=self.shop.id,
                ).first()
                user.save()

            super().delete(*args, **kwargs)


class ShopIP(BaseAbstractModel):
    class Status(TextChoices):
        APPROVING: str = "APPROVING"
        APPROVED: str = "APPROVED"
        DISAPPROVED: str = "DISAPPROVED"

    shop: ForeignKey = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="ips",
        db_index=True,
    )
    address: CharField = CharField(max_length=39)
    status: CharField[str] = CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.APPROVING,
        db_index=True,
    )
    moderator: ForeignKey[User] = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="moderated_ips",
        db_index=True,
        null=True,
        blank=True,
    )
    moderated_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )

    ordering_fields = ["-created_at"]

    def approve(self: Self):
        self.status = self.Status.APPROVED
        self.save()

    def disapprove(self: Self):
        self.status = self.Status.DISAPPROVED
        self.save()


class ShopWallet(BaseAbstractModel):
    shop: ForeignKey = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="wallets",
        db_index=True,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="wallets",
        db_index=True,
    )
    address: TextField[str] = TextField()
    moderator: ForeignKey[User] = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="moderated_wallets",
        db_index=True,
        null=True,
        blank=True,
    )
    moderated_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )

    ordering_fields = ["-created_at"]

    def save(self: Self, *args, **kwargs):
        if self.currency.disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )

        coin_code = self.currency.network.native_coin.code
        if coin_code != "TON":
            if not address_validator.validate(self.address, coin_code):
                raise InvalidAddress("Your address is invalid")

        super().save(*args, **kwargs)


class ShopCurrency(BaseAbstractModel):
    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to="Currency",
        on_delete=RESTRICT,
    )
    active: BooleanField[bool] = BooleanField(
        default=True,
        null=False,
    )
    auto_convert: BooleanField[bool] = BooleanField(
        default=False,
        null=False,
    )
    fee_paid_by_user: BooleanField[bool] = BooleanField(
        default=True,
        null=False,
    )
    commission_paid_by_user: BooleanField[bool] = BooleanField(
        default=True,
        null=False,
    )

    objects = ShopCurrencyManager()

    class Meta:
        verbose_name_plural = "ShopCurrencies"


class PreliminaryTransaction(BaseAbstractModel):
    reference: TextField[str] = TextField(
        null=True,
        blank=True,
        default=random_reference,
    )
    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="invoices",
        db_index=True,
    )
    success_url: URLField = URLField(null=True, blank=True)
    cancel_url: URLField = URLField(null=True, blank=True)

    def save(self: Self, *args, **kwargs):
        if self._state.adding and not self.shop.active:
            raise GeneratePreliminaryForDeactivatedShop

        super().save(*args, **kwargs)

    @property
    def invoice(self: Self):
        raise NotImplementedError

    @property
    def subscription(self: Self):
        raise NotImplementedError

    @property
    def transaction_requests(
            self: Self,
    ) -> ManyToManyField[list[TransactionRequest]]:
        raise NotImplementedError

    @property
    def mock(self: Self) -> bool:
        return self.shop.mock

    def __str__(self: Self) -> str:
        return self.reference


class Invoice(PreliminaryTransaction):
    class Method(TextChoices):
        ONLINE: str = "ONLINE"
        MANUAL: str = "MANUAL"
        MOCK: str = "MOCK"

    order_id: TextField[str] = TextField(
        max_length=100,
        null=True,
        blank=True,
        validators=[REGEX_VALIDATOR],
    )
    order_description: TextField[str] = TextField(
        max_length=100,
        null=True,
        blank=True,
    )
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="invoices",
        db_index=True,
    )
    method: CharField[str] = CharField(
        max_length=25,
        choices=Method.choices,
    )
    fixed_rate: BooleanField[bool] = BooleanField(
        default=True,
    )
    fee_paid_by_user: BooleanField[bool] = BooleanField(
        null=True,
        blank=True,
    )
    commission_paid_by_user: BooleanField[bool] = BooleanField(
        null=True,
        blank=True,
    )

    objects = InvoiceManager()

    def save(self: Self, *args, **kwargs):
        if self.fee_paid_by_user and not self.fixed_rate:
            raise InvalidInvoice(
                "'fixed_rate' can not be false when 'fee_paid_by_user' is true",
            )

        max_coin_amount = (
                                  MAX_ESTIMATED_AMOUNT * (10 ** PRICE_DECIMALS)
                          ) / self.currency.coin.price
        if self.amount / (10 ** self.currency.coin.decimals) > max_coin_amount:
            raise AmountTooHigh(
                detail=f"Amount should be less than {max_coin_amount:.6f} {self.currency.coin.name}.",
            )

        super().save(*args, **kwargs)

    @property
    def standard_amount(self: Self) -> float:
        return float(self.amount / (10 ** self.currency.coin.decimals))

    @property
    def standard_amount_value(self: Self) -> float:
        return (
                Decimal(self.standard_amount)
                * self.currency.coin.price
                / (10 ** PRICE_DECIMALS)
        )

    @property
    def payment_created_at(self: Self) -> datetime | None:
        payment: Payment = Payment.objects.filter(preliminary_transaction=self).first()
        if not payment:
            return None

        return payment.created_at

    @property
    def payment_id(self: Self) -> UUID | None:
        payment: Payment = Payment.objects.filter(preliminary_transaction=self).first()
        if not payment:
            return None

        return payment.id

    @staticmethod
    def generate_mock(shop: Shop) -> Invoice:
        invoice: Invoice = Invoice()

        now = timezone.now()
        created_at = now - timedelta(days=randint(1, 15))

        invoice.shop = shop
        invoice.method = Invoice.Method.MOCK

        invoice.fee_paid_by_user = choice([True, False, None])
        if invoice.fee_paid_by_user:
            invoice.fixed_rate = True
        else:
            invoice.fixed_rate = choice([True, False])

        invoice.commission_paid_by_user = choice([True, False, None])

        currency = choice(Currency.objects.filter(disable=False).all())
        invoice.currency = currency

        dollar_amount = randint(100, 1000)
        amount = (
                         (dollar_amount * (10 ** PRICE_DECIMALS)) / currency.coin.price
                 ) * 10 ** currency.coin.decimals
        invoice.amount = Decimal(round(amount))
        invoice.created_at = created_at

        return invoice


class DonationLink(PreliminaryTransaction):
    slug: SlugField[str] = SlugField(max_length=64, unique=True)

    require_email: BooleanField[bool] = BooleanField()
    show_email: BooleanField[bool] = BooleanField()

    require_phone: BooleanField[bool] = BooleanField()
    show_phone: BooleanField[bool] = BooleanField()

    require_name: BooleanField[bool] = BooleanField()
    show_name: BooleanField[bool] = BooleanField()

    require_social_link: BooleanField[bool] = BooleanField()
    show_social_link: BooleanField[bool] = BooleanField()
    visited_count: IntegerField = IntegerField(default=0)
    active: BooleanField[bool] = BooleanField(default=True)

    @property
    def transactions_count(self: Self):
        return Transaction.objects.filter(
            transaction_request__preliminary_transaction=self,
            type=Transaction.Type.DEPOSIT,
        ).count()

    def save(self: Self, *args, **kwargs):
        if self.require_email:
            self.show_email = True
        if self.require_name:
            self.show_name = True
        if self.require_phone:
            self.show_phone = True
        if self.require_social_link:
            self.show_social_link = True

        super().save(*args, **kwargs)


class PosLink(PreliminaryTransaction):
    slug: SlugField[str] = SlugField(max_length=64, unique=True)


class Subscription(PreliminaryTransaction):
    interval_day: IntegerField[int] = IntegerField()
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="subscriptions",
        db_index=True,
    )
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )
    title: CharField[str] = CharField(max_length=64)
    order_id: TextField[str] = TextField(
        max_length=100,
        null=True,
        blank=True,
    )
    order_description: TextField[str] = TextField(
        max_length=100,
        null=True,
        blank=True,
    )
    active: BooleanField[bool] = BooleanField(default=True)

    @property
    def standard_amount(self: Self) -> float:
        return float(self.amount / (10 ** self.currency.coin.decimals))

    @property
    def standard_amount_value(self: Self) -> float:
        return (
                Decimal(self.standard_amount)
                * self.currency.coin.price
                / (10 ** PRICE_DECIMALS)
        )

    @property
    def customers(self: Self) -> QuerySet:
        raise NotImplementedError

    @property
    def existing_customers(self: Self) -> QuerySet:
        return self.customers.filter(is_deleted=False)

    @property
    def existing_customers_count(self: Self) -> int:
        return self.customers.filter(is_deleted=False).count()

    def save(self, *args, **kwargs):
        estimated_value = (self.amount * self.currency.coin.price) / (
                10 ** (self.currency.coin.decimals + PRICE_DECIMALS)
        )
        if estimated_value > MAX_ESTIMATED_AMOUNT:
            raise AmountTooHigh

        return super().save(*args, **kwargs)


class MassWithdrawal(PreliminaryTransaction):
    class Status(TextChoices):
        PENDING: str = "PENDING"
        COMPLETED: str = "COMPLETED"
        FAILED: str = "FAILED"

    validated_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )

    @property
    def withdrawals(self: Self):
        return Withdrawal.objects.filter(preliminary_transaction=self)

    @property
    def status(self: Self):
        withdrawals: QuerySet[Withdrawal] = self.withdrawals

        if withdrawals.filter(
                status__in=(
                        Withdrawal.Status.APPROVING,
                        Withdrawal.Status.PENDING,
                        Withdrawal.Status.CONFIRMING,
                ),
        ):
            return self.Status.PENDING
        elif withdrawals.filter(
                status__in=(
                        Withdrawal.Status.DISAPPROVED,
                        Withdrawal.Status.FAILED,
                ),
        ):
            return self.Status.FAILED

        return self.Status.COMPLETED


class SubscriptionCustomer(BaseAbstractModel):
    email: EmailField[str] = EmailField(max_length=256)
    subscription: ForeignKey[Subscription] = ForeignKey(
        to=Subscription,
        on_delete=RESTRICT,
        related_name="customers",
    )
    sent_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    is_deleted: BooleanField[bool] = BooleanField(default=False, null=False)

    objects = SubscriptionCustomerManager()

    class Meta:
        unique_together = [["email", "subscription"]]

    @property
    def payments(self: Self) -> QuerySet:
        raise NotImplementedError

    @property
    def active(self: Self):
        end = timezone.now()
        start = end - timedelta(self.subscription.interval_day)
        payments = self.payments.filter(
            confirmed_at__gte=start,
            confirmed_at__lte=end,
        )
        return payments.exists()

    def save(self: Self, *args, **kwargs):
        try:
            super().save(*args, **kwargs)
        except IntegrityError:
            raise DuplicateSubscriptionCustomerException


class TransactionRequest(BaseAbstractModel):
    class Method(TextChoices):
        ONLINE: str = "ONLINE"
        MANUAL: str = "MANUAL"
        MOCK: str = "MOCK"

    reference: TextField[str] = TextField(
        null=True,
        blank=True,
        default=random_reference,
    )
    order_id: TextField[str] = TextField(
        max_length=100,
        null=True,
        blank=True,
        validators=[REGEX_VALIDATOR],
    )
    order_description: TextField[str] = TextField(
        max_length=100,
        null=True,
        blank=True,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="transaction_requests",
        db_index=True,
    )
    amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    expired_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    extra_fee: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        default=0,
    )
    fee: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    commission: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    method: CharField[str] = CharField(
        max_length=25,
        choices=Method.choices,
        default=Method.ONLINE,
        db_index=True,
    )
    confirmed_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    rejected_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    preliminary_transaction: ForeignKey[PreliminaryTransaction] = ForeignKey(
        to=PreliminaryTransaction,
        on_delete=RESTRICT,
        related_name="transaction_requests",
        db_index=True,
        null=True,
        blank=True,
    )
    moderator: ForeignKey[User] = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="moderated_transaction_requests",
        db_index=True,
        null=True,
        blank=True,
    )
    moderated_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )

    objects = TransactionRequestManager()

    @property
    def standard_currency(self: Self) -> str:
        name: str = self.currency.coin.code
        if self.currency.network.token_standard:
            name += self.currency.network.token_standard

        return name.upper()

    @property
    def standard_amount(self: Self) -> float:
        standard_amount = self.standardize_crypto(
            self.amount,
        )

        return standard_amount

    @property
    def standard_fee(self: Self) -> float:
        standard_fee = self.standardize_crypto(
            self.fee + self.extra_fee,
        )
        deposit_count = 1
        if self.pk:
            deposits = self.transactions.filter(
                type__in=(
                    Transaction.Type.DEPOSIT,
                    Transaction.Type.MANUAL_COLLECT,
                ),
            )
            if deposits.exists():
                deposit_count = len(deposits)

        return standard_fee * deposit_count

    @property
    def standard_commission(self: Self) -> float:
        standard_commission = self.standardize_crypto(
            self.commission,
        )

        deposit_count = 1
        if self.pk:
            deposits = self.transactions.filter(
                type__in=(
                    Transaction.Type.DEPOSIT,
                    Transaction.Type.MANUAL_COLLECT,
                ),
            )
            if deposits.exists():
                deposit_count = len(deposits)

        return standard_commission * deposit_count

    @property
    def transactions(self: Self) -> ManyToManyField[list[Transaction]]:
        raise NotImplementedError

    @property
    def internal_transactions(
            self: Self,
    ) -> ManyToManyField[list[InternalTransaction]]:
        raise NotImplementedError

    @property
    def async_blockchain_client(self: Self) -> AsyncBlockchainClient:
        return self.currency.async_blockchain_client

    @property
    def blockchain_client(self: Self) -> BlockchainClient:
        return self.currency.blockchain_client

    def standardize_crypto(self: Self, crypto_amount: Decimal) -> float:
        decimals: int = self.currency.coin.decimals
        return float(crypto_amount / (10 ** decimals))

    @property
    def dust(self: Self) -> bool:
        return self.fee > self.amount

    @property
    def withdrawal(self: Self):
        raise NotImplementedError

    @property
    def conversion(self: Self):
        raise NotImplementedError

    @property
    def payment(self: Self):
        raise NotImplementedError

    @property
    def address(self: Self):
        if hasattr(self, "withdrawal"):
            return self.withdrawal.address
        return None

    @property
    def child_model(self: Self) -> str:
        if hasattr(self, "withdrawal"):
            return "withdrawal"
        if hasattr(self, "conversion"):
            return "conversion"
        if hasattr(self, "payment"):
            return "payment"
        return "invalid"

    def __str__(self: Self) -> str:
        return f"{self.child_model}#{self.reference}"

    @property
    def mock(self: Self) -> bool:
        return self.preliminary_transaction.shop.mock

    @classmethod
    def estimated_commission_calculator(cls) -> CombinedExpression:
        estimated_value = (F("commission") * F("currency__coin__price")) / (
                10 ** (F("currency__coin__decimals") + PRICE_DECIMALS)
        )
        return estimated_value

    @classmethod
    def estimated_fee_calculator(cls) -> CombinedExpression:
        estimated_value = (F("fee") * F("currency__coin__price")) / (
                10 ** (F("currency__coin__decimals") + PRICE_DECIMALS)
        )
        return estimated_value


class Wallet(BaseAbstractModel):
    private_key: TextField = TextField(max_length=512)
    address: TextField = TextField(db_index=True, max_length=128)
    memo: TextField = TextField(
        db_index=True,
        max_length=64,
        null=True,
        blank=True,
    )
    network: ForeignKey[Network] = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
    )
    read_at: DateField[datetime] = DateTimeField(null=True, blank=True)
    version: IntegerField[int] = IntegerField(null=True, blank=True)


class Payment(TransactionRequest):
    class Status(TextChoices):
        PENDING: str = "PENDING"
        CONFIRMING: str = "CONFIRMING"
        EXPIRED: str = "EXPIRED"
        COMPLETED: str = "COMPLETED"
        REJECTED: str = "REJECTED"
        DELAYED: str = "DELAYED"
        UNDERPAID: str = "UNDERPAID"
        OVERPAID: str = "OVERPAID"
        MULTIPLE: str = "MULTIPLE"
        RESOLVED: str = "RESOLVED"

    class ConversionStatus(TextChoices):
        NOT_CHECKED: str = "NOT_CHECKED"
        ACTIVE: str = "ACTIVE"
        INACTIVE: str = "INACTIVE"

    class Type(TextChoices):
        INVOICE_PAYMENT: str = "INVOICE_PAYMENT"
        POS_PAYMENT: str = "POS_PAYMENT"
        DONATION_PAYMENT: str = "DONATION_PAYMENT"
        SUBSCRIBE_PAYMENT: str = "SUBSCRIBE_PAYMENT"
        PAYMENT: str = "PAYMENT"

    fixed_rate: BooleanField[bool] = BooleanField(default=True)
    fee_paid_by_user: BooleanField[bool] = BooleanField(default=False)
    commission_paid_by_user: BooleanField[bool] = BooleanField(default=False)
    due_date: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    rate: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        null=True,
        blank=True,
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
    type: CharField[str] = CharField(
        max_length=25,
        choices=Type.choices,
        db_index=True,
    )
    donation_name: CharField = CharField(
        max_length=64,
        null=True,
        blank=True,
    )
    donation_email: EmailField = EmailField(
        null=True,
        blank=True,
    )
    donation_phone: PhoneNumberField[str] = PhoneNumberField(
        null=True,
        blank=True,
    )
    donation_social_link: URLField = URLField(
        max_length=256,
        null=True,
        blank=True,
    )
    wallet: ForeignKey[Wallet] = ForeignKey(
        to=Wallet,
        on_delete=RESTRICT,
        related_name="payments",
        db_index=True,
        blank=True,
    )
    subscription_customer: ForeignKey[SubscriptionCustomer] = ForeignKey(
        to=SubscriptionCustomer,
        on_delete=RESTRICT,
        null=True,
        blank=True,
        related_name="payments",
    )
    status: CharField[str] = CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    external_conversion_status: CharField[str] = CharField(
        max_length=15,
        choices=ConversionStatus.choices,
        default=ConversionStatus.NOT_CHECKED,
    )
    overpaid_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    underpaid_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    multiple_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    delayed_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    resolved_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    hot_wallet: TextField[str] = TextField()
    success_url: URLField = URLField(null=True, blank=True)
    cancel_url: URLField = URLField(null=True, blank=True)

    objects = PaymentManager()

    @property
    def preliminary_model(self: Self):
        if hasattr(self.preliminary_transaction, "invoice"):
            return "INVOICE"
        if hasattr(self.preliminary_transaction, "donationlink"):
            return "DONATION_LINK"
        if hasattr(self.preliminary_transaction, "poslink"):
            return "POS_LINK"
        if hasattr(self.preliminary_transaction, "subscription"):
            return "SUBSCRIPTION"
        return "DIRECT"

    @property
    def received_amount(self: Self) -> Decimal:
        if not self.confirmed_at:
            return Decimal(0)

        transaction = self.transactions.filter(
            type__in=(
                Transaction.Type.DEPOSIT,
                Transaction.Type.MANUAL_COLLECT,
            ),
        ).aggregate(total=Sum("amount"))

        return transaction["total"] or 0

    @property
    def default_referral_slug(self: Self) -> str:
        return self.preliminary_transaction.shop.default_referral_link.slug

    @property
    def outcome_amount(self: Self) -> Decimal:
        if not self.confirmed_at:
            return Decimal(0)

        shop_transaction = InternalTransaction.objects.filter(
            transaction_request=self,
            type=InternalTransaction.Type.Deposit,
        ).aggregate(total=Sum("amount"))

        outcome = Decimal(0)
        if shop_transaction["total"]:
            outcome = Decimal(shop_transaction["total"])

        return outcome

    @property
    def standard_received_amount(self: Self) -> float:
        received_amount = self.standardize_crypto(
            self.received_amount,
        )

        return received_amount

    @property
    def standard_amount_value(self: Self) -> float:
        standard_amount = self.standardize_crypto(
            self.amount,
        )

        return (
                Decimal(standard_amount) * self.currency.coin.price / (10 ** PRICE_DECIMALS)
        )

    @property
    def standard_outcome_amount(self: Self) -> float:
        outcome_amount = self.standardize_crypto(
            self.outcome_amount,
        )

        return outcome_amount

    @property
    def invoice_reference(self: Self) -> str | None:
        if self.preliminary_transaction:
            return self.preliminary_transaction.reference

        return None

    @property
    def invoice_currency(self: Self) -> str | None:
        if self.preliminary_transaction.invoice:
            return self.preliminary_transaction.invoice.currency.standard_name

        return None

    @property
    def invoice_amount(self: Self) -> str | None:
        if self.preliminary_transaction.invoice:
            return self.preliminary_transaction.invoice.standard_amount

        return None

    @property
    def deposit_transaction(self: Self) -> Transaction | None:
        return self.transactions.filter(type=Transaction.Type.DEPOSIT).first()

    @property
    def deposit_hash(self: Self) -> str | None:
        deposit_tx: Transaction | None = self.deposit_transaction
        if not deposit_tx:
            return None

        return deposit_tx.transaction_hash

    @property
    def deposit_block_date(self: Self) -> DateTimeField | None:
        if not self.transactions.filter(type=Transaction.Type.DEPOSIT).exists():
            return None

        return (
            self.transactions.filter(
                type=Transaction.Type.DEPOSIT,
            )
            .first()
            .block_date
        )

    @property
    def transaction_deposit(self: Self) -> Transaction:
        transaction = self.transactions.filter(
            type__in=(
                Transaction.Type.DEPOSIT,
                Transaction.Type.MANUAL_COLLECT,
            ),
        ).first()

        return transaction

    @property
    def transaction_collect(self: Self) -> Transaction:
        transaction = self.transactions.filter(
            type=Transaction.Type.COLLECT,
        ).first()

        return transaction

    @property
    def transaction_delegate(self: Self) -> Transaction:
        transaction = self.transactions.filter(
            type=Transaction.Type.DELEGATE,
        ).first()

        return transaction

    @property
    def transaction_reclaim(self: Self) -> Transaction:
        transaction = self.transactions.filter(
            type=Transaction.Type.RECLAIM,
        ).first()

        return transaction

    @property
    def balance(self: Self) -> int:
        total_collect = (
                self.transactions.filter(
                    type=Transaction.Type.COLLECT,
                ).aggregate(
                    Sum("amount"),
                )["amount__sum"]
                or 0
        )
        total_deposit = (
                self.transactions.filter(
                    type=Transaction.Type.DEPOSIT,
                ).aggregate(
                    Sum("amount"),
                )["amount__sum"]
                or 0
        )

        return total_deposit - total_collect

    @property
    def real_fee(self: Self) -> int:
        currency: Currency = self.currency
        if currency.native:
            fee = (
                    Transaction.objects.filter(
                        transaction_request=self,
                        type=Transaction.Type.COLLECT,
                    ).aggregate(total_fee=Sum("fee"))["total_fee"]
                    or 0
            )

            return fee
        else:
            last_deposit: Transaction = (
                self.transactions.order_by(
                    "block_date",
                )
                .filter(type=Transaction.Type.DEPOSIT)
                .last()
            )
            if not last_deposit:
                return 0

            total_fee = (
                    self.transactions.filter(
                        type__in=(
                            Transaction.Type.DELEGATE,
                            Transaction.Type.COLLECT,
                            Transaction.Type.RECLAIM,
                        ),
                        block_date__gt=last_deposit.block_date,
                    ).aggregate(total_fee=Sum("fee"))["total_fee"]
                    or 0
            )

            native_coin_price = currency.network.native_coin.price
            coin_price = currency.coin.price

            fee = total_fee / 10 ** currency.network.native_coin.decimals
            fee = fee * 10 ** currency.coin.decimals
            native_rate = native_coin_price / coin_price
            fee = int(decimal.Decimal(fee) * native_rate)

            return fee

    @property
    def standard_fee_difference(self: Self) -> float:
        if not self.confirmed_at:
            return 0

        fee_difference = self.fee - self.real_fee
        return self.standardize_crypto(fee_difference)

    @property
    def standard_real_fee(self: Self) -> float:
        return self.standardize_crypto(
            self.real_fee,
        )

    @property
    def affiliate_deposit_amount_in_self_currency(
            self: Self,
    ) -> int:  # it's not standard
        origin_total_affiliate_value = InternalTransaction.objects.filter(
            transaction_request=self,
            type=InternalTransaction.Type.Affiliate,
        ).aggregate(
            total_value=Sum(
                ExpressionWrapper(
                    F("amount")
                    * F("currency__coin__price")
                    / (10 ** (F("currency__coin__decimals") + Value(PRICE_DECIMALS))),
                    output_field=DecimalField(),
                ),
            ),
        )[
                                           "total_value"
                                       ] or Decimal(
            0,
        )

        return int(
            origin_total_affiliate_value
            / self.currency.coin.price
            * (10 ** (self.currency.coin.decimals + PRICE_DECIMALS)),
        )

    @property
    def profit(self: Self) -> int:
        if not self.confirmed_at:
            return 0

        return (
                self.commission
                - self.affiliate_deposit_amount_in_self_currency
                + self.fee
                - self.real_fee
        )

    @property
    def standard_profit(self: Self) -> float:
        return self.standardize_crypto(
            self.profit,
        )

    @property
    def standard_due_date(self):
        due_date = self.due_date - timedelta(seconds=int(PAYMENT_EXPIRATION / 2))
        return due_date

    @property
    def standard_outcome_equivalent_amount(self: Self) -> decimal:
        if self.confirmed_at is None or self.rejected_at:
            return None

        invoice = getattr(self.preliminary_transaction, "invoice", None)
        subscription = getattr(self.preliminary_transaction, "subscription", None)

        preliminary_model: Invoice | Subscription | None = invoice or subscription

        if not preliminary_model:
            return None

        rate = self.rate
        if not rate:
            rate = preliminary_model.currency.coin.price / self.currency.coin.price

        return self.standard_outcome_amount / float(rate)

    @staticmethod
    def generate_mock(invoice: Invoice) -> TransactionRequest:
        payment: Payment = Payment()

        payment.invoice = invoice
        payment.method = TransactionRequest.Method.MOCK

        created_at = invoice.created_at + timedelta(
            minutes=randint(1, 15),
        )
        payment.created_at = created_at

        currency: Currency = choice(Currency.objects.filter(disable=False))
        payment.currency = currency

        wallet = currency.network.get_wallet()
        wallet.save()

        payment.wallet = wallet
        payment.type = Payment.Type.INVOICE_PAYMENT

        return payment

    @db_transaction.atomic
    def manual_collect(self: Self, tx_hash: str, extra_fee: int):
        txs_info = self.blockchain_client.get_transaction(tx_hash)

        currency = Currency.objects.get(name=txs_info[0]["currency"])
        for tx in txs_info:
            if tx["receiver"] == currency.network.hot_wallet:
                block_date = str(datetime.fromtimestamp(tx["time"]))

                transaction = Transaction()

                transaction.transaction_hash = tx["hash"]
                transaction.amount = tx["amount"]
                transaction.receiver = tx["receiver"]
                transaction.sender = tx["sender"]
                transaction.type = Transaction.Type.MANUAL_COLLECT
                transaction.currency = currency
                transaction.transaction_request = self
                transaction.block_date = block_date
                transaction.height = tx["height"]

                transaction.save()

                if hasattr(self.preliminary_transaction, "invoice"):
                    self.preliminary_transaction.invoice.method = Invoice.Method.MANUAL
                    self.preliminary_transaction.invoice.save()

                self.method = TransactionRequest.Method.MANUAL
                self.expired_at = None
                self.extra_fee = extra_fee * (10 ** self.currency.coin.decimals)
                self.fee = 0

                if self.extra_fee + self.commission > transaction.amount:
                    raise DustManualCollectTransactionError

                self.save()

                if self.currency.network.native_coin.code in ("ETH", "TON", "BNB"):
                    self.extract_internal_transactions()

                return transaction
            else:
                return None

    def collect(self: Self):
        if not self.currency.native:
            native_currency = Currency.objects.get(
                coin=self.currency.network.native_coin,
            )
            native_coin_balance = self.blockchain_client.get_balance(
                address=self.wallet.address,
                currency=native_currency.name,
            )
            use_energy = False
            if self.currency.network.native_coin.code == "TRX":
                available_energy = self.blockchain_client.get_energy(
                    address=self.wallet.address,
                )["available_energy"]
                if available_energy > 0:
                    use_energy = True
            if self.currency.fee > native_coin_balance and not use_energy:
                raise InsufficientNativeCurrency(
                    detail="not enough native currency",
                )

        if self.balance <= 0:
            raise InsufficientBalance("insufficient balance to collect")

        shop_currency: ShopCurrency = ShopCurrency.objects.filter_enabled().get(
            shop=self.preliminary_transaction.shop,
            currency=self.currency,
        )
        denominator = 10 ** (
                self.currency.coin.decimals - self.currency.coin.conversion_allowed_decimals
        )
        denominator = Decimal(denominator)
        conversion_amount = (self.balance // denominator) * denominator

        min_amount = (
                             (MIN_CONVERTABLE_AMOUNT * 10 ** PRICE_DECIMALS) / self.currency.coin.price
                     ) * 10 ** self.currency.coin.decimals

        auto_convert = (
                self.preliminary_transaction.shop.auto_convert
                and shop_currency.auto_convert
                and min_amount < conversion_amount
        )

        external_conversion_status = self.ConversionStatus.INACTIVE
        if auto_convert:
            destination_currency = (
                self.preliminary_transaction.shop.auto_convert_currency
            )

            currency_conversion_status = self.currency.external_conversion_status
            destination_currency_conversion_status = (
                destination_currency.external_conversion_status
            )

            if currency_conversion_status and destination_currency_conversion_status:
                external_conversion_status = self.ConversionStatus.ACTIVE

            Payment.objects.filter(id=self.pk).update(
                external_conversion_status=external_conversion_status,
            )

        if external_conversion_status == self.ConversionStatus.ACTIVE:
            receiver: str = htx.get_deposit_address(
                coin_code=self.currency.coin.code,
                network_token=self.currency.network.token_standard,
            )

            conversion: Conversion = Conversion()
            conversion.currency = self.currency
            conversion.destination_currency = (
                self.preliminary_transaction.shop.auto_convert_currency
            )
            conversion.amount = conversion_amount
            conversion.status = self.Status.PENDING
            conversion.type = Conversion.Type.CONVERT
            conversion.commission = self.commission
            conversion.fee = self.fee
            conversion.preliminary_transaction = self.preliminary_transaction
            conversion.save()

            transaction = {
                "sender": self.wallet.address,
                "receiver": receiver,
                "amount": float(self.balance),
                "currency": self.currency.name,
                "private_key": self.wallet.private_key,
                "conversion_id": str(conversion.pk),
            }
            self.async_blockchain_client.send_htx_transaction(
                transaction,
            )

        else:
            transaction = {
                "sender": self.wallet.address,
                "receiver": self.currency.network.hot_wallet,
                "amount": int(self.balance),
                "currency": self.currency.name,
                "private_key": self.wallet.private_key,
                "payment": str(self.id),
            }
            self.async_blockchain_client.send_transaction(transaction)

    def delegate(self: Self):
        if self.currency.native:
            raise InvalidCurrency(
                detail="native currencies cannot have delegate",
            )

        native_currency = Currency.objects.get(
            coin=self.currency.network.native_coin,
        )

        if self.balance <= 0:
            raise InsufficientBalance

        if self.currency.network.native_coin.code == "TRX":
            available_energy = self.blockchain_client.get_energy(
                address=self.currency.network.bank_wallet,
            )["available_energy"]
            if available_energy > self.currency.network.delegate_energy_amount * 3:
                delegate_transaction = {
                    "receiver": self.wallet.address,
                    "amount": int(self.currency.network.delegate_energy_amount),
                    "payment": str(self.id),
                }
                self.async_blockchain_client.delegate(delegate_transaction)
                return

        transaction = {
            "receiver": self.wallet.address,
            "amount": int(self.currency.network.delegate_amount),
            "currency": native_currency.name,
            "payment": str(self.id),
        }

        self.async_blockchain_client.send_bank_transaction(transaction)

    def collect_or_delegate(self: Self):
        if self.currency.native:
            self.collect()
        else:  # We delegate some money to the wallet
            self.delegate()

    def reclaim(self: Self):
        if self.currency.native:
            raise InvalidCurrency(detail="native currency cant have reclaim")

        sleep(9)  # TODO: remove this after implementation of block confirmation

        native_currency = Currency.objects.get(
            coin=self.currency.network.native_coin,
        )
        if self.currency.network.native_coin.code == "TRX":
            energy_limit = self.blockchain_client.get_energy(
                address=self.wallet.address,
            )["energy_limit"]
            if energy_limit > 0:
                undelegate_transaction = {
                    "receiver": self.wallet.address,
                    "amount": int(self.currency.network.delegate_energy_amount),
                    "payment": str(self.id),
                }
                self.async_blockchain_client.undelegate(undelegate_transaction)
                return

        balance = self.blockchain_client.get_balance(
            address=self.wallet.address,
            currency=native_currency.name,
        )

        if balance > 0:
            transaction = {
                "sender": self.wallet.address,
                "receiver": self.currency.network.bank_wallet,
                "amount": int(balance),
                "currency": native_currency.name,
                "private_key": self.wallet.private_key,
                "payment": str(self.id),
            }
            self.async_blockchain_client.send_transaction(transaction)

    def change_currency(self: Self, currency_name: str):
        if self.deposit_transaction:
            raise DepositExistsError
        from_currency: Currency = self.currency
        to_currency: Currency = Currency.objects.filter(name=currency_name).first()
        if not to_currency:
            raise InvalidCurrency

        if (
                from_currency.network.native_coin.code == "ETH" or
                to_currency.network.native_coin.code == "ETH"
        ):
            _ = self.currency.network.blockchain_client.post_change_native_coin(
                address=self.wallet.address,
                native_coin=to_currency.network.native_coin.code,
            )

        if to_currency.disable:
            raise DisabledCoin(
                "selected currency is disable please select another coin",
            )

        if from_currency.network != to_currency.network and (
                from_currency.network.native_coin.code not in ("BNB", "ETH")
                or to_currency.network.native_coin.code not in ("BNB", "ETH")
        ):
            raise InvalidChangeCurrencyError

        price_rate = Decimal(from_currency.coin.price / to_currency.coin.price)
        decimal_rate = Decimal(
            10 ** (from_currency.coin.decimals - to_currency.coin.decimals),
        )

        with db_transaction.atomic():
            self.currency = to_currency
            self.amount = self.amount * price_rate / decimal_rate
            self.fee = self.fee * price_rate / decimal_rate
            self.commission = self.commission * price_rate / decimal_rate

            # recalculate rate of payment
            if hasattr(self.preliminary_transaction, "invoice"):
                invoice = self.preliminary_transaction.invoice
                rate = invoice.currency.coin.price / to_currency.coin.price
                self.rate = rate
            elif hasattr(self.preliminary_transaction, "subscription"):
                subscription = self.preliminary_transaction.invoice
                rate = subscription.currency.coin.price / to_currency.coin.price
                self.rate = rate

            if from_currency.network.native_coin.code in ("BNB", "ETH") and (
                    from_currency.network != to_currency.network
            ):
                to_wallet: Wallet = Wallet.objects.filter(
                    address=self.wallet.address,
                    network=to_currency.network,
                ).first()

                if not to_wallet:
                    to_wallet = Wallet.objects.create(
                        private_key=self.wallet.private_key,
                        address=self.wallet.address,
                        memo=self.wallet.memo,
                        network=to_currency.network,
                    )
                    self.wallet = to_wallet

            self.save()

    def under_amount(self: Self) -> bool:
        shop_currency: ShopCurrency = ShopCurrency.objects.filter_enabled().get(
            shop=self.preliminary_transaction.shop,
            currency=self.currency,
        )
        if (
                not self.preliminary_transaction.shop.auto_convert
                or not shop_currency.auto_convert
        ):
            return False

        min_amount = (
                             (MIN_CONVERTABLE_AMOUNT * 10 ** PRICE_DECIMALS) / self.currency.coin.price
                     ) * 10 ** self.currency.coin.decimals

        return min_amount > self.amount

    def save(self: Self, *args, **kwargs):
        currency: Currency = self.currency
        if currency.network is None:
            raise InvalidPaymentCurrencyError

        if self._state.adding:
            self.hot_wallet = self.currency.network.hot_wallet

            if currency.disable:
                raise DisabledCoin(
                    "selected currency is disable please select another coin",
                )

            if self.preliminary_transaction.success_url:
                self.success_url = self.preliminary_transaction.success_url
            elif self.preliminary_transaction.shop.success_url:
                self.success_url = self.preliminary_transaction.shop.success_url

            if self.preliminary_transaction.cancel_url:
                self.cancel_url = self.preliminary_transaction.cancel_url
            elif self.preliminary_transaction.shop.cancel_url:
                self.cancel_url = self.preliminary_transaction.shop.cancel_url

            if hasattr(self.preliminary_transaction, "donationlink"):
                donation: DonationLink = self.preliminary_transaction.donationlink
                if donation.require_email and not self.donation_email:
                    raise DonationFieldRequired("email is required")
                if donation.require_name and not self.donation_name:
                    raise DonationFieldRequired("name is required")
                if donation.require_phone and not self.donation_phone:
                    raise DonationFieldRequired("phone is required")
                if donation.require_social_link and not self.donation_social_link:
                    raise DonationFieldRequired("social link is required")

            if hasattr(self.preliminary_transaction, "invoice"):
                invoice: Invoice = self.preliminary_transaction.invoice

                payments = Payment.objects.filter(
                    preliminary_transaction=invoice,
                )
                if payments.exists():
                    raise Duplicate(
                        "duplicate payment, please create another invoice",
                    )

                rate = invoice.currency.coin.price / currency.coin.price

                self.preliminary_transaction = invoice
                self.fixed_rate = invoice.fixed_rate
                self.fee_paid_by_user = invoice.fee_paid_by_user
                self.commission_paid_by_user = invoice.commission_paid_by_user
                self.order_id = invoice.order_id
                self.order_description = invoice.order_description
                self.rate = rate

                base_amount = (
                        (invoice.amount / (10 ** invoice.currency.coin.decimals))
                        * 10 ** self.currency.coin.decimals
                        * rate
                )
                base_amount += base_amount * currency.coin.fluctuate
            elif hasattr(self.preliminary_transaction, "subscription"):
                subscription: Subscription = self.preliminary_transaction.subscription
                if not subscription.active:
                    raise SubscriptionInactiveError

                rate = subscription.currency.coin.price / currency.coin.price
                self.rate = rate
                self.order_id = subscription.order_id
                self.order_description = subscription.order_description

                base_amount = (
                        (subscription.amount / (10 ** subscription.currency.coin.decimals))
                        * 10 ** self.currency.coin.decimals
                        * rate
                )
                base_amount += base_amount * currency.coin.fluctuate
            else:
                base_amount = self.amount

            base_amount = Decimal(base_amount)

            self.underpaid_threshold = (
                self.preliminary_transaction.shop.underpaid_threshold
            )
            self.overpaid_threshold = (
                self.preliminary_transaction.shop.overpaid_threshold
            )

            if (not self.fixed_rate) and self.fee_paid_by_user:
                raise FixedRateRequiredError

            shop_currency = self.preliminary_transaction.shop.shopcurrency_set.get(
                currency__name=self.currency.name,
            )
            if not shop_currency.active:
                raise ValidationError(
                    "Currently, the shop is not accepting this currency.",
                )

            if self.fee_paid_by_user is None:
                self.fee_paid_by_user = shop_currency.fee_paid_by_user

            if self.commission_paid_by_user is None:
                self.commission_paid_by_user = shop_currency.commission_paid_by_user

            # As the price of the coins changes a lot, we need this
            due_date = timezone.now() + timedelta(seconds=PAYMENT_EXPIRATION)
            self.due_date = due_date

            # Total payment amount is depend on who going to pay the fee
            decimal_diff = currency.coin.decimals - ROUND_DECIMAL
            denominator = 1
            if decimal_diff > 0:
                denominator = 10 ** decimal_diff

            # We have to consider exchange rate between native coin and coin
            # because "fee" currency is same as native coin
            if self.fixed_rate:
                fee = self.currency.calculated_fee

                # This algorithm is going to round our fee
                self.fee = (fee // denominator) * denominator
            else:
                self.fee = 0

            self.commission = (
                    base_amount * self.preliminary_transaction.shop.commission_rate
            )

            total_amount = base_amount
            if self.fee_paid_by_user:
                total_amount += self.fee

            if self.commission_paid_by_user:
                total_amount += self.commission

            # This algorithm is going to round our total amount
            total_amount = (total_amount // denominator) * denominator

            self.amount = total_amount

            if self.dust:
                raise DustTransaction(
                    f"your payment amount should be more than network fee "
                    f"({self.standard_fee:.8f} {self.currency.coin.code})",
                )
            if self.under_amount():
                raise UnderMinimumAcceptedAmount(
                    f"Minimum accepted amount for this currency is "
                    f"({MIN_CONVERTABLE_AMOUNT:.2f} USD)",
                )

            estimated_value = (self.amount * self.currency.coin.price) / (
                    10 ** (self.currency.coin.decimals + PRICE_DECIMALS)
            )
            if estimated_value > MAX_ESTIMATED_AMOUNT:
                raise AmountTooHigh

            self.wallet = currency.network.get_wallet()

            if self.currency.network.native_coin.code in ("ETH", "TON", "BNB"):
                start_workflow_request = {
                    "id": str(self.id),
                    "currency": self.currency.coin.code,
                    "receiver_address": self.wallet.address,
                }
                _ = self.currency.network.blockchain_client.start_workflow(start_workflow_request)

        self.update_status()
        super().save()

    def extract_transactions(self: Self):
        if self.method == TransactionRequest.Method.MOCK:
            return

        transactions = self.blockchain_client.get_transactions(
            self.wallet.address,
        )
        transactions = sorted(transactions, key=itemgetter("time"))
        next_payment: Payment = (
            Payment.objects.order_by("created_at")
            .filter(
                wallet=self.wallet,
                created_at__gt=self.created_at,
            )
            .first()
        )

        for tx in transactions:
            block_date = make_aware(datetime.fromtimestamp(tx["time"]))
            if int(tx["amount"]) == 1:
                continue

            if block_date < self.created_at:
                continue

            if next_payment and block_date > next_payment.created_at:
                continue

            native_currency = Currency.objects.get(
                coin=self.currency.network.native_coin,
            )
            deposit_condition = (
                    self.wallet.address == tx["receiver"]
                    and self.currency.name == tx["currency"]
            )
            collect_condition = (
                    self.wallet.address == tx["sender"]
                    and self.currency.name == tx["currency"]
            )
            delegate_condition = (
                    self.currency.network.bank_wallet == tx["sender"]
                    and tx["currency"] == native_currency.name
            )
            reclaim_condition = (
                    self.currency.network.bank_wallet == tx["receiver"]
                    and native_currency.name == tx["currency"]
            )
            if deposit_condition:
                transaction_type = Transaction.Type.DEPOSIT
            elif collect_condition:
                transaction_type = Transaction.Type.COLLECT
            elif delegate_condition:
                transaction_type = Transaction.Type.DELEGATE
            elif reclaim_condition:
                transaction_type = Transaction.Type.RECLAIM
            else:
                continue

            # handle triggering for smart contract deposits after manual fixing
            # we can't save their deposit, so we must trigger manual collect for them
            if transaction_type != Transaction.Type.DEPOSIT:
                deposit_transaction = Transaction.objects.filter(
                    transaction_request_id=self.id,
                    type=Transaction.Type.DEPOSIT,
                )
                if not deposit_transaction.exists():
                    raise NoDepositError

            try:
                currency = Currency.objects.get(name=tx["currency"])
                transaction = Transaction(
                    transaction_hash=tx["hash"],
                    sender=tx["sender"],
                    receiver=tx["receiver"],
                    amount=int(tx["amount"]),
                    fee=int(tx["fee"]),
                    height=int(tx["height"]),
                    currency=currency,
                    block_date=block_date,
                    transaction_request=self,
                    type=transaction_type,
                )
                transaction.save()
                self.expired_at = None
            except (IntegrityError, DustTransaction) as e:
                print(e)
        self.save()

    @db_transaction.atomic
    def extract_internal_transactions(self: Self):
        with db_transaction.atomic():
            try:
                payment_to_update = Payment.objects.select_for_update().get(
                    pk=self.id,
                )
            except Payment.DoesNotExist:
                return
            transactions = payment_to_update.transactions.filter(
                type__in=(
                    Transaction.Type.DEPOSIT,
                    Transaction.Type.MANUAL_COLLECT,
                ),
            )
            if transactions.exists():
                deposits_total_amount = transactions.aggregate(
                    total_amount=Sum("amount"),
                )["total_amount"]
                internal_transaction_total_amount = (
                        InternalTransaction.objects.filter(
                            transaction_request=self,
                            type=InternalTransaction.Type.Deposit,
                        ).aggregate(total_amount=Sum("amount"))["total_amount"]
                        or 0
                )
                if (
                        internal_transaction_total_amount == 0
                        or (
                        deposits_total_amount
                        - (
                                payment_to_update.fee
                                + payment_to_update.extra_fee
                                + payment_to_update.commission
                        )
                )
                        > internal_transaction_total_amount
                ):
                    # update commission base on received amount for non-fixed-rate payments
                    commission = payment_to_update.commission
                    if not payment_to_update.fixed_rate:
                        commission = (
                                deposits_total_amount
                                * payment_to_update.commission
                                / payment_to_update.amount
                        )
                        payment_to_update.commission = commission

                    fee = payment_to_update.fee
                    transaction_count = transactions.count()
                    if transaction_count > 1:
                        fee += payment_to_update.real_fee * (transaction_count - 1)
                        commission += payment_to_update.commission * (
                                transaction_count - 1
                        )
                    amount = (
                                     deposits_total_amount
                                     - (fee + commission + payment_to_update.extra_fee)
                             ) - internal_transaction_total_amount
                    if amount == 0:
                        return
                    InternalTransaction.add_deposit(
                        amount=amount,
                        shop=payment_to_update.preliminary_transaction.shop,
                        currency=payment_to_update.currency,
                        transaction_request=payment_to_update,
                    )

                    InternalTransaction.add_affiliate(
                        amount=payment_to_update.commission,
                        shop=payment_to_update.preliminary_transaction.shop,
                        transaction_request=payment_to_update,
                    )

                    payment_to_update.confirmed_at = timezone.now()
                    payment_to_update.save()

    def update_status(self: Self):
        deposits = None
        if self.pk:
            deposits = self.transactions.filter(
                type__in=(
                    Transaction.Type.DEPOSIT,
                    Transaction.Type.MANUAL_COLLECT,
                ),
            ).order_by("-created_at")

        if self.rejected_at:
            self.status = self.Status.REJECTED
        elif not self.confirmed_at and deposits and deposits.exists():
            self.status = self.Status.CONFIRMING
        elif deposits and self.confirmed_at:
            first_deposit_date = deposits.aggregate(Min("block_date"))[
                "block_date__min"
            ]
            deposit_count = deposits.aggregate(
                Count("block_date"),
            )["block_date__count"]

            overpaid = self.received_amount > (
                    self.amount + (self.amount * self.overpaid_threshold)
            )
            underpaid = self.received_amount < (
                    self.amount - (self.amount * self.underpaid_threshold)
            )
            delayed = first_deposit_date > self.due_date
            multiple = deposit_count > 1

            if delayed:
                self.delayed_at = deposits.first().created_at
                self.status = self.Status.DELAYED
            elif multiple:
                self.multiple_at = deposits.first().created_at
                self.status = self.Status.MULTIPLE
            elif underpaid:
                self.underpaid_at = deposits.first().created_at
                self.status = self.Status.UNDERPAID
            elif overpaid:
                self.overpaid_at = deposits.first().created_at
                self.status = self.Status.OVERPAID
            else:
                self.status = self.Status.COMPLETED
        elif self.expired_at:
            self.status = self.Status.EXPIRED

        if (self.status != self.Status.COMPLETED) and (self.resolved_at is not None):
            self.status = self.Status.RESOLVED

    def resolve(self: Self):
        if self.resolved_at is not None:
            return

        if (
                self.delayed_at is None
                and self.multiple_at is None
                and self.overpaid_at is None
                and self.underpaid_at is None
        ):
            raise InvalidPaymentStatus

        self.resolved_at = timezone.now()
        self.save()

    def check_troubleshoot_time_limit(self: Self):
        last_deposit: Transaction = (
            Transaction.objects.order_by("block_date")
            .filter(transaction_request_id=self.id, type=Transaction.Type.DEPOSIT)
            .last()
        )
        last_deposit_time = last_deposit.block_date.replace(tzinfo=pytz.UTC)

        now = datetime.utcnow().replace(tzinfo=pytz.UTC)
        time_delta = now - last_deposit_time
        if time_delta < timedelta(minutes=TROUBLESHOOT_MINIMUM_TIMELIMIT):
            raise TroubleshootTimeLimitError(
                detail="A deposit was recently made. Please wait "
                       + str(timedelta(minutes=TROUBLESHOOT_MINIMUM_TIMELIMIT) - time_delta)
                       + " then try again.",
            )

    def start_troubleshoot_workflow(self):
        start_workflow_request = {
            "id": str(self.id),
            "currency": self.currency.coin.code,
            "receiver_address": self.wallet.address,
        }
        _ = self.currency.network.blockchain_client.troubleshoot_payment(start_workflow_request)

    def troubleshoot(self: Self):
        self.extract_transactions()

        if self.transaction_deposit is None:
            raise NoDepositError(detail="No deposit has been made.")

        self.check_troubleshoot_time_limit()

        if self.currency.network.native_coin.code in ("ETH", "TON", "BNB"):
            self.start_troubleshoot_workflow()
        else:
            deposit_count = 0
            delegate_count = 0
            collect_count = 0
            reclaim_count = 0
            for tx in self.transactions.all():
                if tx.type == Transaction.Type.DEPOSIT:
                    deposit_count += 1
                elif tx.type == Transaction.Type.DELEGATE:
                    delegate_count += 1
                elif tx.type == Transaction.Type.COLLECT:
                    collect_count += 1
                elif tx.type == Transaction.Type.RECLAIM:
                    reclaim_count += 1

            if not self.currency.native and delegate_count < deposit_count:
                self.delegate()
                return

            if collect_count < deposit_count:
                self.collect()
                return

            if not self.currency.native and reclaim_count < deposit_count:
                self.reclaim()
                return

            self.extract_internal_transactions()


class FiatPayment(TransactionRequest):
    class Status(TextChoices):
        CREATED: str = "CREATED"
        PENDING: str = "PENDING"
        EXPIRED: str = "EXPIRED"
        REFUNDED: str = "REFUNDED"
        COMPLETED: str = "COMPLETED"
        REJECTED: str = "REJECTED"
        UNDERPAID: str = "UNDERPAID"
        OVERPAID: str = "OVERPAID"

    class Provider(TextChoices):
        BANXA: str = "BANXA"
        KADO: str = "KADO"
        MOONPAY: str = "MOONPAY"
        TRANSAK: str = "TRANSAK"
        WERT: str = "WERT"

    class PaymentMethod(TextChoices):
        CARD: str = "CARD"
        IDEAL: str = "IDEAL"
        GBP_BANK_TRANSFER: str = "GBP_BANK_TRANSFER"
        SEPA_BANK_TRANSFER: str = "SEPA_BANK_TRANSFER"
        APPLE_PAY: str = "APPLE_PAY"
        YELLOW_CARD_BANK_TRANSFER: str = "YELLOW_CARD_BANK_TRANSFER"
        PIX: str = "PIX"
        PAY_ID: str = "PAY_ID"
        PAY_PAL: str = "PAY_PAL"

    destination_currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        db_index=True,
    )
    fixed_rate: BooleanField[bool] = BooleanField(default=True)
    fee_paid_by_user: BooleanField[bool] = BooleanField(default=False)
    commission_paid_by_user: BooleanField[bool] = BooleanField(default=False)
    due_date: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    rate: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=ROUND_DECIMAL,
        null=True,
        blank=True,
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
    status: CharField[str] = CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.CREATED,
        db_index=True,
    )
    country: CharField = CharField(max_length=2)
    state: CharField = CharField(max_length=5, null=True, blank=True)
    provider: CharField[str] = CharField(
        max_length=10,
        choices=Provider.choices,
        null=True,
        blank=True,
    )
    payment_method: CharField[str] = CharField(
        max_length=40,
        choices=PaymentMethod.choices,
        null=True,
        blank=True,
    )
    external_redirect_url: TextField = TextField(null=True, blank=True)
    external_order_id: CharField = CharField(max_length=100, null=True, blank=True)
    received_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
        blank=True,
    )
    converted_amount: DecimalField[Decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
        blank=True,
    )
    overpaid_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    underpaid_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    refunded_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    hot_wallet: TextField[str] = TextField()

    objects = FiatPaymentManager()

    @db_transaction.atomic
    def save(self: Self, *args, **kwargs):
        currency: Currency = self.currency
        if not currency.fiat or not currency.payment_allowed:
            raise InvalidFiatPaymentCurrencyError

        destination_currency_id: Currency = self.destination_currency_id
        if not destination_currency_id:
            if FIX_FIAT_PAYMENT_DESTINATION_CURRENCY:
                self.destination_currency = Currency.objects.get(name="USDTBEP20")
            else:
                raise FiatPaymentDestinationCurrencyRequiredError

        if destination_currency_id and self.destination_currency.fiat:
            raise InvalidFiatPaymentDestinationCurrencyError

        destination_currency = self.destination_currency

        base_amount = self.amount

        adding = self._state.adding
        if adding:
            self.hot_wallet = destination_currency.network.hot_wallet

            if currency.disable or not currency.payment_allowed:
                raise DisabledCoin(
                    "selected currency is disable please select another coin",
                )

            if destination_currency.disable or not destination_currency.payment_allowed:
                raise DisabledCoin(
                    "selected destination_currency currency is disable please select another coin",
                )

            self.rate = destination_currency.coin.price / currency.coin.price

            # this assignment is temporary
            self.fee = 0
            self.commission = 0

            base_amount += base_amount * currency.coin.fluctuate

            base_amount = Decimal(base_amount)

            self.underpaid_threshold = (
                self.preliminary_transaction.shop.underpaid_threshold
            )
            self.overpaid_threshold = (
                self.preliminary_transaction.shop.overpaid_threshold
            )

            if (not self.fixed_rate) and self.fee_paid_by_user:
                raise FixedRateRequiredError

            shop_currency = self.preliminary_transaction.shop.shopcurrency_set.get(
                currency__name=self.currency.name,
            )
            if not shop_currency.active:
                raise ValidationError(
                    "Currently, the shop is not accepting this currency.",
                )

            if self.fee_paid_by_user is None:
                self.fee_paid_by_user = shop_currency.fee_paid_by_user

            if self.commission_paid_by_user is None:
                self.commission_paid_by_user = shop_currency.commission_paid_by_user

            # As the price of the coins changes a lot, we need this
            due_date = timezone.now() + timedelta(seconds=PAYMENT_EXPIRATION)
            self.due_date = due_date

            estimated_value = (base_amount * self.currency.coin.price) / (
                    10 ** (self.currency.coin.decimals + PRICE_DECIMALS)
            )
            if estimated_value > MAX_ESTIMATED_AMOUNT:
                raise AmountTooHigh

            super().save(*args, **kwargs)

            # This line check availability of offers for this payment
            # raise error when no offer available
            _ = self.external_offers

            # Total payment amount is depend on who going to pay the fee
            decimal_diff = currency.coin.decimals - ROUND_DECIMAL
            denominator = 1
            if decimal_diff > 0:
                denominator = 10 ** decimal_diff

            # We have to consider exchange rate between native coin and coin
            # because "fee" currency is same as native coin
            if self.fixed_rate:
                fee = self.calculated_fee

                # This algorithm is going to round our fee
                self.fee = (fee // denominator) * denominator

            self.fee = Decimal(self.fee)

            self.commission = (
                    base_amount * self.preliminary_transaction.shop.commission_rate
            )

            total_amount = base_amount
            if self.fee_paid_by_user:
                total_amount += self.fee

            if self.commission_paid_by_user:
                total_amount += self.commission

            # This algorithm is going to round our total amount
            total_amount = (total_amount // denominator) * denominator

            self.amount = total_amount

        self.update_status()
        super().save()

    @property
    def external_offers(self: Self):
        return changelly.buy_offers(
            external_user_id=self.pk,
            currency_from=self.currency.name,
            currency_to=self.destination_currency.name,
            amount_from=self.standard_amount,
            country=self.country,
            state=self.state,
            payment_id=self.pk,
        )

    @property
    def calculated_fee(self: Self):
        provider_offers = self.external_offers
        fee = 0
        for provider in provider_offers:
            offers = provider.get("offers", [])
            for offer in offers:
                suggested_fee = offer.get("fee")
                if suggested_fee:
                    suggested_fee = float(suggested_fee)
                    if suggested_fee > fee:
                        fee = suggested_fee

        decimals: int = self.currency.coin.decimals
        return fee * (10 ** decimals)

    @property
    def standard_amount(self: Self) -> float:
        return self.standardize_crypto(self.amount)

    def update_status(self: Self):
        if self.rejected_at:
            self.status = self.Status.REJECTED
        elif self.status == self.Status.CREATED and self.external_order_id:
            self.status = self.Status.PENDING
        elif self.confirmed_at:
            overpaid = self.received_amount > (
                    self.amount + (self.amount * self.overpaid_threshold)
            )
            underpaid = self.received_amount < (
                    self.amount - (self.amount * self.underpaid_threshold)
            )

            if underpaid:
                self.underpaid_at = self.confirmed_at
                self.status = self.Status.UNDERPAID
            elif overpaid:
                self.overpaid_at = self.confirmed_at
                self.status = self.Status.OVERPAID
            else:
                self.status = self.Status.COMPLETED
        elif self.expired_at:
            self.status = self.Status.EXPIRED

    @db_transaction.atomic
    def create_external_order(
            self: Self,
            *,
            provider: Provider,
            payment_method: PaymentMethod,
    ):
        if self.external_order_id:
            raise AlreadyOrderCreatedFiatPaymentError

        self.validate_provider_and_method(
            provider=provider,
            payment_method=payment_method,
        )

        external_order = changelly.buy_order(
            external_user_id=self.pk,
            external_order_id=self.pk,
            provider_code=provider.lower(),
            currency_from=self.currency.name,
            currency_to=self.destination_currency.name,
            amount=self.standard_amount,
            country=self.country,
            wallet_address=self.hot_wallet,
            wallet_extra_id="",
            payment_method=payment_method.lower(),
            state=self.state,
        )

        external_order_id = external_order["id"]
        external_redirect_url = external_order["redirect_url"]

        self.provider = provider
        self.payment_method = payment_method
        self.external_order_id = external_order_id
        self.external_redirect_url = external_redirect_url
        self.save()

    def validate_provider_and_method(
            self: Self,
            *,
            provider: Provider,
            payment_method: PaymentMethod,
    ) -> None:
        provider_offers = self.external_offers
        for provider_data in provider_offers:
            provider_code = provider_data["provider_code"]
            if provider_code == provider:
                offers = provider_data["offers"]
                for offer in offers:
                    method = offer["method"]
                    if method == payment_method:
                        return

        raise InvalidMethodOrProviderFiatPaymentError

    @db_transaction.atomic
    def extract_external_status(self: Self, external_order: dict):
        if self.status not in self.Status.PENDING:
            return

        external_status = external_order["status"].upper()
        match external_status:
            case "REFUNDED" | "FAILED":
                self.refunded_at = timezone.now()
            case "EXPIRED":
                self.expired_at = timezone.now()
            case "COMPLETE":
                standard_payin_amount = external_order["payin_amount"]
                payin_currency = external_order["payin_currency"]
                standard_payout_amount = external_order["payout_amount"]
                payout_currency = external_order["payout_currency"]

                if (
                        not (
                                standard_payin_amount
                                and payin_currency
                                and standard_payout_amount
                                and payout_currency
                        )
                        or (payin_currency != self.currency.name)
                        or (payout_currency != self.destination_currency.name)
                ):
                    return

                self.received_amount = (
                        standard_payin_amount * 10 ** self.currency.coin.decimals
                )

                commission_in_destination_currency = (
                    self.convert_to_destination_currency(self.commission)
                )

                payout_amount = Decimal(
                    standard_payout_amount
                    * 10 ** self.destination_currency.coin.decimals,
                )
                internal_transaction_total_amount = (
                        InternalTransaction.objects.filter(
                            transaction_request=self,
                            type=InternalTransaction.Type.Deposit,
                        ).aggregate(total_amount=Sum("amount"))["total_amount"]
                        or 0
                )

                if (
                        internal_transaction_total_amount == 0
                        or payout_amount - commission_in_destination_currency
                        > internal_transaction_total_amount
                ):
                    # update commission base on received amount for non-fixed-rate payments
                    if not self.fixed_rate:
                        commission = (
                                self.received_amount * self.commission / self.amount
                        )
                        self.commission = commission

                    amount = payout_amount - (
                            commission_in_destination_currency
                            + internal_transaction_total_amount
                    )
                    if amount <= 0:
                        return

                    InternalTransaction.add_deposit(
                        amount=amount,
                        shop=self.preliminary_transaction.shop,
                        currency=self.destination_currency,
                        transaction_request=self,
                    )

                    InternalTransaction.add_affiliate(
                        amount=self.commission,
                        shop=self.preliminary_transaction.shop,
                        transaction_request=self,
                    )

                    self.confirmed_at = timezone.now()

        self.save()

    def fetch_and_extract_external_status(self: Self):
        external_order = self.external_order
        self.extract_external_status(external_order)

    @property
    def external_order(self: Self):
        if not self.external_order_id:
            raise ExternalOrderNotCreatedFiatPaymentError

        orders = changelly.orders(order_id=[self.external_order_id])
        if not orders:
            return None

        return orders[0]

    def convert_to_destination_currency(self, origin_amount: int):
        return (
                origin_amount
                * self.currency.coin.price
                / self.destination_currency.coin.price
                * 10 ** self.destination_currency.coin.decimals
                / 10 ** self.currency.coin.decimals
        )


class Withdrawal(TransactionRequest):
    class Status(TextChoices):
        APPROVING: str = "APPROVING"
        PENDING: str = "PENDING"
        CONFIRMING: str = "CONFIRMING"
        COMPLETED: str = "COMPLETED"
        DISAPPROVED: str = "DISAPPROVED"
        FAILED: str = "FAILED"
        REFUNDED: str = "REFUNDED"

    class Type(TextChoices):
        WITHDRAW: str = "WITHDRAW"
        AFFILIATE_WITHDRAW: str = "AFFILIATE_WITHDRAW"
        BANK_WITHDRAWAL: str = "BANK_WITHDRAWAL"
        MASS_WITHDRAWAL: str = "MASS_WITHDRAWAL"

    address: TextField[str] = TextField(
        unique=False,
        db_index=True,
        null=False,
        blank=False,
    )
    external_reference: TextField[str] = TextField(null=True, blank=True)
    note: TextField[str] = TextField(null=True, blank=True)
    transaction_hash: TextField[str] = TextField(
        unique=True,
        null=True,
        blank=True,
    )
    approved_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    failed_at: DateTimeField[datetime] = DateTimeField(null=True, blank=True)
    disapproved_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    refunded_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    type: CharField[str] = CharField(
        max_length=25,
        choices=Type.choices,
        db_index=True,
    )
    status: CharField[str] = CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )

    def __init__(self, *args, **kwargs) -> None:
        self.check_shop_wallet = kwargs.pop("check_shop_wallet", False)
        super().__init__(*args, **kwargs)

    def save(self: Self, *args, **kwargs):
        check_shop_wallet = self.check_shop_wallet or False

        is_adding_shop_withdrawal = self._state.adding and self.type in (
            self.Type.WITHDRAW,
            self.Type.AFFILIATE_WITHDRAW,
            self.Type.MASS_WITHDRAWAL,
        )

        if is_adding_shop_withdrawal:
            if self.type in (self.Type.WITHDRAW, self.Type.MASS_WITHDRAWAL):
                if self.amount > self.preliminary_transaction.shop.balance(
                        self.currency,
                ):
                    raise InsufficientBalance(
                        f"insufficient balance for {self.currency.name}",
                    )
            elif self.type == self.Type.AFFILIATE_WITHDRAW:
                affiliate_balance = 0
                if self.currency.name == "USDTTRC20":
                    affiliate_balance = (
                        self.preliminary_transaction.shop.affiliate_balance()
                    )
                if self.amount > affiliate_balance:
                    raise InsufficientBalance(
                        "insufficient Affiliation balance",
                    )
            else:
                raise ValueError("invalid type")

            if check_shop_wallet:
                shop_wallet: ShopWallet = ShopWallet.objects.filter(
                    address=self.address,
                    shop=self.preliminary_transaction.shop,
                    currency=self.currency,
                ).first()

                if not shop_wallet:
                    raise InvalidShopWalletForWithdrawalError

            self.fee = self.currency.calculated_fee
            self.commission = 0

            if self.fee >= self.amount:
                raise DustTransaction

            self.status = self.Status.APPROVING

        if self.approved_at is not None:
            self.status = self.Status.PENDING

        if self.failed_at is not None:
            self.status = self.Status.FAILED

        if self.transaction_hash is not None:
            self.status = self.Status.CONFIRMING

        if self.confirmed_at is not None:
            self.status = self.Status.COMPLETED

        if self.disapproved_at is not None:
            self.status = self.Status.DISAPPROVED

        if self.refunded_at is not None:
            self.status = self.Status.REFUNDED

        super().save(*args, **kwargs)

        # Notify support users if status is completed.
        if self.status == self.Status.COMPLETED:
            User.objects.send_withdrawal_notification(
                reference=self.reference,
                user_email=self.preliminary_transaction.shop.owner.email,
                shop_name=self.preliminary_transaction.shop.name,
                standard_amount=self.standard_amount,
                standard_currency=self.standard_currency,
                address=self.address,
                status=Bot.WithdrawalStatus.COMPLETED,
            )

        if is_adding_shop_withdrawal:
            InternalTransaction.add_initial_withdraw(
                shop=self.preliminary_transaction.shop,
                transaction_request=self,
                amount=self.amount,
            )

            # Auto approve
            coin_hotwallet_limit = (
                                           HOTWALLET_AUTOWITHDRAW_LIMIT * (10 ** PRICE_DECIMALS)
                                   ) / self.currency.coin.price
            if self.preliminary_transaction.shop.auto_withdraw and (
                    self.amount / (10 ** self.currency.coin.decimals) < coin_hotwallet_limit
            ):
                try:
                    self.approve()
                except APIException as e:
                    log.warning(f"Auto-approve failed: {e.detail}")

                    # Notify support users that auto-approve has failed.
                    User.objects.send_withdrawal_notification(
                        reference=self.reference,
                        user_email=self.preliminary_transaction.shop.owner.email,
                        shop_name=self.preliminary_transaction.shop.name,
                        standard_amount=self.standard_amount,
                        standard_currency=self.standard_currency,
                        address=self.address,
                        status=Bot.WithdrawalStatus.AUTOAPPROVE_FAILED,
                    )

            if (
                    self.approved_at is None
                    and self.failed_at is None
                    and not self.preliminary_transaction.shop.auto_withdraw
            ):
                # Notify support users that an approving withdrawal need action.
                User.objects.send_withdrawal_notification(
                    reference=self.reference,
                    user_email=self.preliminary_transaction.shop.owner.email,
                    shop_name=self.preliminary_transaction.shop.name,
                    standard_amount=self.standard_amount,
                    standard_currency=self.standard_currency,
                    address=self.address,
                    status=Bot.WithdrawalStatus.AUTOAPPROVE_DISABLED,
                )

    def approve(self: Self):
        with db_transaction.atomic():
            try:
                instance_to_approve = self.__class__.objects.select_for_update().get(
                    pk=self.id,
                )
            except self.__class__.DoesNotExist:
                raise AlreadyApproved

            # All subsequent checks are now performed on the locked, up-to-date instance
            if instance_to_approve.disapproved_at is not None:
                raise Disapproved

            if instance_to_approve.refunded_at is not None:
                raise RefundedWithdrawalError

            if (instance_to_approve.approved_at is not None) and (
                    instance_to_approve.failed_at is None
            ):
                raise AlreadyApproved

            async_network_client: AsyncBlockchainClient = (
                instance_to_approve.currency.network.async_blockchain_client
            )
            network_client: BlockchainClient = (
                instance_to_approve.currency.network.blockchain_client
            )

            hotwallet_balance = network_client.get_balance(
                self.currency.network.hot_wallet,
                self.currency.name,
            )
            if instance_to_approve.currency.native:
                if (
                        instance_to_approve.amount + (2 * instance_to_approve.currency.fee)
                        > hotwallet_balance
                ):
                    raise InsufficientBalance(
                        f"Hotwallet balance for {self.currency.name} is insufficient.",
                    )
            else:
                if instance_to_approve.amount > hotwallet_balance:
                    raise InsufficientBalance(
                        f"Hotwallet balance for {instance_to_approve.currency.name} is insufficient.",
                    )

                hotwallet_nativecoin_balance = network_client.get_balance(
                    instance_to_approve.currency.network.hot_wallet,
                    instance_to_approve.currency.network.native_coin.code,
                )
                if 2 * instance_to_approve.currency.fee > hotwallet_nativecoin_balance:
                    raise InsufficientBalance(
                        f"Hotwallet balance for {instance_to_approve.currency.network.native_coin.code} is insufficient.",
                    )

            instance_to_approve.approved_at = timezone.now()
            instance_to_approve.failed_at = None
            instance_to_approve.save()

            if instance_to_approve.currency.network.native_coin.code in ("ETH", "TON", "BNB"):
                start_withdrawal_workflow_payload = {
                    "id": str(instance_to_approve.id),
                    "receiver": instance_to_approve.address,
                    "currency": instance_to_approve.currency.coin.code,
                    "amount": int(instance_to_approve.amount - instance_to_approve.fee)
                }
                network_client.start_withdrawal_workflow(start_withdrawal_workflow_payload)
            else:
                transaction_payload: WithdrawTransaction = {
                    "withdrawal_id": str(instance_to_approve.id),
                    "sender": instance_to_approve.currency.network.hot_wallet,
                    "receiver": instance_to_approve.address,
                    "amount": int(instance_to_approve.amount - instance_to_approve.fee),
                    "currency": instance_to_approve.currency.name,
                    "private_key": "",
                    "payment": None,
                }
                async_network_client.send_withdraw_transaction(transaction_payload)

    def disapprove(self: Self):
        if (self.approved_at is not None) and (self.failed_at is None):
            return

        if self.disapproved_at is not None:
            raise AlreadyDisapproved

        self.disapproved_at = timezone.now()
        self.save()
        InternalTransaction.remove_initial_withdrawal(
            shop=self.preliminary_transaction.shop,
            transaction_request=self,
        )

    def refund(self: Self):
        if self.disapproved_at is not None:
            raise AlreadyDisapproved

        if self.failed_at is None:
            raise NotFailedWithdrawalError

        self.refunded_at = timezone.now()
        self.save()

        InternalTransaction.remove_initial_withdrawal(
            shop=self.preliminary_transaction.shop,
            transaction_request=self,
        )

    def fail(self: Self):
        self.failed_at = timezone.now()
        self.save()

    def pending(self: Self):
        self.failed_at = None
        self.save()

    def extract_transaction(self: Self, is_manual=True):
        if not self.transaction_hash:
            raise InvalidTransactionHash

        condition = self.transactions.filter(
            type__in=(
                Transaction.Type.WITHDRAW,
                Transaction.Type.MANUAL_WITHDRAW,
            ),
        ).exists()
        if condition:
            raise DuplicateTransaction

        txs_info = self.blockchain_client.get_transaction(self.transaction_hash)

        currency = Currency.objects.get(name=txs_info[0]["currency"])
        for tx in txs_info:
            if tx["receiver"].lower() != self.address.lower():
                continue

            block_date = str(datetime.fromtimestamp(tx["time"]))

            transaction = Transaction()

            transaction.transaction_hash = tx["hash"]
            transaction.amount = tx["amount"]
            transaction.receiver = tx["receiver"]
            transaction.sender = tx["sender"]
            transaction.currency = currency
            transaction.transaction_request = self
            transaction.block_date = block_date
            transaction.height = tx["height"]
            transaction.fee = tx["fee"]

            if is_manual:
                transaction.type = Transaction.Type.MANUAL_WITHDRAW
            else:
                transaction.type = Transaction.Type.WITHDRAW

            transaction.save()

            self.expired_at = None
            self.save()

            if self.type in (self.Type.WITHDRAW, self.Type.AFFILIATE_WITHDRAW):
                self.extract_internal_transaction()
            else:
                self.confirmed_at = timezone.now()
                self.save()

            return

        raise InvalidTransactionHash

    def extract_internal_transaction(self: Self):
        transactions = self.transactions.filter(
            type__in=(
                Transaction.Type.WITHDRAW,
                Transaction.Type.MANUAL_WITHDRAW,
            ),
        )
        if transactions.exists():
            self.confirmed_at = timezone.now()
            self.save()

    def manual_withdraw(self: Self, transaction_hash: str):
        with db_transaction.atomic():
            self.transaction_hash = transaction_hash
            self.save()

            self.extract_transaction()
            self.extract_internal_transaction()

    def set_tx_hash(self, tx_hash):
        self.transaction_hash = tx_hash
        self.save()

        time.sleep(60)
        if self.currency.network.native_coin.code in ("ETH", "TON", "BNB"):
            self.extract_internal_transaction()
        else:
            self.extract_transaction()

    def sync_approve(self):
        if self.disapproved_at is not None:
            raise Disapproved

        if self.refunded_at is not None:
            raise RefundedWithdrawalError

        if (self.approved_at is not None) and (self.failed_at is None):
            raise AlreadyApproved

        balance = self.currency.network.blockchain_client.get_balance(
            self.currency.network.hot_wallet,
            self.currency.name,
        )
        if self.currency.native:
            if self.amount + (2 * self.currency.fee) > balance:
                raise InsufficientBalance(
                    f"Hot wallet balance for {self.currency.name} is insufficient.",
                )
        else:
            if self.amount > balance:
                raise InsufficientBalance(
                    f"Hot wallet balance for {self.currency.name} is insufficient.",
                )

            native_balance = self.currency.network.blockchain_client.get_balance(
                self.currency.network.hot_wallet,
                self.currency.network.native_coin.code,
            )
            if 2 * self.currency.fee > native_balance:
                raise InsufficientBalance(
                    f"Hot wallet balance for {self.currency.network.native_coin.code} is insufficient.",
                )

        self.approved_at = timezone.now()
        self.failed_at = None
        self.save()

        tx = {
            "sender": self.currency.network.hot_wallet,
            "receiver": self.address,
            "amount": int(self.amount - self.fee),
            "currency": self.currency.name,
        }

        response = self.currency.network.blockchain_client.send_transaction(
            self.currency.network.hot_wallet_secret,
            tx,
        )
        self.transaction_hash = response["tx_hash"]
        self.save()


class Conversion(TransactionRequest):
    class Status(TextChoices):
        APPROVING: str = "APPROVING"
        PENDING: str = "PENDING"
        COMPLETED: str = "COMPLETED"
        DISAPPROVED: str = "DISAPPROVED"
        FAILED: str = "FAILED"

    class Type(TextChoices):
        CONVERT: str = "CONVERT"
        MANUAL_CONVERT: str = "MANUAL_CONVERT"

    converted: BooleanField[bool] = BooleanField(default=False)
    converted_amount: FloatField[float] = FloatField(default=0)
    htx_withdraw_id: CharField[float] = CharField(
        null=True,
        max_length=120,
        blank=True,
    )
    destination_currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        db_index=True,
    )
    transfer_transaction: ForeignKey[Transaction] = ForeignKey(
        to="Transaction",
        on_delete=RESTRICT,
        related_name="conversion",
        null=True,
        blank=True,
    )
    approved_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    type: CharField[str] = CharField(
        max_length=25,
        choices=Type.choices,
        db_index=True,
    )
    status: CharField[str] = CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    failed_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    disapproved_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )

    @property
    def standard_converted_amount(self: Self) -> Decimal:
        deposits = InternalTransaction.objects.filter(
            transaction_request=self.id,
            type=InternalTransaction.Type.Deposit,
        )

        if not deposits.exists():
            return Decimal(0)

        aggregate_deposits = deposits.aggregate(total=Sum("amount"))
        decimals: int = self.destination_currency.coin.decimals
        standard_amount = Decimal(float(aggregate_deposits["total"]) / (10 ** decimals))
        return standard_amount or 0

    def convert(self: Self):
        if not hasattr(self, "transfer_transaction"):
            raise TransferToBinanceNotFound(
                detail="transfer to htx not found",
            )

        amount = float(self.amount / 10 ** self.currency.coin.decimals)

        allowed_decimals = self.currency.coin.conversion_allowed_decimals
        amount = amount * (10 ** allowed_decimals)
        amount = int(amount)
        amount = amount / (10 ** allowed_decimals)

        async_htx.convert(
            client_order_id=str(self.pk),
            origin_coin_code=self.currency.coin.code,
            destination_coin_code=self.destination_currency.coin.code,
            amount=amount,
        )

    def htx_withdraw(self: Self):
        if not self.converted:
            raise PaymentNotConverted(detail="transfer to htx not found")

        withdraw_transaction = Transaction.objects.filter(
            transaction_request=self,
            type=Transaction.Type.HTX_WITHDRAW,
        )

        if withdraw_transaction.exists():
            raise ConversionWithdrawalAlreadyExistsError

        htx_withdrawal_fee = float(self.destination_currency.htx_withdrawal_fee) * 1.2
        amount = float(self.converted_amount - htx_withdrawal_fee)
        amount = amount * 10 ** 6
        amount = int(amount)
        amount = amount / 10 ** 6

        async_htx.withdraw_and_update_conversion(
            client_order_id=str(self.id.hex),
            conversion_id=str(self.id),
            coin_code=self.destination_currency.coin.code,
            network_token=self.destination_currency.network.token_standard,
            amount=amount,
            address=self.destination_currency.network.hot_wallet,
        )

    def verify_htx_withdraw(self: Self):
        async_htx.verify_withdraw(
            conversion_id=str(self.pk),
            client_order_id=str(self.id.hex),
        )

    def create_htx_withdraw(self, hash: str):
        blockchain_client: BlockchainClient = (
            self.destination_currency.blockchain_client
        )
        transactions: list = blockchain_client.get_transaction(hash)
        if not transactions:
            raise NoHTXWithdrawalTransactionFoundError

        tx: dict = transactions[0]

        currency: Currency = Currency.objects.get(name=tx["currency"])

        transaction: Transaction = Transaction()
        transaction.sender = tx["sender"]
        transaction.receiver = tx["receiver"]
        transaction.currency = currency
        transaction.amount = tx["amount"]
        transaction.fee = tx["fee"]
        transaction.transaction_hash = hash
        transaction.block_date = datetime.fromtimestamp(tx["time"])
        transaction.type = Transaction.Type.HTX_WITHDRAW
        transaction.transaction_request = self
        transaction.save()

        deposit_internal_transaction: InternalTransaction = InternalTransaction()
        deposit_internal_transaction.transaction_request = self
        deposit_internal_transaction.type = InternalTransaction.Type.Deposit
        deposit_internal_transaction.currency = self.destination_currency

        rate = self.currency.coin.price / self.destination_currency.coin.price
        destination_fee = (
                (self.fee / (10 ** self.currency.coin.decimals))
                * 10 ** self.destination_currency.coin.decimals
                * rate
        )
        destination_commission = (
                (self.commission / (10 ** self.currency.coin.decimals))
                * 10 ** self.destination_currency.coin.decimals
                * rate
        )
        deposit_internal_transaction.amount = (
                transaction.amount - destination_fee - destination_commission
        )

        deposit_internal_transaction.shop = self.preliminary_transaction.shop
        deposit_internal_transaction.save()
        self.confirmed_at = timezone.now()

        self.save()

        return transaction

    def approve(self: Self):
        if self.disapproved_at is not None:
            raise Disapproved

        if (self.approved_at is not None) and (self.failed_at is None):
            raise AlreadyApproved

        network_client: AsyncBlockchainClient = (
            self.currency.network.async_blockchain_client
        )

        with db_transaction.atomic():
            self.approved_at = timezone.now()
            self.failed_at = None
            self.save()

            receiver: str = htx.get_deposit_address(
                coin_code=self.currency.coin.code,
                network_token=self.currency.network.token_standard,
            )
            transaction = {
                "sender": self.currency.network.hot_wallet,
                "receiver": receiver,
                "amount": int(self.amount),
                "currency": self.currency.name,
                "conversion_id": str(self.pk),
            }
            network_client.send_conversion_transaction(transaction)

    def disapprove(self: Self):
        if (self.approved_at is not None) and (self.failed_at is None):
            return

        if self.disapproved_at is not None:
            raise AlreadyDisapproved

        self.disapproved_at = timezone.now()
        self.save()
        InternalTransaction.remove_initial_withdrawal(
            shop=self.preliminary_transaction.shop,
            transaction_request=self,
        )

    def fail(self: Self):
        self.failed_at = timezone.now()
        self.save()

    def pending(self: Self):
        self.failed_at = None
        self.save()

    def create_transfer(
            self,
            receiver: str,
            amount: float,
            currency: str,
            sender: str,
            hash_: str,
            time: int,
            fee: int,
    ):
        currency: Currency = Currency.objects.get(
            name=currency,
        )

        transaction: Transaction = Transaction()
        transaction.sender = sender
        transaction.receiver = receiver
        transaction.currency = currency
        transaction.amount = int(amount)
        transaction.fee = fee
        transaction.transaction_hash = hash_
        transaction.block_date = datetime.fromtimestamp(time)
        transaction.type = Transaction.Type.COLLECT
        transaction.transaction_request = self
        transaction.save()

        self.transfer_transaction = transaction
        self.save()

        return transaction

    def save(self: Self, *args, **kwargs):
        if self._state.adding:
            if DISABLE_CONVERSION:
                raise ConversionIsDisabledError

            if not self.currency.convertable:
                raise CurrencyIsNotConvertableError(
                    "origin currency is not convertable",
                )

            if not self.destination_currency.convertable:
                raise CurrencyIsNotConvertableError(
                    "destination currency is not convertable",
                )

        coin: Coin = self.currency.coin

        normalized_amount = (
                self.amount / 10 ** self.currency.coin.decimals
        ).normalize()
        decimals_places = normalized_amount.as_tuple().exponent * -1
        if coin.conversion_allowed_decimals < decimals_places:
            raise InvalidDecimals(
                f"Only {coin.conversion_allowed_decimals}"
                f" decimals places are allowed",
            )

        is_adding = self._state.adding
        if is_adding and self.type == self.Type.MANUAL_CONVERT:
            min_amount = (
                                 (MIN_CONVERTABLE_AMOUNT * 10 ** PRICE_DECIMALS)
                                 / self.currency.coin.price
                         ) * 10 ** self.currency.coin.decimals

            if min_amount > self.amount:
                raise UnderMinimumAcceptedAmount

            self.status = self.Status.APPROVING

            self.fee = self.currency.calculated_fee * 2
            self.commission = (
                    self.amount * self.preliminary_transaction.shop.commission_rate
            )
            if (self.fee + self.commission) >= self.amount:
                raise DustTransaction

            balance = self.preliminary_transaction.shop.balance(self.currency)
            if self.amount > balance:
                raise InsufficientBalance

        if self.approved_at is not None:
            self.status = self.Status.PENDING
        if self.failed_at is not None:
            self.status = self.Status.FAILED
        if self.disapproved_at is not None:
            self.status = self.Status.DISAPPROVED
        if self.confirmed_at is not None:
            self.status = self.Status.COMPLETED

        super().save(*args, **kwargs)

        if is_adding:
            InternalTransaction.add_initial_withdraw(
                shop=self.preliminary_transaction.shop,
                transaction_request=self,
                amount=self.amount - self.fee - self.commission,
            )


class Transaction(BaseAbstractModel):
    class Type(TextChoices):
        DEPOSIT: str = "DEPOSIT"
        DELEGATE: str = "DELEGATE"
        COLLECT: str = "COLLECT"
        RECLAIM: str = "RECLAIM"
        MANUAL_COLLECT: str = "MANUAL_COLLECT"
        WITHDRAW: str = "WITHDRAW"
        MANUAL_WITHDRAW: str = "MANUAL_WITHDRAW"
        BINANCE_WITHDRAW: str = "BINANCE_WITHDRAW"
        HTX_WITHDRAW: str = "HTX_WITHDRAW"

    transaction_request: ForeignKey[TransactionRequest] = ForeignKey(
        TransactionRequest,
        on_delete=RESTRICT,
        db_index=True,
        related_name="transactions",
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
        related_name="transactions",
    )
    type: CharField[str] = CharField(
        max_length=25,
        choices=Type.choices,
    )
    height: DecimalField[int] = DecimalField(
        max_digits=64,
        decimal_places=0,
        null=True,
        blank=True,
    )
    fee: BigIntegerField[int] = BigIntegerField(null=True, blank=True)
    price: DecimalField[Decimal] = DecimalField(
        max_digits=PRICE_MAX_DIGITS + PRICE_DECIMALS,
        decimal_places=0,
    )
    kyt_rejected_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    kyt_verified_at: DateTimeField[datetime] = DateTimeField(
        null=True,
        blank=True,
    )
    kyt_risk_score: DecimalField[Decimal] = DecimalField(
        max_digits=PERCENTAGE_MAX_DIGITS,
        decimal_places=PERCENTAGE_DECIMAL_PLACES,
        null=True,
        blank=True,
    )

    @property
    def dust(self: Self) -> bool:
        return (
                self.transaction_request.fee + self.transaction_request.commission
        ) > self.amount

    @property
    def internal_transactions(self: Self):
        raise NotImplementedError

    @property
    def mock(self: Self) -> bool:
        return self.transaction_request.preliminary_transaction.shop.mock

    @property
    def standard_amount(self: Self) -> float:
        return self.standardize_crypto(
            self.amount,
        )

    @property
    def standard_fee(self: Self) -> float:
        # TODO: fix this after removing null=True from fee
        if self.fee:
            return self.standardize_crypto(
                self.fee,
            )
        return 0

    def standardize_crypto(self: Self, crypto_amount: Decimal) -> float:
        decimals: int = self.currency.coin.decimals
        return float(crypto_amount / (10 ** decimals))

    def confirmations(self: Self):
        current_block: Block = (
            Block.objects.filter(
                network=self.currency.network,
            )
            .order_by("-height")
            .first()
        )
        if self.height:
            return current_block.height - self.height
        return 0

    def send_deposit_for_kyt(self: Self):
        if (
                self.type != Transaction.Type.DEPOSIT
                or self.kyt_rejected_at
                or self.kyt_verified_at
        ):
            return

        currency_code = self.currency.coin.code.lower()
        native_coin = self.currency.network.native_coin.code.lower()

        transaction: CrystalTransaction = {
            "tx_id": str(self.id),
            "currency_code": currency_code,
            "native_coin": native_coin,
            "address": self.receiver,
            "name": self.sender,
            "direction": TransactionType.DEPOSIT,
            "tx_hash": self.transaction_hash,
        }
        async_crystal.add_transaction(transaction)

    def save(self: Self, *args, **kwargs):
        if self._state.adding:
            self.price = self.currency.coin.price

            if self.type == self.Type.MANUAL_COLLECT:
                payment: Payment = self.transaction_request

                if payment.currency != self.currency:
                    raise InvalidCurrency

                if payment.transactions.filter(type=self.Type.DEPOSIT).exists():
                    raise MultipleDeposit

                if self.dust:
                    raise DustTransaction

                super().save(*args, **kwargs)
                payment.save()
            elif self.type == self.Type.DEPOSIT:
                if self.dust:
                    raise DustTransaction

                super().save(*args, **kwargs)

                self.transaction_request.save()

                if DISABLE_KYT:
                    self.kyt_risk_score = 0
                    self.kyt_verified_at = timezone.now()

                    payment: Payment = Payment.objects.filter(
                        pk=self.transaction_request_id,
                    ).first()
                    if self.currency.network.native_coin.code not in ("ETH", "TON", "BNB"):
                        payment.collect_or_delegate()
                else:
                    # send deposit transaction for kyt
                    self.send_deposit_for_kyt()

            elif self.type == self.Type.DELEGATE:
                super().save(*args, **kwargs)

            elif self.type == self.Type.COLLECT:
                super().save(*args, **kwargs)

                payment = self.transaction_request.payment
                if (
                        payment.status == Payment.Status.MULTIPLE or
                        payment.currency.network.native_coin.code in ("ETH", "TON", "BNB")
                ):
                    payment.expired_at = None
                    payment.save()
                    payment.extract_internal_transactions()
            else:
                super().save(*args, **kwargs)
        else:
            # update kyt status
            payment: Payment = Payment.objects.filter(
                pk=self.transaction_request_id,
            ).first()

            if self.type == Transaction.Type.DEPOSIT and payment:
                if self.kyt_rejected_at:
                    payment.rejected_at = self.kyt_rejected_at

                elif self.kyt_risk_score and not self.kyt_verified_at:
                    if self.kyt_risk_score > 0:
                        if self.kyt_risk_score < KYT_MAX_ACCEPTABLE_RISK_SCORE:
                            self.kyt_verified_at = timezone.now()
                            payment.collect_or_delegate()
                        else:
                            self.kyt_rejected_at = timezone.now()
                            payment.rejected_at = self.kyt_rejected_at

                payment.save()

            super().save(*args, **kwargs)

    @staticmethod
    def generate_mock(payment, transaction_type: int) -> Transaction:
        transaction: Transaction = Transaction()
        transaction.transaction_request = payment

        transaction_date = payment.created_at
        if random() < MOCK_TRANSACTION_DELAYED_RATE:
            transaction_date += timedelta(hours=4)

        transaction.created_at = transaction_date
        transaction.block_date = transaction_date
        transaction.transaction_hash = str(uuid4())
        transaction.sender = str(uuid4())
        transaction.receiver = payment.address
        transaction.amount = choice(
            [
                payment.amount,
                round(payment.amount + payment.amount * Decimal(0.1)),
                round(payment.amount - payment.amount * Decimal(0.1)),
            ],
        )
        transaction.currency = payment.currency
        transaction.type = transaction_type

        return transaction

    def __str__(self: Self) -> str:
        return self.transaction_hash

    def extract_price(self: Self):
        time = int(self.block_date.timestamp() * 1000)
        self.price = self.currency.coin.get_price_history(time)
        self.save()


class Block(BaseAbstractModel):
    height: DecimalField[int] = DecimalField(
        max_digits=64,
        decimal_places=0,
    )
    date: DateTimeField[datetime] = DateTimeField()
    network: ForeignKey[Network] = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
    )

    def publish_active_payments(self: Self):
        payments = Payment.objects.filter(
            currency__network=self.network,
            due_date__gt=self.date,
            expired_at__isnull=True,
            confirmed_at__isnull=True,
            rejected_at__isnull=True,
            transactions__isnull=True,
        )
        active_wallets = []
        for payment in payments:
            active_wallets.append(
                {
                    "address": payment.wallet.address,
                    "payment": str(payment.id),
                    "currency_name": payment.currency.name,
                },
            )

        if len(active_wallets) == 0:
            return

        network: Network = self.network
        network.async_extractor_client.public_active_wallet(
            {
                "height": int(self.height),
                "time": int(self.date.timestamp()),
                "network": network.native_coin.code,
            },
            active_wallets,
        )

    def save(self: Self, *args, **kwargs) -> None:
        super().save(*args, **kwargs)
        self.publish_active_payments()
        self.confirm_payments()

    def confirm_payments(self: Self):
        network: Network = self.network
        payments = Payment.objects.filter(
            currency__network=network,
            expired_at__isnull=True,
            rejected_at__isnull=True,
            confirmed_at__isnull=True,
            transactions__type__in=(
                Transaction.Type.COLLECT,
                Transaction.Type.MANUAL_COLLECT,
            ),
        )
        for payment in payments:
            payment: Payment = payment

            for transaction_ in payment.transactions.filter(
                    type__in=(
                            Transaction.Type.DEPOSIT,
                            Transaction.Type.MANUAL_COLLECT,
                    ),
            ):
                condition = (
                        transaction_.type == Transaction.Type.DEPOSIT
                        and not payment.currency.native
                        and not payment.transactions.filter(
                    type=Transaction.Type.RECLAIM,
                ).exists()
                )
                if condition:
                    continue

                txs: list[
                    HeightTransaction
                ] = payment.blockchain_client.get_transaction(
                    transaction_.transaction_hash,
                )
                for tx in txs:
                    if (
                            transaction_.type == Transaction.Type.DEPOSIT
                            and tx["receiver"].lower() == payment.wallet.address.lower()
                    ) or (
                            transaction_.type == Transaction.Type.MANUAL_COLLECT
                            and tx["receiver"].lower() == payment.hot_wallet.lower()
                    ):
                        completed = False
                        if payment.currency.native:
                            if payment.transaction_collect:
                                completed = True
                        elif (
                                payment.transaction_collect and payment.transaction_reclaim
                        ) or transaction_.type == Transaction.Type.MANUAL_COLLECT:
                            completed = True
                        if completed:
                            if tx["height"] == transaction_.height:
                                if not payment.fixed_rate:
                                    payment.fee = payment.real_fee

                                payment.extract_internal_transactions()
                            else:
                                payment.rejected_at = timezone.now()
                                payment.save()


class InternalTransaction(BaseAbstractModel):
    class Type(TextChoices):
        Deposit: str = "Deposit"
        Withdraw: str = "Withdraw"
        Affiliate: str = "Affiliate"
        Withdraw_Affiliate: str = "Withdraw_Affiliate"

    amount: DecimalField[decimal] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    type: CharField[str] = CharField(
        max_length=25,
        choices=Type.choices,
        db_index=True,
    )
    transaction_request: ForeignKey[TransactionRequest] = ForeignKey(
        TransactionRequest,
        on_delete=RESTRICT,
        db_index=True,
        null=True,
        blank=True,
        related_name="internal_transactions",
    )
    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="shops",
        db_index=True,
        null=True,
        blank=True,
    )
    currency: ForeignKey[Currency] = ForeignKey(
        to=Currency,
        on_delete=RESTRICT,
        related_name="currencies",
        db_index=True,
    )
    level: SmallIntegerField = SmallIntegerField(null=True, blank=True)

    @property
    def mock(self: Self) -> bool:
        return self.transaction_request.preliminary_transaction.shop.mock

    @classmethod
    def estimated_value_calculator(cls) -> CombinedExpression:
        estimated_value = (F("amount") * F("currency__coin__price")) / (
                10 ** (F("currency__coin__decimals") + PRICE_DECIMALS)
        )
        return estimated_value

    @classmethod
    def annotate_preliminary_type(cls) -> Case:
        return Case(
            When(
                transaction_request__preliminary_transaction__invoice__isnull=False,
                then=Value("INVOICE"),
            ),
            When(
                transaction_request__preliminary_transaction__donationlink__isnull=False,
                then=Value("DONATION"),
            ),
            When(
                transaction_request__preliminary_transaction__subscription__isnull=False,
                then=Value("SUBSCRIPTION"),
            ),
            When(
                transaction_request__preliminary_transaction__poslink__isnull=False,
                then=Value("POS"),
            ),
            When(
                transaction_request__preliminary_transaction__masswithdrawal__isnull=False,
                then=Value("MASSWITHDRAWAL"),
            ),
            default=Value("DIRECT"),
        )

    @classmethod
    def annotate_transaction_request_type(cls) -> Case:
        return Case(
            When(
                transaction_request__payment__isnull=False,
                then=Value("PAYMENT"),
            ),
            When(
                transaction_request__conversion__isnull=False,
                then=Value("CONVERSION"),
            ),
            When(
                transaction_request__withdrawal__isnull=False,
                then=Value("WITHDRAWAL"),
            ),
            default=Value("INVALID"),
        )

    @staticmethod
    def add_deposit(
            amount: int,
            shop: Shop,
            currency: Currency,
            transaction_request: TransactionRequest = None,
    ):
        input_tx: InternalTransaction = InternalTransaction(
            created_at=transaction_request.created_at,
            amount=amount,
            type=InternalTransaction.Type.Deposit,
            shop=shop,
            currency=currency,
            transaction_request=transaction_request,
        )
        input_tx.save()

    @staticmethod
    def add_affiliate(
            amount: int,
            shop: Shop,
            transaction_request: TransactionRequest = None,
    ):
        affiliation_currency: Currency = Currency.objects.get(name="USDTTRC20")
        rate = transaction_request.currency.coin.price / affiliation_currency.coin.price

        amount_in_affiliate_currency = (
                (amount / (10 ** transaction_request.currency.coin.decimals))
                * 10 ** affiliation_currency.coin.decimals
                * rate
        )

        max_levels = max(list(AFFILIATION_REWARD_RATE.keys()))

        level = 1
        current_user = shop.owner
        while level <= max_levels:
            referral_link: ReferralLink = current_user.referral_link
            if not referral_link or referral_link.is_deleted:
                break

            input_tx: InternalTransaction = InternalTransaction(
                amount=(amount_in_affiliate_currency * AFFILIATION_REWARD_RATE[level]),
                type=InternalTransaction.Type.Affiliate,
                shop=referral_link.shop,
                level=level,
                currency=affiliation_currency,
                transaction_request=transaction_request,
            )
            input_tx.save()
            level += 1
            current_user = referral_link.shop.owner

    @staticmethod
    def add_initial_withdraw(
            shop: Shop,
            transaction_request: TransactionRequest,
            amount: int,
    ):
        type_: InternalTransaction.Type

        is_conversion = hasattr(
            transaction_request,
            "conversion",
        ) and transaction_request.conversion.type in (
                            Conversion.Type.CONVERT,
                            Conversion.Type.MANUAL_CONVERT,
                        )

        is_withdrawal = hasattr(
            transaction_request,
            "withdrawal",
        ) and transaction_request.withdrawal.type in (
                            Withdrawal.Type.WITHDRAW,
                            Withdrawal.Type.MASS_WITHDRAWAL,
                        )

        is_affiliate_withdrawal = (
                hasattr(transaction_request, "withdrawal")
                and transaction_request.withdrawal.type
                == Withdrawal.Type.AFFILIATE_WITHDRAW
        )

        if is_conversion or is_withdrawal:
            type_ = InternalTransaction.Type.Withdraw
        elif is_affiliate_withdrawal:
            type_ = InternalTransaction.Type.Withdraw_Affiliate
        else:
            raise ValueError("invalid type")

        input_tx: InternalTransaction = InternalTransaction(
            amount=amount,
            type=type_,
            shop=shop,
            currency=transaction_request.currency,
            transaction_request=transaction_request,
        )
        input_tx.save()

    @staticmethod
    def remove_initial_withdrawal(
            shop: Shop,
            transaction_request: TransactionRequest,
    ):
        if transaction_request.confirmed_at is not None:
            return

        internal_transaction: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.get(
            transaction_request=transaction_request,
        )
        internal_transaction.delete()

    @staticmethod
    def annotate_estimated_value(
            transactions: QuerySet[InternalTransaction],
    ) -> QuerySet[InternalTransaction]:
        internal_txs_annotated = transactions.annotate(
            estimated_price=InternalTransaction.estimated_value_calculator(),
        )
        return internal_txs_annotated

    @staticmethod
    def transactions_accumulated(
            transactions: QuerySet[InternalTransaction],
    ) -> float:
        internal_txs_annotated = InternalTransaction.annotate_estimated_value(
            transactions,
        )
        internal_txs_grouped_by = internal_txs_annotated.aggregate(
            total=Sum("estimated_price"),
        )
        total = 0
        if internal_txs_grouped_by["total"]:
            total = internal_txs_grouped_by["total"]

        return total


class Hook(BaseAbstractModel):
    shop: ForeignKey[Shop] = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="hooks",
        db_index=True,
        null=True,
        blank=True,
    )
    webhook_url: URLField[str] = URLField()
    status: IntegerField = IntegerField()
    payload: JSONField = JSONField()


# endregion


# region views


class DailyCurrencyDepositViewTable(ViewTable):
    created_at: DateTimeField[datetime] = DateTimeField(primary_key=True)
    currency_name: TextField[str] = TextField()
    coin_code: TextField[str] = TextField()
    coin_name: TextField[str] = TextField()
    network_token_standard: TextField[str] = TextField()
    coin_is_native: BooleanField[bool] = BooleanField()
    shop: ForeignKey[Shop] = ForeignKey(
        Shop,
        on_delete=RESTRICT,
    )
    owner: ForeignKey[User] = ForeignKey(
        User,
        on_delete=RESTRICT,
    )
    value: DecimalField[int] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    amount: DecimalField[int] = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=PRICE_DECIMALS,
    )

    @classmethod
    def get_query(cls):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            type=InternalTransaction.Type.Deposit,
            transaction_request__payment__isnull=False,
        )

        internal_txs = (
            internal_txs.annotate(
                date=Trunc("created_at", "day"),
                estimated_value=InternalTransaction.estimated_value_calculator(),
                owner_id=F("shop__owner"),
                standard_amount=F("amount") / (10 ** F("currency__coin__decimals")),
            )
            .values(
                "currency__name",
                "date",
                "shop",
                "owner_id",
            )
            .annotate(
                value=Sum("estimated_value"),
                created_at=F("date"),
                amount=F("standard_amount"),
                currency_name=F("currency__name"),
                coin_code=F("currency__coin__code"),
                coin_name=F("currency__coin__name"),
                network_token_standard=F("currency__network__token_standard"),
                coin_is_native=ExpressionWrapper(
                    Q(currency__coin=F("currency__network__native_coin")),
                    output_field=BooleanField(),
                ),
            )
            .order_by("-created_at")
        )

        return (
            connection.cursor()
            .mogrify(
                *internal_txs.query.sql_with_params(),
            )
            .decode()
        )

    @staticmethod
    def currencies_shares(queryset: QuerySet) -> QuerySet:
        result = queryset.values(
            "currency_name",
            "coin_code",
            "coin_name",
            "network_token_standard",
            "coin_is_native",
        ).annotate(
            value=Sum("value", output_field=DecimalField()),
            amount=Sum("amount", output_field=DecimalField()),
        )

        total = 0
        invoices_total = result.aggregate(total_value=Sum("value"))
        if invoices_total["total_value"]:
            total = invoices_total["total_value"]

        result = result.annotate(
            percentage=(
                    (F("value") * Value(99.99, output_field=DecimalField()))
                    / Value(total, output_field=DecimalField())
            ),
        )

        result = result.order_by("-percentage")

        return result


class DailyDepositViewTable(ViewTable):
    created_at: DateTimeField[datetime] = DateTimeField(primary_key=True)
    shop: ForeignKey[Shop] = ForeignKey(
        Shop,
        on_delete=RESTRICT,
    )
    owner: ForeignKey[User] = ForeignKey(
        User,
        on_delete=RESTRICT,
    )
    amount: DecimalField[int] = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=PRICE_DECIMALS,
    )

    @classmethod
    def get_query(cls):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            type=InternalTransaction.Type.Deposit,
            transaction_request__payment__isnull=False,
        )

        internal_txs = (
            internal_txs.annotate(
                date=Trunc("created_at", "day"),
                estimated_value=InternalTransaction.estimated_value_calculator(),
                owner_id=F("shop__owner"),
            )
            .values(
                "date",
                "shop",
            )
            .annotate(
                amount=Sum("estimated_value"),
                created_at=F("date"),
                owner_id=F("owner_id"),
            )
            .order_by("-created_at")
        )

        return (
            connection.cursor()
            .mogrify(
                *internal_txs.query.sql_with_params(),
            )
            .decode()
        )


class MonthlyDepositViewTable(ViewTable):
    created_at: DateTimeField[datetime] = DateTimeField(primary_key=True)
    shop: ForeignKey[Shop] = ForeignKey(
        Shop,
        on_delete=RESTRICT,
    )
    owner: ForeignKey[User] = ForeignKey(
        User,
        on_delete=RESTRICT,
    )
    amount: DecimalField[int] = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=PRICE_DECIMALS,
    )

    @classmethod
    def get_query(cls):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            type=InternalTransaction.Type.Deposit,
            transaction_request__payment__isnull=False,
        )

        internal_txs = (
            internal_txs.annotate(
                date=Trunc("created_at", "month"),
                estimated_value=InternalTransaction.estimated_value_calculator(),
                owner_id=F("shop__owner"),
            )
            .values(
                "date",
                "shop",
            )
            .annotate(
                amount=Sum("estimated_value"),
                created_at=F("date"),
                owner_id=F("owner_id"),
            )
            .order_by("-created_at")
        )

        return (
            connection.cursor()
            .mogrify(
                *internal_txs.query.sql_with_params(),
            )
            .decode()
        )


class AffiliateDepositsViewTable(ViewTable):
    created_at: DateTimeField[datetime] = DateTimeField(primary_key=True)
    shop: ForeignKey[shop] = ForeignKey(
        Shop,
        on_delete=RESTRICT,
    )
    owner: ForeignKey[User] = ForeignKey(
        User,
        on_delete=RESTRICT,
    )
    estimated_amount: DecimalField[int] = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=PRICE_DECIMALS,
    )
    reference: TextField[str] = TextField()
    email: TextField[str] = TextField()
    level: SmallIntegerField[int] = SmallIntegerField()

    @classmethod
    def get_query(cls):
        internal_txs: QuerySet[InternalTransaction] = (
            InternalTransaction.objects.filter(
                type=InternalTransaction.Type.Affiliate,
            )
            .annotate(
                reference=Lower(
                    "transaction_request__payment__"
                    "preliminary_transaction__reference",
                ),
                estimated_amount=InternalTransaction.estimated_value_calculator(),
                email=Lower(
                    "transaction_request__payment__"
                    "preliminary_transaction__shop__owner__email",
                ),
                owner_id=F("shop__owner"),
            )
            .values(
                "created_at",
                "reference",
                "estimated_amount",
                "email",
                "owner_id",
                "shop",
                "level",
            )
            .order_by("-created_at")
        )

        return (
            connection.cursor()
            .mogrify(
                *internal_txs.query.sql_with_params(),
            )
            .decode()
        )


class AffiliateReferralViewTable(ViewTable):
    shop: OneToOneField[Shop] = OneToOneField(
        Shop,
        on_delete=RESTRICT,
        primary_key=True,
    )
    owner: ForeignKey[User] = ForeignKey(
        User,
        on_delete=RESTRICT,
    )
    total_amount: DecimalField[int] = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=PRICE_DECIMALS,
    )
    transaction_count: IntegerField[int] = IntegerField()
    email: TextField[str] = TextField()
    level: SmallIntegerField[int] = SmallIntegerField()

    @classmethod
    def get_query(cls):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            type=InternalTransaction.Type.Affiliate,
        ).annotate(
            reference=Lower(
                "transaction_request__payment__preliminary_transaction__reference",
            ),
            estimated_amount=InternalTransaction.estimated_value_calculator(),
            email=Lower(
                "transaction_request__payment__"
                "preliminary_transaction__shop__owner__email",
            ),
            owner_id=F("shop__owner"),
        )

        result = (
            internal_txs.values(
                "shop",
                "owner_id",
                "email",
                "level",
            )
            .annotate(
                transaction_count=Count("reference"),
                total_amount=Sum("estimated_amount"),
            )
            .order_by("-total_amount")
        )

        return (
            connection.cursor()
            .mogrify(
                *result.query.sql_with_params(),
            )
            .decode()
        )


class DailyTotalDepositStatsViewTable(ViewTable):
    created_at: DateTimeField[datetime] = DateTimeField(primary_key=True)
    currency_name: CharField[str] = CharField()
    coin_is_native: BooleanField[bool] = BooleanField()
    coin_code: CharField[str] = CharField()
    network_token_standard: CharField[str] = CharField()
    preliminary: CharField[str] = CharField()
    value: DecimalField[int] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )

    @classmethod
    def get_query(cls):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            type=InternalTransaction.Type.Deposit,
            transaction_request__payment__isnull=False,
            transaction_request__preliminary_transaction__shop__mock=False,
        )

        internal_txs = (
            internal_txs.annotate(
                date=Trunc("created_at", "day"),
                estimated_value=InternalTransaction.estimated_value_calculator(),
                currency_name=F("currency__name"),
                coin_code=F("currency__coin__code"),
                network_token_standard=F("currency__network__token_standard"),
                coin_is_native=ExpressionWrapper(
                    Q(currency__coin=F("currency__network__native_coin")),
                    output_field=BooleanField(),
                ),
                preliminary=InternalTransaction.annotate_preliminary_type(),
            )
            .values(
                "currency_name",
                "coin_is_native",
                "coin_code",
                "network_token_standard",
                "preliminary",
            )
            .annotate(
                value=Sum("estimated_value"),
                created_at=F("date"),
            )
            .order_by("-created_at")
        )

        return (
            connection.cursor()
            .mogrify(
                *internal_txs.query.sql_with_params(),
            )
            .decode()
        )

    @staticmethod
    def currencies_shares(queryset: QuerySet) -> QuerySet:
        result = queryset.values(
            "currency_name",
            "coin_is_native",
            "coin_code",
            "network_token_standard",
        ).annotate(
            value=Sum("value", output_field=DecimalField()),
        )

        invoices_total = result.aggregate(total_value=Sum("value"))
        total = invoices_total.get("total_value", 0)

        result = result.annotate(
            percentage=(
                    (F("value") * Value(99.99, output_field=DecimalField()))
                    / Value(total, output_field=DecimalField())
            ),
        )

        result = result.order_by("-percentage")

        return result

    @staticmethod
    def preliminaries_shares(queryset: QuerySet) -> QuerySet:
        result = queryset.values(
            "preliminary",
        ).annotate(
            value=Sum("value", output_field=DecimalField()),
        )

        invoices_total = result.aggregate(total_value=Sum("value"))
        total = invoices_total.get("total_value", 0)

        result = result.annotate(
            percentage=(
                    (F("value") * Value(99.99, output_field=DecimalField()))
                    / Value(total, output_field=DecimalField())
            ),
        )

        result = result.order_by("-percentage")

        return result


class DailyTotalNetworkStatsViewTable(ViewTable):
    created_at: DateTimeField[datetime] = DateTimeField(primary_key=True)
    network_name: CharField[str] = CharField()
    fee: DecimalField[int] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    commission: DecimalField[int] = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )

    @classmethod
    def get_query(cls):
        transaction_requests: QuerySet[
            TransactionRequest
        ] = TransactionRequest.objects.filter(
            confirmed_at__isnull=False,
            preliminary_transaction__shop__mock=False,
        )

        transaction_requests = (
            transaction_requests.annotate(
                date=Trunc("created_at", "day"),
                estimated_fee=TransactionRequest.estimated_fee_calculator(),
                estimated_commission=(
                    TransactionRequest.estimated_commission_calculator()
                ),
                network_name=F("currency__network__name"),
            )
            .values(
                "network_name",
            )
            .annotate(
                fee=Sum("estimated_fee"),
                commission=Sum("estimated_commission"),
                created_at=F("date"),
            )
            .order_by("-created_at")
        )

        return (
            connection.cursor()
            .mogrify(
                *transaction_requests.query.sql_with_params(),
            )
            .decode()
        )

    @staticmethod
    def network_shares(queryset: QuerySet) -> QuerySet:
        result = queryset.values(
            "network_name",
        ).annotate(
            fee=Sum("fee", output_field=DecimalField()),
            commission=Sum("commission", output_field=DecimalField()),
        )

        total_fee = result.aggregate(total=Sum("fee"))
        total = total_fee.get("total", 0)

        result = result.annotate(
            fee_percentage=(
                    (F("fee") * Value(99.99, output_field=DecimalField()))
                    / Value(total, output_field=DecimalField())
            ),
        )

        result = result.order_by("-fee_percentage")

        return result


class MonthlyTotalBalanceViewTable(ViewTable):
    created_at: DateTimeField[datetime] = DateTimeField(primary_key=True)
    transaction_request_type: CharField[str] = CharField()
    value: DecimalField[int] = DecimalField(
        max_digits=PRICE_MAX_DIGITS,
        decimal_places=PRICE_DECIMALS,
    )

    @classmethod
    def get_query(cls):
        internal_txs: QuerySet[
            InternalTransaction
        ] = InternalTransaction.objects.filter(
            Q(transaction_request__preliminary_transaction__shop__mock=False)
            & Q(
                type__in=(
                    InternalTransaction.Type.Deposit,
                    InternalTransaction.Type.Withdraw,
                ),
            )
            & (
                    Q(transaction_request__payment__isnull=False)
                    | Q(transaction_request__withdrawal__isnull=False)
            ),
        )

        internal_txs = (
            internal_txs.annotate(
                date=Trunc("created_at", "month"),
                estimated_value=InternalTransaction.estimated_value_calculator(),
                transaction_request_type=(
                    InternalTransaction.annotate_transaction_request_type()
                ),
            )
            .values(
                "transaction_request_type",
            )
            .annotate(
                value=Sum("estimated_value"),
                created_at=F("date"),
            )
            .order_by("-created_at")
        )

        return (
            connection.cursor()
            .mogrify(
                *internal_txs.query.sql_with_params(),
            )
            .decode()
        )

# endregion
