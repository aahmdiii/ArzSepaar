from backend.libs.changelly import (
    SupportedFlow,
)
from django.db.models import (
    QuerySet,
)
from django.http import (
    HttpResponse,
)
from django_filters.rest_framework import (
    DjangoFilterBackend,
)
from rest_framework.decorators import (
    action,
)
from rest_framework.filters import (
    OrderingFilter,
)
from rest_framework.generics import (
    get_object_or_404,
)
from rest_framework.mixins import (
    CreateModelMixin,
    DestroyModelMixin,
    ListModelMixin,
    RetrieveModelMixin,
    UpdateModelMixin,
)
from rest_framework.permissions import (
    BasePermission,
    IsAuthenticated,
)
from rest_framework.request import (
    Request,
)
from rest_framework.response import (
    Response,
)
from rest_framework.status import (
    HTTP_200_OK,
    HTTP_201_CREATED,
    HTTP_204_NO_CONTENT,
)
from rest_framework.viewsets import (
    GenericViewSet,
    ReadOnlyModelViewSet,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.authentication import (
    ShopTokenAuthentication,
)
from backend.srvs.gateway.core.changelly import (
    changelly,
)
from backend.srvs.gateway.core.exceptions import (
    ChangellyNotAvailableError,
)
from backend.srvs.gateway.core.models import (
    AffiliateDepositsViewTable,
    AffiliateReferralViewTable,
    Conversion,
    DailyCurrencyDepositViewTable,
    DailyDepositViewTable,
    DonationLink,
    FiatPayment,
    Hook,
    Invoice,
    MassWithdrawal,
    Member,
    MonthlyDepositViewTable,
    Payment,
    PosLink,
    ReferralLink,
    Session,
    Shop,
    ShopCurrency,
    ShopIP,
    ShopToken,
    ShopWallet,
    Subscription,
    SubscriptionCustomer,
    User,
    Withdrawal,
)
from backend.srvs.gateway.core.permissions import (
    HasDoneGreetingsPermission,
    IsIPValidPermission,
    IsOwnerOrMemberPermission,
    WithOTPPermission,
)
from backend.srvs.gateway.core.serializers import (
    EmptySerializer,
    HookSerializer,
    SessionSerializer,
)
from backend.srvs.gateway.merchant.serializers import (
    AffiliateDepositSerializer,
    AffiliateReferralSerializer,
    AffiliateStatsSerializer,
    AffiliateWithdrawalSerializer,
    ConversionSerializer,
    DailyDepositCurrencySerializer,
    DonationLinkSerializer,
    FiatPaymentCountriesSerializer,
    FiatPaymentSerializer,
    InviteSubscriptionCustomerSerializer,
    InvoiceSerializer,
    MassWithdrawalSerializer,
    MemberSerializer,
    PaymentExportSerializer,
    PaymentSerializer,
    PeriodicallyDepositSerializer,
    PosLinkSerializer,
    ReferralLinkSerializer,
    ShopBalanceSerializer,
    ShopCurrencySerializer,
    ShopEstimatedBalanceSerializer,
    ShopIPSerializer,
    ShopSerializer,
    ShopTokenSerializer,
    ShopTotalInvoicesDigestSerializer,
    ShopWalletSerializer,
    SubscriptionSerializer,
    UserContactUs,
    UserSerializer,
    WithdrawalSerializer,
    WithdrawalSerializerWithOTP,
)


class UserViewSet(
    ListModelMixin,
    GenericViewSet,
):
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated]
    throttle_scope = "merchant"
    serializer_class = UserSerializer

    def get_queryset(self: Self) -> QuerySet:
        user = self.request.user
        return self.queryset.filter(id=user.id)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=UserContactUs,
        url_path="contact-us",
    )
    def contact_us(self: Self, request: Request) -> Response:
        user: User = self.get_queryset().first()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data
        user.contact_us(name=validated_data["name"], phone=validated_data["phone"])
        return Response(status=HTTP_204_NO_CONTENT)

    @action(
        methods=["patch"],
        detail=False,
        serializer_class=UserSerializer,
        url_path="update",
    )
    def update_profile(self: Self, request: Request) -> Response:
        user: User = self.get_queryset().first()
        serializer = self.get_serializer(instance=user, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(data=serializer.data, status=HTTP_200_OK)


class SessionViewSet(ReadOnlyModelViewSet):
    queryset = Session.objects.all()
    permission_classes = [IsAuthenticated, HasDoneGreetingsPermission]
    throttle_scope = "merchant"
    serializer_class = SessionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]

    def get_queryset(self: Self) -> QuerySet:
        user = self.request.user
        return self.queryset.filter(user=user.id).all()


class ShopViewSet(
    CreateModelMixin,
    RetrieveModelMixin,
    ListModelMixin,
    UpdateModelMixin,
    GenericViewSet,
):
    permission_classes = [
        IsAuthenticated,
        IsOwnerOrMemberPermission,
        HasDoneGreetingsPermission,
    ]
    queryset = Shop.objects.all()
    throttle_scope = "merchant"
    serializer_class = ShopSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    ordering_fields = ["created_at"]
    filterset_fields = {
        "created_at": ["gt", "lt"],
    }

    def get_queryset(self: Self) -> QuerySet:
        user: User = User.objects.get(id=self.request.user.id)
        return user.available_shops

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="default",
    )
    def default(self: Self, request: Request, pk=None) -> Response:
        user: User = User.objects.get(id=self.request.user.id)
        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        user.default_shop = shop
        user.save()

        serializer = ShopSerializer(
            shop,
            many=False,
            context={"request": self.request},
        )
        return Response(serializer.data)

    @action(
        methods=["get"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ],
        url_path="total-deposits-summary",
        serializer_class=ShopTotalInvoicesDigestSerializer,
    )
    def total_deposits_summary(
        self: Self,
        request: Request,
        pk=None,
    ) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        summary = shop.get_total_deposits_summary()
        result_serializer = ShopTotalInvoicesDigestSerializer(summary)
        return Response(result_serializer.data)

    @action(
        detail=True,
        serializer_class=ShopBalanceSerializer,
        permission_classes=[
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ],
        url_path="balance",
    )
    def balance(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), id=pk)
        serializer = ShopBalanceSerializer(shop.balances, many=True)
        return Response(serializer.data)

    @action(
        detail=True,
        serializer_class=ShopBalanceSerializer,
        permission_classes=[
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ],
        url_path="affiliate-balance",
    )
    def affiliate_balance(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), id=pk)
        serializer = ShopBalanceSerializer(shop.affiliate_balances, many=True)
        return Response(serializer.data)

    @action(
        detail=True,
        serializer_class=ShopBalanceSerializer,
        permission_classes=[
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ],
        url_path="estimated-balance",
    )
    def estimated_balance(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), id=pk)
        serializer = ShopEstimatedBalanceSerializer(shop.estimated_balance)
        return Response(serializer.data)

    @action(
        methods=["get"],
        detail=True,
        serializer_class=AffiliateStatsSerializer,
        permission_classes=[
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ],
        url_path="affiliate-stats",
    )
    def affiliate_stats(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request

        shop: Shop = get_object_or_404(self.get_queryset(), pk=pk)
        total, referral_count = shop.affiliate_total()
        withdrawals = shop.affiliate_withdrew()
        expected = shop.affiliate_expected()

        referral_link = shop.referral_links.first()

        result_serializer = AffiliateStatsSerializer(
            {
                "total": total,
                "balance": total - withdrawals,
                "expected": expected,
                "referral_count": referral_count,
                "referral_link": referral_link,
            },
        )
        return Response(result_serializer.data)

    class ShopTokenViewSet(
        CreateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        DestroyModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = ShopToken.objects.all()
        throttle_scope = "merchant"
        serializer_class = ShopTokenSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created": ["gt", "lt"],
            "user": ["exact"],
            "user__email": ["icontains"],
            "shop": ["exact"],
        }

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class MemberViewSet(
        CreateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        DestroyModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Member.objects.all()
        throttle_scope = "merchant"
        serializer_class = MemberSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
            "user": ["exact"],
            "user__email": ["icontains"],
            "wallet": ["exact"],
            "payments_tools": ["exact"],
            "transactions": ["exact"],
            "analytics": ["exact"],
            "affiliate_programs": ["exact"],
            "shop_settings": ["exact"],
        }

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class InvoicesViewSet(
        CreateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Invoice.objects.all()
        throttle_scope = "merchant"
        serializer_class = InvoiceSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "order_id": ["icontains"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_authenticators(self: Self):
            authentication_classes = list(self.authentication_classes)
            authentication_classes.append(ShopTokenAuthentication)
            return [auth() for auth in authentication_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class DonationLinkViewSet(
        CreateModelMixin,
        UpdateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = DonationLink.objects.all()
        throttle_scope = "merchant"
        serializer_class = DonationLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class PosLinkViewSet(
        CreateModelMixin,
        UpdateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = PosLink.objects.all()
        throttle_scope = "merchant"
        serializer_class = PosLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class SubscriptionViewSet(
        CreateModelMixin,
        UpdateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Subscription.objects.all()
        throttle_scope = "merchant"
        serializer_class = SubscriptionSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }

        def get_authenticators(self: Self):
            authentication_classes = list(self.authentication_classes)
            authentication_classes.append(ShopTokenAuthentication)
            return [auth() for auth in authentication_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

        @action(
            methods=["post"],
            url_path="invite-customer",
            detail=True,
            serializer_class=InviteSubscriptionCustomerSerializer,
        )
        def invite_customer(
            self: Self,
            request: Request,
            pk=None,
            *args,
            **kwargs,
        ) -> Response:
            serializer = InviteSubscriptionCustomerSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            validated_data = serializer.validated_data
            subscription: Subscription = get_object_or_404(
                self.get_queryset(),
                pk=pk,
            )

            subscription_customer = SubscriptionCustomer(
                email=validated_data["email"],
                subscription=subscription,
            )
            subscription_customer.save()

            result_serializer = InviteSubscriptionCustomerSerializer(
                instance=subscription_customer,
            )
            return Response(
                status=HTTP_201_CREATED,
                data=result_serializer.data,
            )

    class MassWithdrawalViewSet(
        CreateModelMixin,
        RetrieveModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = MassWithdrawal.objects.all()
        throttle_scope = "merchant"
        serializer_class = MassWithdrawalSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_permissions(self: Self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes.copy()
            if self.action == "create":
                permission_classes += [
                    WithOTPPermission,
                ]

            return [permission() for permission in permission_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class DailyCurrenciesDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = DailyCurrencyDepositViewTable.objects.all()
        throttle_scope = "merchant"
        serializer_class = DailyDepositCurrencySerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

        def list(self: Self, request: Request, **kwargs) -> Response:
            filtered_qs: QuerySet = self.filter_queryset(self.get_queryset())

            currencies_shares = DailyCurrencyDepositViewTable.currencies_shares(
                filtered_qs,
            )
            currencies_shares = self.paginate_queryset(currencies_shares)
            result_serializer = DailyDepositCurrencySerializer(
                currencies_shares,
                many=True,
            )
            return self.get_paginated_response(result_serializer.data)

    class DailyDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = DailyDepositViewTable.objects.all()
        throttle_scope = "merchant"
        serializer_class = PeriodicallyDepositSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class MonthlyDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = MonthlyDepositViewTable.objects.all()
        throttle_scope = "merchant"
        serializer_class = PeriodicallyDepositSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class AffiliateDepositViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = AffiliateDepositsViewTable.objects.all()
        throttle_scope = "merchant"
        serializer_class = AffiliateDepositSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "reference": ["icontains"],
            "email": ["icontains"],
            "level": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class AffiliateReferralViewSet(ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = AffiliateReferralViewTable.objects.all()
        throttle_scope = "merchant"
        serializer_class = AffiliateReferralSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "email": ["icontains"],
            "level": ["exact"],
        }
        ordering_fields = ["total_amount", "transaction_count"]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class PaymentsViewSet(
        CreateModelMixin,
        ListModelMixin,
        RetrieveModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Payment.objects.all()
        throttle_scope = "merchant"
        serializer_class = PaymentSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "preliminary_transaction__reference": ["exact"],
            "preliminary_transaction__id": ["exact"],
            "reference": ["icontains"],
            "wallet__address": ["icontains"],
            "order_id": ["icontains"],
            "transactions__transaction_hash": ["icontains"],
            "status": ["exact", "in"],
            "currency__name": ["exact"],
            "fixed_rate": ["exact"],
            "fee_paid_by_user": ["exact"],
            "created_at": ["gt", "lt"],
            "modified_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at", "modified_at"]

        def get_authenticators(self: Self):
            authentication_classes = list(self.authentication_classes)
            authentication_classes.append(ShopTokenAuthentication)
            return [auth() for auth in authentication_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return (
                Payment.objects.annotate_standard_received_amount()
                .annotate_standard_outcome_amount()
                .annotate_standard_fee_and_commission()
                .annotate_invoice_standard_amount()
                .annotate_address_and_explorer_link()
                .annotate_deposit_detail()
                .annotate_preliminary_reference()
                .annotate_currency()
                .filter(preliminary_transaction__shop=shop)
            )

        @action(
            methods=["post"],
            detail=True,
            serializer_class=EmptySerializer,
            url_path="resolve",
        )
        def resolve(self: Self, request: Request, pk=None, *args, **kwargs) -> Response:
            payment: Payment = get_object_or_404(self.get_queryset(), pk=pk)
            payment.resolve()
            return Response(status=HTTP_204_NO_CONTENT)

        def create(self, request, *args, **kwargs):
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            payment: Payment = self.get_queryset().get(id=serializer.data["id"])

            response_serializer = self.get_serializer(payment)
            headers = self.get_success_headers(serializer.data)
            return Response(response_serializer.data, status=HTTP_201_CREATED, headers=headers)

    class FiatPaymentViewSet(
        CreateModelMixin,
        ListModelMixin,
        RetrieveModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = FiatPayment.objects.all()
        throttle_scope = "merchant"
        serializer_class = FiatPaymentSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "preliminary_transaction__reference": ["exact"],
            "preliminary_transaction__id": ["exact"],
            "reference": ["icontains"],
            "order_id": ["icontains"],
            "status": ["exact", "in"],
            "currency__name": ["exact"],
            "destination_currency__name": ["exact"],
            "fixed_rate": ["exact"],
            "fee_paid_by_user": ["exact"],
            "created_at": ["gt", "lt"],
            "modified_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at", "modified_at"]

        def get_authenticators(self: Self):
            authentication_classes = list(self.authentication_classes)
            authentication_classes.append(ShopTokenAuthentication)
            return [auth() for auth in authentication_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return (
                FiatPayment.objects.filter(preliminary_transaction__shop=shop)
                .annotate_destination_currency()
                .annotate_standard_fee_and_commission()
                .annotate_preliminary_reference()
                .annotate_standard_received_amount()
                .annotate_standard_outcome_amount()
            )

        @action(
            methods=["get"],
            detail=False,
            url_path="countries",
            serializer_class=FiatPaymentCountriesSerializer,
        )
        def countries(self: Self, request: Request, **kwargs) -> HttpResponse:
            _ = request
            del request

            try:
                countries = changelly.countries(SupportedFlow.BUY)
            except Exception:
                raise ChangellyNotAvailableError

            resp = {
                "count": len(countries),
                "next": None,
                "previous": None,
                "results": countries,
            }

            return Response(
                data=resp,
                status=200,
            )

    class PaymentExportViewSet(
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Payment.objects.all()
        throttle_scope = "merchant"
        serializer_class = PaymentExportSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "preliminary_transaction__reference": ["exact"],
            "preliminary_transaction__id": ["exact"],
            "reference": ["icontains"],
            "wallet__address": ["icontains"],
            "order_id": ["icontains"],
            "transactions__transaction_hash": ["icontains"],
            "status": ["exact", "in"],
            "currency__name": ["exact"],
            "fixed_rate": ["exact"],
            "fee_paid_by_user": ["exact"],
            "created_at": ["gt", "lt"],
            "modified_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at", "modified_at"]

        def get_authenticators(self: Self):
            authentication_classes = list(self.authentication_classes)
            authentication_classes.append(ShopTokenAuthentication)
            return [auth() for auth in authentication_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return (
                Payment.objects.annotate_standard_amount()
                .annotate_standard_received_amount()
                .annotate_standard_outcome_amount()
                .annotate_standard_fee_and_commission()
                .annotate_invoice_standard_amount()
                .annotate_address_and_explorer_link()
                .annotate_deposit_detail()
                .annotate_preliminary_reference()
                .annotate_currency()
                .filter(preliminary_transaction__shop=shop)
            )

    class ConversionsViewSet(CreateModelMixin, ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Conversion.objects.all()
        throttle_scope = "merchant"
        serializer_class = ConversionSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "status": ["exact"],
            "currency__name": ["exact"],
            "destination_currency__name": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(preliminary_transaction__shop=shop)

    class WithdrawalsViewSet(CreateModelMixin, ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Withdrawal.objects.all()
        throttle_scope = "merchant"
        serializer_class = WithdrawalSerializerWithOTP
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "currency__name": ["exact"],
            "reference": ["icontains"],
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_permissions(self: Self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes.copy()
            if self.action == "create":
                permission_classes += [
                    WithOTPPermission,
                ]

            return [permission() for permission in permission_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(
                preliminary_transaction__shop=shop,
                type=Withdrawal.Type.WITHDRAW,
            )

    class WithdrawalApiViewSet(CreateModelMixin, ListModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Withdrawal.objects.all()
        throttle_scope = "merchant"
        serializer_class = WithdrawalSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "currency__name": ["exact"],
            "reference": ["icontains"],
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_authenticators(self: Self):
            authentication_classes = list(self.authentication_classes)
            authentication_classes.append(ShopTokenAuthentication)
            return [auth() for auth in authentication_classes]

        def get_permissions(self: Self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes.copy()
            if self.action == "create":
                permission_classes += [
                    IsIPValidPermission,
                ]

            return [permission() for permission in permission_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(
                preliminary_transaction__shop=shop,
                type=Withdrawal.Type.WITHDRAW,
            )

    class AffiliateWithdrawalsViewSet(
        CreateModelMixin,
        ListModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Withdrawal.objects.all()
        throttle_scope = "merchant"
        serializer_class = AffiliateWithdrawalSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "currency__name": ["exact"],
            "reference": ["icontains"],
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_permissions(self: Self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes.copy()
            if self.action == "create":
                permission_classes += [
                    WithOTPPermission,
                ]

            return [permission() for permission in permission_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(
                preliminary_transaction__shop=shop,
                type=Withdrawal.Type.AFFILIATE_WITHDRAW,
            )

    class ReferralLinkViewSet(
        CreateModelMixin,
        ListModelMixin,
        RetrieveModelMixin,
        DestroyModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = ReferralLink.objects.all()
        throttle_scope = "merchant"
        serializer_class = ReferralLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

        def destroy(self: Self, request: Request, *args, **kwargs) -> Response:
            referral_link: ReferralLink = self.get_object()
            referral_link.soft_delete()
            return Response(status=HTTP_204_NO_CONTENT)

    class ShopCurrencyViewSet(ListModelMixin, UpdateModelMixin, GenericViewSet):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = ShopCurrency.objects.filter_enabled()
        throttle_scope = "merchant"
        serializer_class = ShopCurrencySerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "currency__fiat": ["exact"],
            "currency__convertable": ["exact"],
        }
        ordering_fields = ["created_at"]

        def get_authenticators(self: Self):
            authentication_classes = list(self.authentication_classes)
            authentication_classes.append(ShopTokenAuthentication)
            return [auth() for auth in authentication_classes]

        def get_queryset(self: Self) -> QuerySet:
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

        def get_object(self: Self) -> ShopCurrency:
            shop_id = self.kwargs["shop_pk"]
            currency_id = self.kwargs["pk"]
            shop_currency = get_object_or_404(
                self.get_queryset(),
                shop_id=shop_id,
                currency_id=currency_id,
            )
            return shop_currency

    class ShopWalletViewSet(
        CreateModelMixin,
        ListModelMixin,
        RetrieveModelMixin,
        DestroyModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = ShopWallet.objects.all()
        throttle_scope = "merchant"
        serializer_class = ShopWalletSerializer
        filter_backends = [DjangoFilterBackend]
        filterset_fields = {
            "address": ["icontains"],
            "currency__name": ["exact"],
            "created_at": ["gt", "lt"],
        }
        ordering_fields = ["created_at"]

        def get_permissions(self: Self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes.copy()
            if (self.action == "create") or (self.action == "update"):
                permission_classes.append(WithOTPPermission)

            return [permission() for permission in permission_classes]

        def get_queryset(self: Self):
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class ShopIPViewSet(
        CreateModelMixin,
        ListModelMixin,
        RetrieveModelMixin,
        DestroyModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = ShopIP.objects.all()
        throttle_scope = "merchant"
        serializer_class = ShopIPSerializer
        filter_backends = [DjangoFilterBackend]
        filterset_fields = {
            "address": ["icontains"],
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }

        def get_permissions(self: Self) -> list[BasePermission]:
            permission_classes: list = self.permission_classes.copy()
            if (self.action == "create") or (self.action == "update"):
                permission_classes.append(WithOTPPermission)

            return [permission() for permission in permission_classes]

        def get_queryset(self: Self):
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)

    class HookViewSet(
        ListModelMixin,
        RetrieveModelMixin,
        GenericViewSet,
    ):
        permission_classes = [
            IsAuthenticated,
            IsOwnerOrMemberPermission,
            HasDoneGreetingsPermission,
        ]
        queryset = Hook.objects.all()
        throttle_scope = "merchant"
        serializer_class = HookSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        ordering_fields = ["created_at"]
        filterset_fields = {
            "status": ["exact"],
            "created_at": ["gt", "lt"],
        }

        def get_queryset(self: Self):
            user: User = User.objects.get(id=self.request.user.id)
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(user.available_shops, id=shop_id)
            return self.queryset.filter(shop=shop)
