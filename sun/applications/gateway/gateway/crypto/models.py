import string
from datetime import timedelta
from random import sample
from uuid import uuid4

from django.db.models import (
    RESTRICT,
    BigIntegerField,
    CheckConstraint,
    DateTimeField,
    DecimalField,
    FloatField,
    ForeignKey,
    IntegerChoices,
    Model,
    Q,
    SmallIntegerField,
    TextField,
    UniqueConstraint,
    UUIDField,
    ManyToManyField,
    BooleanField,
    IntegerField,
)
from django.db.models.functions import Lower
from django.utils import timezone

from sun.applications.gateway.gateway.account.models import User
from sun.applications.gateway.gateway.crypto.managers import (
    CoinManager,
    NetworkManager,
    OrderManager,
    ShopManager,
    TransactionManager,
    WithdrawalManager,
)
from sun.applications.gateway.gateway.crypto.settings import (
    CRYPTO_DECIMAL_PLACES,
    CRYPTO_MAX_DIGITS,
)


class BaseAbstractModel(Model):
    id: UUIDField = UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False,
        db_index=True,
    )
    created_at: DateTimeField = DateTimeField(
        auto_now_add=True,
        db_index=True,
    )
    modified_at: DateTimeField = DateTimeField(
        auto_now=True,
        db_index=True,
    )

    class Meta:
        abstract = True


class Shop(BaseAbstractModel):
    name: TextField = TextField()
    owner: ForeignKey = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="shops",
        db_index=True,
    )
    is_shop_active: BooleanField = BooleanField(default=True)
    is_shop_default: BooleanField = BooleanField(default=False)

    objects = ShopManager()

    class Meta:
        constraints = [
            UniqueConstraint(Lower("name"), name="unique_lower_name"),  # type: ignore  # noqa
        ]

    def __str__(self) -> str:
        return str(self.name)

    def natural_key(self) -> tuple:
        return self.name,


class Network(BaseAbstractModel):
    name: TextField = TextField(unique=True)
    fee: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=False,
    )
    api_endpoint: TextField = TextField()  # TODO: We can make it more dynamic
    order_expiration: IntegerField = IntegerField(
        default=1000,
        null=False,
        blank=False
    )
    queue_abbreviation: TextField = TextField(null=False)

    objects = NetworkManager()

    def __str__(self) -> str:
        return str(self.name)

    def natural_key(self) -> tuple:
        return self.name,


class Coin(BaseAbstractModel):
    name: TextField = TextField(unique=True)
    code: TextField = TextField(unique=True)
    price: BigIntegerField = BigIntegerField()
    fluctuate: FloatField = FloatField()
    decimals: SmallIntegerField = SmallIntegerField()
    networks: ManyToManyField = ManyToManyField(
        to=Network,
        related_name="coins",
    )

    objects = CoinManager()

    def __str__(self) -> str:
        return f"{self.name} ({self.code})"

    def natural_key(self) -> tuple:
        return self.code,


class Order(BaseAbstractModel):
    objects = OrderManager()

    class Method(IntegerChoices):
        ONLINE: int = 1
        MANUAL: int = 2
        REMISSION: int = 3

    class Status(IntegerChoices):
        PENDING: int = 1
        COMPLETED: int = 2
        CANCELED: int = 3

    shop: ForeignKey = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="orders",
        db_index=True,
    )
    network: ForeignKey = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
        related_name="orders",
        db_index=True,
    )
    coin: ForeignKey = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
        related_name="orders",
        db_index=True,
    )
    fiat_amount: BigIntegerField = BigIntegerField()
    expected_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    received_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=False,
        default=0,
    )
    method: SmallIntegerField = SmallIntegerField(
        choices=Method.choices,
    )
    verifier: ForeignKey = ForeignKey(
        to=User,
        on_delete=RESTRICT,
        related_name="verified_orders",
        null=True,
        db_index=True,
    )
    verified_at: DateTimeField = DateTimeField(null=True)
    rejected_at: DateTimeField = DateTimeField(null=True)
    address: TextField = TextField(unique=True, db_index=True)
    private_key: TextField = TextField()
    status: SmallIntegerField = SmallIntegerField(
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )
    reference: TextField = TextField(max_length=8, null=True)
    expired_at: DateTimeField = DateTimeField()

    class Meta:
        constraints = [
            CheckConstraint(
                check=Q(received_amount__gte=0),
                name="positive_amount",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.fiat_amount} {self.coin.name} ({self.network.name})"

    def natural_key(self) -> tuple:
        return self.address,

    # noinspection PyTypeChecker
    def save(self, *args, **kwargs):
        # if model is created
        if self._state.adding:
            chars = string.ascii_uppercase
            chars += string.digits

            self.reference = ''.join(
                sample(
                    chars,
                    # without this line it won't create with replacement
                    counts=[len(chars) for _ in range(len(chars))],
                    k=8
                )
            )
            self.expired_at = (
                timezone.now() +
                timedelta(seconds=self.network.order_expiration)
            )

        # set status field wrt
        # "verified_at" and "rejected_at" fields
        if self.rejected_at:
            self.status = self.Status.CANCELED
        elif self.verified_at:
            self.status = self.Status.COMPLETED

        super().save(*args, **kwargs)


class Transaction(BaseAbstractModel):
    class Type(IntegerChoices):
        DEPOSIT: int = 1
        WITHDRAW: int = 2
        BANK_LEND: int = 3
        BANK_PAYBACK: int = 4
        UNWANTED: int = 5
        ORPHAN: int = 6

    type: SmallIntegerField = SmallIntegerField(choices=Type.choices)
    sender: TextField = TextField()
    receiver: TextField = TextField()
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    transaction_hash: TextField = TextField(unique=True)
    block_date: DateTimeField = DateTimeField()
    coin: ForeignKey = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
        related_name="transactions",
    )
    fiat_amount: BigIntegerField = BigIntegerField(null=True)

    objects = TransactionManager()

    def __str__(self) -> str:
        return str(self.transaction_hash)

    def natural_key(self) -> tuple:
        return self.transaction_hash,

    def save(self, *args, **kwargs):
        order = Order.objects.filter(address=self.receiver).first()
        # calculate transaction fiat_amount
        self.fiat_amount = (
            (self.amount * order.coin.price) // (10 ** order.coin.decimals)
        )

        super().save(*args, **kwargs)


class Withdrawal(BaseAbstractModel):
    objects = WithdrawalManager()

    class Status(IntegerChoices):
        PENDING: int = 1
        COMPLETED: int = 2
        FAILED: int = 3

    shop: ForeignKey = ForeignKey(
        to=Shop,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    network: ForeignKey = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )
    coin: ForeignKey = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
        related_name="withdrawals",
        db_index=True,
    )

    fiat_amount: BigIntegerField = BigIntegerField()
    expected_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    address: TextField = TextField(unique=True, db_index=True)
    delivered_at: DateTimeField = DateTimeField(null=True)
    failed_at: DateTimeField = DateTimeField(null=True)
    failed_reason: TextField = TextField(null=True)
    status: TextField = TextField(
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )

    external_reference: TextField = TextField(null=True)
    transaction_hash: TextField = TextField(unique=True, null=True)
    note: TextField = TextField(null=True)
