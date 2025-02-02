from django.core.management import (
    call_command,
)
from django.db.models import (
    QuerySet,
)
from django.http import (
    HttpResponse,
    JsonResponse,
)
from rest_framework.decorators import (
    action,
)
from rest_framework.mixins import (
    CreateModelMixin,
    RetrieveModelMixin,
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
    HTTP_403_FORBIDDEN,
)
from rest_framework.viewsets import (
    GenericViewSet,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.authentication import (
    TestEnvironmentAuthentication,
)
from backend.srvs.gateway.core.changelly import (
    changelly,
)
from backend.srvs.gateway.core.exceptions import (
    ChangellyNotAvailableError,
    SubscriptionInactiveError,
)
from backend.srvs.gateway.core.models import (
    DonationLink,
    FiatPayment,
    Invoice,
    Payment,
    PosLink,
    SubscriptionCustomer,
)
from backend.srvs.gateway.public.serializers import (
    DonationGeneratePayment,
    DonationLinkSerializer,
    FiatPaymentPaySerializer,
    FiatPaymentSerializer,
    InvoiceGeneratePaymentSerializer,
    InvoiceSerializer,
    PaymentSerializer,
    PosGeneratePayment,
    PosLinkSerializer,
    SubscriptionCustomerGeneratePayment,
    SubscriptionCustomerSerializer,
)
from backend.srvs.gateway.settings import (
    DEBUG,
)


class InvoiceViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer

    class PaymentViewSet(CreateModelMixin, GenericViewSet):
        throttle_scope = "public"
        queryset = Payment.objects.all()
        serializer_class = InvoiceGeneratePaymentSerializer


class PaymentViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer


class FiatPaymentViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = FiatPayment.objects.all()
    serializer_class = FiatPaymentSerializer

    def get_queryset(self: Self) -> QuerySet:
        return (
            FiatPayment.objects.annotate_currency()
            .annotate_destination_currency()
            .annotate_standard_amount()
            .annotate_standard_fee_and_commission()
            .annotate_preliminary_reference()
        )

    @action(
        methods=["get"],
        detail=False,
        url_path="changelly/providers",
    )
    def changelly_providers(self: Self, request: Request) -> HttpResponse:
        _ = request
        del request

        try:
            providers = changelly.providers()
        except Exception:
            raise ChangellyNotAvailableError

        resp = {
            "count": len(providers),
            "next": None,
            "previous": None,
            "results": providers,
        }

        return Response(
            data=resp,
            status=200,
        )

    @action(
        methods=["post"],
        detail=True,
        url_path="pay",
        serializer_class=FiatPaymentPaySerializer,
    )
    def pay(self: Self, request: Request, *args, **kwargs) -> HttpResponse:
        _ = request
        del request

        instance: FiatPayment = self.get_object()

        serializer = FiatPaymentPaySerializer(data=self.request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        provider = validated_data["provider"]
        payment_method = validated_data["payment_method"]

        instance.create_external_order(provider=provider, payment_method=payment_method)

        instance = self.get_object()
        serializer = FiatPaymentPaySerializer(instance)

        return Response(serializer.data, status=200)


class DataViewSet(GenericViewSet):
    permission_classes = [IsAuthenticated]
    authentication_classes = [TestEnvironmentAuthentication]

    @action(methods=["post"], detail=False, url_path="flush")
    def flush(self: Self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("flush", interactive=False)
        return JsonResponse(
            data={"message": "All database's tables have been flushed."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="load-currencies")
    def load_currencies(self: Self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("loaddata", "currencies")
        return JsonResponse(
            data={"message": "Currencies data have been loaded."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="load-users")
    def load_users(self: Self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("loaddata", "users")
        return JsonResponse(
            data={"message": "User data have been loaded."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="load-transactions")
    def load_transactions(self: Self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("loaddata", "transactions")
        return JsonResponse(
            data={"message": "Transactions data have been loaded."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="create-views")
    def create_views(self: Self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("createviewtable")
        return JsonResponse(
            data={"message": "Views have been created."},
            status=200,
        )

    @action(methods=["post"], detail=False, url_path="reset")
    def reset(self: Self, request: Request) -> HttpResponse:
        _ = request
        del request

        if not DEBUG:
            return Response(data="Forbidden.", status=HTTP_403_FORBIDDEN)

        call_command("flush", interactive=False)
        call_command("loaddata", "currencies")
        call_command("loaddata", "users")
        call_command("loaddata", "transactions")
        call_command("createviewtable")

        return JsonResponse(
            data={"message": "Database have been reset."},
            status=200,
        )


class DonationLinkViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = DonationLink.objects.all()
    serializer_class = DonationLinkSerializer
    lookup_field = "slug"

    def retrieve(self: Self, request, *args, **kwargs) -> Response:
        donation_link: DonationLink = self.get_object()
        donation_link.visited_count += 1
        donation_link.save()
        return super().retrieve(request, args, kwargs)

    class PaymentViewSet(CreateModelMixin, GenericViewSet):
        throttle_scope = "public"
        queryset = Payment.objects.all()
        serializer_class = DonationGeneratePayment


class PosLinkViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = PosLink.objects.all()
    serializer_class = PosLinkSerializer
    lookup_field = "slug"

    class PaymentViewSet(CreateModelMixin, GenericViewSet):
        throttle_scope = "public"
        queryset = Payment.objects.all()
        serializer_class = PosGeneratePayment


class SubscriptionCustomerViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = SubscriptionCustomer.objects.all()
    serializer_class = SubscriptionCustomerSerializer

    def get_object(self):
        subscription_customer = super().get_object()
        if not subscription_customer.subscription.active:
            raise SubscriptionInactiveError
        return subscription_customer

    class PaymentViewSet(CreateModelMixin, GenericViewSet):
        throttle_scope = "public"
        queryset = Payment.objects.all()
        serializer_class = SubscriptionCustomerGeneratePayment
