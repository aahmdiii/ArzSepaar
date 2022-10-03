from django.forms import (
    FloatField,
    Form,
    UUIDField,
)


class OrderForm(Form):
    price: UUIDField = UUIDField()
    shop: UUIDField = UUIDField()
    network: UUIDField = UUIDField()
    transfer_amount: FloatField = FloatField()
