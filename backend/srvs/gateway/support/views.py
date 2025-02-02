import decimal

from django.contrib.auth.models import (
    Group,
)
from django.db.models import (
    OuterRef,
    Q,
    QuerySet,
    Subquery,
    Value,
)
from django.db.models.signals import (
    post_save,
)
from django.shortcuts import (
    get_object_or_404,
)
from django.utils import (
    timezone,
)
from django_filters.rest_framework import (
    DjangoFilterBackend,
)
from rest_framework import (
    status,
)
from rest_framework.decorators import (
    action,
)
from rest_framework.filters import (
    OrderingFilter,
)
from rest_framework.mixins import (
    ListModelMixin,
    UpdateModelMixin,
)
from rest_framework.permissions import (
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
    HTTP_204_NO_CONTENT,
)
from rest_framework.viewsets import (
    GenericViewSet,
    ModelViewSet,
    ReadOnlyModelViewSet,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.exceptions import (
    ConversionInvalidType,
    NoManualCollectTransactionFoundError,
    WithdrawalInvalidType,
)
from backend.srvs.gateway.core.models import (
    Conversion,
    Currency,
    DailyTotalDepositStatsViewTable,
    DailyTotalNetworkStatsViewTable,
    DonationLink,
    FiatPayment,
    Hook,
    Invoice,
    Member,
    MonthlyTotalBalanceViewTable,
    Network,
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
    Transaction,
    User,
    Wallet,
    Withdrawal,
)
from backend.srvs.gateway.core.permissions import (
    CustomDjangoModelPermission,
    IsSupportIPValidPermission,
)
from backend.srvs.gateway.core.serializers import (
    EmptySerializer,
    SessionSerializer,
    TransactionSerializer,
)
from backend.srvs.gateway.support.serializers import (
    AffiliateStatsSerializer,
    AffiliateUserSerializer,
    BuyNetworkSerializer,
    ConversionSerializer,
    CurrencySerializer,
    DonationLinkSerializer,
    FiatPaymentSerializer,
    GroupSerializer,
    HookSerializer,
    InvoiceSerializer,
    ManualCollectPayment,
    ManualWithdrawalSerializer,
    MemberSerializer,
    NetworkSerializer,
    PaymentChangeCurrencySerializer,
    PaymentSerializer,
    PosLinkSerializer,
    ProfileSerializer,
    ReferralLinkSerializer,
    ShopCurrencySerializer,
    ShopIPSerializer,
    ShopSerializer,
    ShopTokenSerializer,
    ShopWalletSerializer,
    SubscriptionSerializer,
    TotalBalanceStatsSerializer,
    TotalCurrencyDepositStatsSerializer,
    TotalDepositStatsSerializer,
    TotalNetworkStatsSerializer,
    TotalPreliminaryDepositStatsSerializer,
    TransactionSerializer,
    UserSerializer,
    WalletSerializer,
    WithdrawalSerializer,
)


class ProfileViewSet(
    ListModelMixin,
    GenericViewSet,
):
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated]
    throttle_scope = "support"
    serializer_class = ProfileSerializer

    def get_queryset(self: Self) -> QuerySet:
        user = self.request.user
        return self.queryset.filter(id=user.id)


class UserViewSet(UpdateModelMixin, ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = User.objects.all()
    serializer_class = UserSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "date_joined": ["gt", "lt"],
        "email": ["icontains"],
        "first_name": ["icontains"],
        "last_name": ["icontains"],
        "status": ["exact"],
        "shops": ["exact"],
        "referral_link__shop__owner__email": ["icontains"],
    }
    ordering_fields = ["date_joined"]

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="update-kyc",
    )
    def update_kyc(self: Self, request: Request, pk=None) -> Response:
        user: User = self.get_object()
        user.update_kyc()
        return Response(status=HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="approve-kyc",
    )
    def approve_kyc(self: Self, request: Request, pk=None) -> Response:
        user: User = self.get_object()

        user.approve_kyc()

        return Response(status=HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="disapprove-kyc",
    )
    def disapprove_kyc(self: Self, request: Request, pk=None) -> Response:
        user: User = self.get_object()

        user.disapprove_kyc()

        return Response(status=HTTP_204_NO_CONTENT)

    @action(
        methods=["patch"],
        detail=True,
        serializer_class=GroupSerializer,
        url_path="change-group",
    )
    def change_group(self: Self, request: Request, pk=None) -> Response:
        user: User = self.get_object()
        serializer = GroupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        group: Group = get_object_or_404(Group, name=validated_data["name"])
        user.groups.set([group])

        return Response(status=HTTP_200_OK)


class SessionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Session.objects.all()
    serializer_class = SessionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "user": ["exact"],
        "user__email": ["icontains"],
        "ip_address": ["icontains"],
    }
    ordering_fields = ["created_at"]


class ShopViewSet(UpdateModelMixin, ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Shop.objects.all()
    serializer_class = ShopSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "name": ["icontains"],
        "owner": ["exact"],
        "owner__email": ["icontains"],
        "active": ["exact"],
        "mock": ["exact"],
        "auto_convert": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["get"],
        detail=True,
        serializer_class=AffiliateStatsSerializer,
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

    class MemberViewSet(ReadOnlyModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        queryset = Member.objects.all()
        throttle_scope = "support"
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
            "shop__mock": ["exact"],
        }

        def get_queryset(self: Self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return self.queryset.filter(shop=shop)

    class ShopTokenViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ShopToken.objects.all()
        serializer_class = ShopTokenSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "user": ["exact"],
            "user__email": ["icontains"],
            "shop__mock": ["exact"],
            "created": ["gt", "lt"],
        }
        ordering_fields = ["created"]

        def get_queryset(self: Self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return self.queryset.filter(shop=shop)

    class ShopCurrencyViewSet(UpdateModelMixin, ReadOnlyModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ShopCurrency.objects.filter_enabled()
        serializer_class = ShopCurrencySerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "currency__name": ["icontains"],
            "currency__popular": ["exact"],
            "currency__stable": ["exact"],
            "currency__fiat": ["exact"],
            "active": ["exact"],
            "auto_convert": ["exact"],
            "fee_paid_by_user": ["exact"],
            "commission_paid_by_user": ["exact"],
            "shop__mock": ["exact"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)

            balances = shop.balances.filter(currency=OuterRef("currency"))

            existed_currencies = (
                self.queryset.filter(
                    shop=shop,
                    currency=Subquery(balances.values("currency")),
                )
                .annotate(
                    balance=balances.values("balance"),
                )
                .select_related("currency__coin")
            )
            existed_currencies_ids = existed_currencies.values_list("id", flat=True)

            not_existed_currencies = (
                self.queryset.filter(
                    ~Q(id__in=existed_currencies_ids),
                    shop=shop,
                )
                .annotate(
                    balance=Value(decimal.Decimal(0)),
                )
                .select_related("currency__coin")
            )

            return existed_currencies.union(not_existed_currencies)

    class ReferralLinkViewSet(ModelViewSet):
        permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
        throttle_scope = "support"
        queryset = ReferralLink.objects.all()
        serializer_class = ReferralLinkSerializer
        filter_backends = [OrderingFilter, DjangoFilterBackend]
        filterset_fields = {
            "created_at": ["gt", "lt"],
            "name": ["icontains"],
            "page": ["exact"],
            "visited_count": ["gt", "lt"],
            "shop__mock": ["exact"],
        }
        ordering_fields = ["created_at"]

        def get_queryset(self: Self) -> QuerySet:
            shop_id = self.kwargs["shop_pk"]
            shop: Shop = get_object_or_404(Shop, pk=shop_id)
            return self.queryset.filter(shop=shop)

        @action(
            methods=["get"],
            detail=True,
            serializer_class=AffiliateUserSerializer,
            url_path="affiliate-users",
        )
        def affiliate_users(self: Self, request: Request, pk=None) -> Response:
            _ = request
            del request

            referral_link: ReferralLink = get_object_or_404(ReferralLink, pk=pk)
            affiliate_users: QuerySet[User] = referral_link.registered_users
            serializer = AffiliateUserSerializer(affiliate_users, many=True)
            return Response(serializer.data)


class ShopIPViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = ShopIP.objects.all()
    serializer_class = ShopIPSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop": ["exact"],
        "shop__mock": ["exact"],
        "status": ["exact"],
        "address": ["icontains"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="approve",
    )
    def approve(self: Self, request: Request, pk=None) -> Response:
        shop_ip: ShopIP = self.get_object()
        shop_ip.approve()

        shop_ip.moderator = get_object_or_404(User, pk=request.user.id)
        shop_ip.moderated_at = timezone.now()
        shop_ip.save()

        serializer = self.serializer_class(instance=shop_ip)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="disapprove",
    )
    def disapprove(self: Self, request: Request, pk=None) -> Response:
        shop_ip: ShopIP = self.get_object()
        shop_ip.disapprove()

        shop_ip.moderator = get_object_or_404(User, pk=request.user.id)
        shop_ip.moderated_at = timezone.now()
        shop_ip.save()

        serializer = self.serializer_class(instance=shop_ip)
        return Response(serializer.data)


class ShopWalletViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = ShopWallet.objects.all()
    serializer_class = ShopWalletSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop": ["exact"],
        "shop__mock": ["exact"],
        "currency__name": ["exact"],
        "address": ["icontains"],
    }
    ordering_fields = ["created_at"]


class InvoiceViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "shop": ["exact"],
        "shop__mock": ["exact"],
        "reference": ["icontains"],
        "order_id": ["icontains"],
    }
    ordering_fields = ["created_at"]


class DonationLinkViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = DonationLink.objects.all()
    serializer_class = DonationLinkSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "shop": ["exact"],
        "shop__mock": ["exact"],
        "reference": ["icontains"],
        "slug": ["exact"],
    }
    ordering_fields = ["created_at"]


class PosLinkViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = PosLink.objects.all()
    serializer_class = PosLinkSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "shop": ["exact"],
        "shop__mock": ["exact"],
        "reference": ["icontains"],
        "slug": ["exact"],
    }
    ordering_fields = ["created_at"]


class SubscriptionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Subscription.objects.all()
    serializer_class = SubscriptionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
        "shop": ["exact"],
        "shop__mock": ["exact"],
        "currency__name": ["exact"],
        "reference": ["icontains"],
        "order_id": ["exact"],
    }
    ordering_fields = ["created_at"]


class PaymentViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Payment.objects.annotate_transactions_list()
    serializer_class = PaymentSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "preliminary_transaction": ["exact"],
        "preliminary_transaction__reference": ["exact"],
        "preliminary_transaction__shop__owner__email": ["icontains"],
        "preliminary_transaction__shop__name": ["icontains"],
        "preliminary_transaction__shop": ["exact"],
        "preliminary_transaction__shop__mock": ["exact"],
        "reference": ["icontains"],
        "order_id": ["icontains"],
        "transactions__transaction_hash": ["icontains"],
        "status": ["exact", "in"],
        "currency__name": ["exact"],
        "fixed_rate": ["exact"],
        "fee_paid_by_user": ["exact"],
        "type": ["exact"],
        "created_at": ["gt", "lt"],
        "wallet__address": ["exact"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
        ],
        url_path="troubleshoot",
    )
    def troubleshoot(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request

        payment: Payment = self.get_object()

        payment.troubleshoot()

        serializer = self.get_serializer(payment)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=PaymentChangeCurrencySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
        ],
        url_path="change-currency",
    )
    def change_currency(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request
        payment: Payment = self.get_object()

        serializer = PaymentChangeCurrencySerializer(data=self.request.data)
        serializer.is_valid(raise_exception=True)

        currency_name = serializer.validated_data["currency"]
        payment.change_currency(currency_name=currency_name)

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
        ],
        url_path="trigger-hook",
    )
    def trigger_hook(self: Self, request: Request, pk=None) -> Response:
        _ = request
        del request
        payment: Payment = self.get_object()

        post_save.send(Payment, instance=payment, created=False)

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        methods=["post"],
        detail=True,
        url_path="manual-collect",
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
        ],
        serializer_class=ManualCollectPayment,
    )
    def manual_collect(self: Self, request: Request, pk) -> Response:
        payment: Payment = self.get_object()

        serializer = ManualCollectPayment(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        transaction = payment.manual_collect(
            validated_data["tx_hash"],
            validated_data["extra_fee"],
        )
        if not transaction:
            raise NoManualCollectTransactionFoundError

        response_serializer = TransactionSerializer(instance=transaction)
        return Response(data=response_serializer.data)


class FiatPaymentViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    serializer_class = FiatPaymentSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "preliminary_transaction": ["exact"],
        "preliminary_transaction__reference": ["exact"],
        "preliminary_transaction__shop__owner__email": ["icontains"],
        "preliminary_transaction__shop__name": ["icontains"],
        "preliminary_transaction__shop": ["exact"],
        "preliminary_transaction__shop__mock": ["exact"],
        "reference": ["icontains"],
        "order_id": ["icontains"],
        "status": ["exact", "in"],
        "currency__name": ["exact"],
        "destination_currency__name": ["exact"],
        "fixed_rate": ["exact"],
        "fee_paid_by_user": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    def get_queryset(self: Self) -> QuerySet:
        return (
            FiatPayment.objects.annotate_currency()
            .annotate_destination_currency()
            .annotate_standard_amount()
            .annotate_standard_fee_and_commission()
            .annotate_preliminary_reference()
        )


class WithdrawalViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Withdrawal.objects.all()
    serializer_class = WithdrawalSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "currency__name": ["exact"],
        "preliminary_transaction": ["exact"],
        "preliminary_transaction__shop__owner__email": ["icontains"],
        "preliminary_transaction__shop": ["exact"],
        "preliminary_transaction__shop__mock": ["exact"],
        "reference": ["icontains"],
        "address": ["icontains"],
        "status": ["exact"],
        "type": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["post"],
        detail=True,
        url_path="manual-withdraw",
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        serializer_class=ManualWithdrawalSerializer,
    )
    def manual_withdraw(self: Self, request: Request, pk) -> Response:
        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)

        serializer = ManualWithdrawalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        transaction = withdraw.manual_withdraw(validated_data["tx_hash"])
        if not transaction:
            return Response(status=status.HTTP_404_NOT_FOUND)

        withdraw.moderator = get_object_or_404(User, pk=request.user.id)
        withdraw.moderated_at = timezone.now()
        withdraw.save()

        result_serializer = ManualWithdrawalSerializer(instance=transaction)
        return Response(data=result_serializer.data, status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="approve",
    )
    def approve(self: Self, request: Request, pk=None) -> Response:
        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)

        if withdraw.type not in (
            Withdrawal.Type.WITHDRAW,
            Withdrawal.Type.AFFILIATE_WITHDRAW,
            Withdrawal.Type.MASS_WITHDRAWAL,
        ):
            raise WithdrawalInvalidType

        withdraw.approve()

        withdraw.moderator = get_object_or_404(User, pk=request.user.id)
        withdraw.moderated_at = timezone.now()
        withdraw.save()

        return Response(status=status.HTTP_202_ACCEPTED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="disapprove",
    )
    def disapprove(self, request: Request, pk=None) -> Response:
        withdrawal: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)
        if withdrawal.type not in (
            Withdrawal.Type.WITHDRAW,
            Withdrawal.Type.AFFILIATE_WITHDRAW,
            Withdrawal.Type.MASS_WITHDRAWAL,
        ):
            raise WithdrawalInvalidType

        withdrawal.disapprove()

        withdrawal.moderator = get_object_or_404(User, pk=request.user.id)
        withdrawal.moderated_at = timezone.now()
        withdrawal.save()

        return Response(status=status.HTTP_202_ACCEPTED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="refund",
    )
    def refund(self, request: Request, pk=None) -> Response:
        withdrawal: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)
        if withdrawal.type not in (
            Withdrawal.Type.WITHDRAW,
            Withdrawal.Type.AFFILIATE_WITHDRAW,
            Withdrawal.Type.MASS_WITHDRAWAL,
        ):
            raise WithdrawalInvalidType

        withdrawal.refund()

        withdrawal.moderator = get_object_or_404(User, pk=request.user.id)
        withdrawal.moderated_at = timezone.now()
        withdrawal.save()

        return Response(status=status.HTTP_200_OK)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="extract",
    )
    def extract(self: Self, request: Request, pk=None) -> Response:
        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)

        withdraw.extract_transaction(is_manual=False)

        withdraw.moderator = get_object_or_404(User, pk=request.user.id)
        withdraw.moderated_at = timezone.now()
        withdraw.save()

        serializer = self.get_serializer(withdraw)
        return Response(serializer.data, status=HTTP_200_OK)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        url_path="extract-internal-transaction",
    )
    def extract_internal_transaction(
        self: Self,
        request: Request,
        pk=None,
    ) -> Response:
        withdraw: Withdrawal = get_object_or_404(self.get_queryset(), pk=pk)

        withdraw.extract_internal_transaction()

        withdraw.moderator = get_object_or_404(User, pk=request.user.id)
        withdraw.moderated_at = timezone.now()
        withdraw.save()

        serializer = self.get_serializer(withdraw)
        return Response(serializer.data, status=HTTP_200_OK)


class ConversionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Conversion.objects.all()
    serializer_class = ConversionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "preliminary_transaction": ["exact"],
        "preliminary_transaction__shop__owner__email": ["icontains"],
        "preliminary_transaction__shop": ["exact"],
        "preliminary_transaction__shop__mock": ["exact"],
        "status": ["exact"],
        "type": ["exact"],
        "currency__name": ["exact"],
        "destination_currency__name": ["exact"],
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="approve",
    )
    def approve(self: Self, request: Request, pk=None) -> Response:
        conversion = self.get_object()
        if conversion.type != Conversion.Type.MANUAL_CONVERT:
            raise ConversionInvalidType

        conversion.approve()

        conversion.moderator = get_object_or_404(User, pk=request.user.id)
        conversion.moderated_at = timezone.now()
        conversion.save()

        return Response(status=status.HTTP_202_ACCEPTED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="disapprove",
    )
    def disapprove(self, request: Request, pk=None) -> Response:
        conversion = self.get_object()
        if conversion.type != Conversion.Type.MANUAL_CONVERT:
            raise ConversionInvalidType

        conversion.disapprove()
        conversion.moderator = get_object_or_404(User, pk=request.user.id)
        conversion.moderated_at = timezone.now()
        conversion.save()
        return Response(status=status.HTTP_202_ACCEPTED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="convert",
    )
    def convert(self: Self, request: Request, pk=None) -> Response:
        conversion: Conversion = self.get_object()
        conversion.convert()

        conversion.moderator = get_object_or_404(User, pk=request.user.id)
        conversion.moderated_at = timezone.now()
        conversion.save()

        return Response(status=status.HTTP_202_ACCEPTED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="binance-withdraw",
    )
    def binance_withdraw(self: Self, request: Request, pk=None) -> Response:
        conversion: Conversion = self.get_object()

        conversion.binance_withdraw()

        conversion.moderator = get_object_or_404(User, pk=request.user.id)
        conversion.moderated_at = timezone.now()
        conversion.save()

        return Response(status=status.HTTP_202_ACCEPTED)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=EmptySerializer,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_path="verify-binance-withdraw",
    )
    def verify_binance_withdraw(
        self: Self,
        request: Request,
        pk=None,
    ) -> Response:
        conversion: Conversion = self.get_object()

        conversion.verify_binance_withdraw()

        conversion.moderator = get_object_or_404(User, pk=request.user.id)
        conversion.moderated_at = timezone.now()
        conversion.save()

        return Response(status=status.HTTP_202_ACCEPTED)


class TransactionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "currency__name": ["exact"],
        "created_at": ["gt", "lt"],
        "block_date": ["gt", "lt"],
        "transaction_request__preliminary_transaction__shop__owner__email": [
            "icontains",
        ],
        "transaction_request__preliminary_transaction__shop": ["exact"],
        "transaction_request__preliminary_transaction__shop__mock": ["exact"],
        "transaction_hash": ["exact"],
        "type": ["exact"],
    }
    ordering_fields = ["created_at"]


class NetworkViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Network.objects.all()
    serializer_class = NetworkSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "name": ["icontains"],
        "native_coin__code": ["exact"],
    }
    ordering_fields = ["name"]

    @action(
        methods=["post"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
            IsSupportIPValidPermission,
        ],
        url_name="buy",
        serializer_class=BuyNetworkSerializer,
    )
    def buy(self: Self, request: Request, pk=None) -> Response:
        network: Network = get_object_or_404(Network, pk=pk)

        serializer = BuyNetworkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        network.buy(
            amount=validated_data["amount"],
            hot_wallet_address=validated_data["hot_wallet_address"],
            hot_wallet_pk=validated_data["hot_wallet_pk"],
            user_id=request.user.id,
        )
        return Response(
            data={
                "message": "This request has been enqueued in process queue.",
            },
            status=HTTP_200_OK,
        )


class CurrencyViewSet(UpdateModelMixin, ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Currency.objects.all()
    serializer_class = CurrencySerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "name": ["icontains"],
        "coin": ["exact"],
        "coin__code": ["icontains"],
        "network__name": ["exact", "icontains"],
        "fee": ["gt", "lt"],
        "disable": ["exact"],
        "popular": ["exact"],
        "stable": ["exact"],
    }
    ordering_fields = ["created_at"]

    @action(
        methods=["get"],
        detail=True,
        permission_classes=[
            IsAuthenticated,
            CustomDjangoModelPermission,
        ],
        url_path="hotwallet-balance",
    )
    def hotwallet_balance(self: Self, request: Request, pk=None) -> Response:
        currency: Currency = get_object_or_404(Currency, pk=pk)

        hotwallet_balance = currency.standard_hotwallet_balance
        hotwallet_nativecoin_balance = (
            currency.network.standard_hotwallet_nativecoin_balance
        )

        return Response(
            data={
                "hotwallet_balance": hotwallet_balance,
                "hotwallet_nativecoin_balance": hotwallet_nativecoin_balance,
            },
            status=HTTP_200_OK,
        )


class HookViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Hook.objects.all()
    serializer_class = HookSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "shop": ["exact"],
        "shop__mock": ["exact"],
        "status": ["exact"],
    }
    ordering_fields = ["created_at"]


class WalletViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = Wallet.objects.all()
    serializer_class = WalletSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "address": ["icontains"],
        "memo": ["icontains"],
        "network__name": ["icontains"],
        "read_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]


# class EventsViewSet(ReadOnlyModelViewSet):


class DailyTotalDepositStatsViewSet(ListModelMixin, GenericViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = DailyTotalDepositStatsViewTable.objects.all()
    serializer_class = TotalDepositStatsSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    def list(self: Self, request: Request, **kwargs) -> Response:
        filtered_qs: QuerySet = self.filter_queryset(self.get_queryset())

        currency_shares = DailyTotalDepositStatsViewTable.currencies_shares(
            filtered_qs,
        )
        currency_shares_serializer = TotalCurrencyDepositStatsSerializer(
            currency_shares,
            many=True,
        )

        preliminary_shares = DailyTotalDepositStatsViewTable.preliminaries_shares(
            filtered_qs,
        )

        preliminary_shares_serializer = TotalPreliminaryDepositStatsSerializer(
            preliminary_shares,
            many=True,
        )

        preliminaries = (
            "DIRECT",
            "POS",
            "MASSWITHDRAWAL",
            "DONATION",
            "INVOICE",
            "SUBSCRIPTION",
        )

        preliminary_shares_data = preliminary_shares_serializer.data
        existed_preliminaries_data = []
        for preliminary_data in preliminary_shares_data:
            existed_preliminaries_data.append(preliminary_data["preliminary"])

        for preliminary in preliminaries:
            if preliminary not in existed_preliminaries_data:
                preliminary_shares_data.append(
                    {
                        "preliminary": preliminary,
                        "percentage": "0",
                        "value": "0",
                    },
                )

        result = {
            "currency_shares": currency_shares_serializer.data,
            "preliminary_shares": preliminary_shares_data,
        }

        return Response(result)


class DailyTotalNetworkStatsViewSet(ListModelMixin, GenericViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = DailyTotalNetworkStatsViewTable.objects.all()
    serializer_class = TotalNetworkStatsSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]

    def list(self: Self, request: Request, **kwargs) -> Response:
        filtered_qs: QuerySet = self.filter_queryset(self.get_queryset())
        network_shares = DailyTotalNetworkStatsViewTable.network_shares(filtered_qs)
        network_shares = self.paginate_queryset(network_shares)

        result_serializer = TotalNetworkStatsSerializer(
            network_shares,
            many=True,
        )
        return self.get_paginated_response(result_serializer.data)


class MonthlyTotalBalanceStatsViewSet(ListModelMixin, GenericViewSet):
    permission_classes = [IsAuthenticated, CustomDjangoModelPermission]
    throttle_scope = "support"
    queryset = MonthlyTotalBalanceViewTable.objects.all()
    serializer_class = TotalBalanceStatsSerializer
    filter_backends = [OrderingFilter, DjangoFilterBackend]
    filterset_fields = {
        "created_at": ["gt", "lt"],
    }
    ordering_fields = ["created_at"]
