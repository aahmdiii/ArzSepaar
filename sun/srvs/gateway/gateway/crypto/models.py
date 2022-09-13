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
)
from django.db.models.functions import Lower

from sun.srvs.gateway.gateway.account.models import User
from sun.srvs.gateway.gateway.crypto.managers import (
    CoinManager,
    NetworkManager,
    OrderManager,
    PriceManager,
    ShopManager,
    TransactionManager,
)
from sun.srvs.gateway.gateway.crypto.settings import (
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

    objects = ShopManager()

    class Meta:
        constraints = [
            UniqueConstraint(Lower("name"), name="unique_lower_name"),  # type: ignore  # noqa
        ]

    def __str__(self) -> str:
        return str(self.name)

    def natural_key(self) -> tuple:
        return (self.name,)


class Coin(BaseAbstractModel):
    name: TextField = TextField(unique=True)
    code: TextField = TextField(unique=True)
    price: BigIntegerField = BigIntegerField()
    fluctuate: FloatField = FloatField()
    decimals: SmallIntegerField = SmallIntegerField()

    objects = CoinManager()

    def __str__(self) -> str:
        return f"{self.name} ({self.code})"

    def natural_key(self) -> tuple:
        return (self.name,)


# TODO: It would be better to have a many-to-many relation with coins
class Network(BaseAbstractModel):
    name: TextField = TextField(unique=True)
    api_endpoint: TextField = TextField()  # TODO: We can make it more dynamic
    coin: ForeignKey = ForeignKey(
        to=Coin,
        on_delete=RESTRICT,
        related_name="networks",
        db_index=True,
    )

    objects = NetworkManager()

    def __str__(self) -> str:
        return f"{self.coin.name} ({self.name})"

    def natural_key(self) -> tuple:
        return (self.name,)


class Price(BaseAbstractModel):
    amount: BigIntegerField = BigIntegerField(unique=True)

    objects = PriceManager()

    class Meta:
        constraints = [
            CheckConstraint(
                check=Q(amount__gte=0),
                name="positive_price",
            ),
        ]

    def __str__(self) -> str:
        return str(self.amount)

    def natural_key(self) -> tuple:
        return (self.amount,)


class Order(BaseAbstractModel):
    objects = OrderManager()

    class Method(IntegerChoices):
        ONLINE: int = 1
        MANUAL: int = 2
        REMISSION: int = 3

    price: ForeignKey = ForeignKey(
        to=Price,
        on_delete=RESTRICT,
        related_name="orders",
        db_index=True,
    )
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
    received_amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
        null=True,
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
    address: TextField = TextField(unique=True)
    private_key: TextField = TextField()

    class Meta:
        constraints = [
            CheckConstraint(
                check=Q(received_amount__gte=0),
                name="positive_amount",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.price} {self.network.coin.code} ({self.network.name})"  # noqa

    def natural_key(self) -> tuple:
        return (self.address,)


class Transaction(BaseAbstractModel):
    class Type(IntegerChoices):
        DEPOSIT: int = 1
        WITHDRAW: int = 2
        BANK_LEND: int = 3
        BANK_PAYBACK: int = 4

    type: SmallIntegerField = SmallIntegerField(choices=Type.choices)
    sender: TextField = TextField()
    receiver: TextField = TextField()
    amount: DecimalField = DecimalField(
        max_digits=CRYPTO_MAX_DIGITS,
        decimal_places=CRYPTO_DECIMAL_PLACES,
    )
    transaction_hash: TextField = TextField(unique=True)
    network: ForeignKey = ForeignKey(
        to=Network,
        on_delete=RESTRICT,
        related_name="transactions",
        db_index=True,
    )
    block_date: DateTimeField = DateTimeField()

    objects = TransactionManager()

    def __str__(self) -> str:
        return str(self.transaction_hash)

    def natural_key(self) -> tuple:
        return (self.transaction_hash,)
