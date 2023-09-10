from django_filters import (
    BooleanFilter,
    CharFilter,
    ChoiceFilter,
    DateTimeFilter,
    FilterSet,
)

from backend.srvs.gateway.gateway.api.models import TransactionRequest


class SelfInvoiceFilter(FilterSet):
    reference__icontains = CharFilter(
        field_name="reference",
        lookup_expr="icontains",
        label="Reference",
    )
    order_id__icontains = CharFilter(
        field_name="order_id",
        lookup_expr="icontains",
        label="Order id",
    )
    created_at__lt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="lt",
        label="Created at lower than",
    )
    created_at__gt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="gt",
        label="Created at greater than",
    )


class SelfPaymentFilter(FilterSet):
    reference__icontains = CharFilter(
        field_name="reference",
        lookup_expr="icontains",
        label="Reference",
    )
    address__icontains = CharFilter(
        field_name="address",
        lookup_expr="icontains",
        label="Payment address",
    )
    status = ChoiceFilter(
        field_name="status",
        choices=TransactionRequest.Status.choices,
        lookup_expr="exact",
        label="Status",
    )
    invoice__order_id__icontains = CharFilter(
        field_name="invoice__order_id",
        lookup_expr="icontains",
        label="Order id",
    )
    currency__coin__code = CharFilter(
        field_name="currency__coin__code",
        lookup_expr="exact",
        label="Payment coin",
    )
    fixed_rate = BooleanFilter(
        field_name="fixed_rate",
        lookup_expr="exact",
        label="Is payment fixed rate?",
    )
    transactions__transaction_hash__icontains = CharFilter(
        field_name="transactions__transaction_hash",
        lookup_expr="icontains",
        label="Transaction Hash",
    )
    fee_paid_by_user = BooleanFilter(
        field_name="fee_paid_by_user",
        lookup_expr="exact",
        label="Is payment fee paid by user?",
    )
    created_at__lt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="lt",
        label="Created at lower than",
    )
    created_at__gt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="gt",
        label="Created at greater than",
    )


class SelfWithdrawalFilter(FilterSet):
    reference__icontains = CharFilter(
        field_name="reference",
        lookup_expr="icontains",
        label="Reference",
    )
    address__icontains = CharFilter(
        field_name="address",
        lookup_expr="icontains",
        label="Payment address",
    )
    status = ChoiceFilter(
        field_name="status",
        choices=TransactionRequest.Status.choices,
        lookup_expr="exact",
        label="Status",
    )
    created_at__lt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="lt",
        label="Created at lower than",
    )
    created_at__gt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="gt",
        label="Created at greater than",
    )


class SelfConversionFilter(FilterSet):
    status = ChoiceFilter(
        field_name="status",
        choices=TransactionRequest.Status.choices,
        lookup_expr="exact",
        label="Status",
    )
    currency__coin__code = CharFilter(
        field_name="currency__coin__code",
        lookup_expr="exact",
        label="From coin",
    )
    destination_currency__coin__code = CharFilter(
        field_name="destination_currency__coin__code",
        lookup_expr="exact",
        label="To coin",
    )
    created_at__lt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="lt",
        label="Created at lower than",
    )
    created_at__gt = DateTimeFilter(
        field_name="created_at",
        lookup_expr="gt",
        label="Created at greater than",
    )
