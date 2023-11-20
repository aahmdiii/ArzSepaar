from django.core.management import call_command
from django.http import HttpResponse, JsonResponse
from rest_framework.decorators import action
from rest_framework.mixins import (
    RetrieveModelMixin,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.status import (
    HTTP_403_FORBIDDEN,
)
from rest_framework.viewsets import (
    GenericViewSet,
)

from backend.srvs.gateway.core.authentication import (
    TestEnvironmentAuthentication,
)
from backend.srvs.gateway.core.models import (
    DonationLink,
    Invoice,
    Payment,
    PosLink,
    SubscriptionCustomer,
)
from backend.srvs.gateway.public.serializers import (
    DonationLinkSerializer,
    GenerateDonationPayment,
    GeneratePosPayment,
    GenerateSubscriptionCustomerPayment,
    InvoiceGeneratePaymentSerializer,
    InvoiceSerializer,
    PaymentSerializer,
    PosLinkSerializer,
    SubscriptionCustomerSerializer,
)
from backend.srvs.gateway.settings import DEBUG


class InvoiceViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=InvoiceGeneratePaymentSerializer,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        invoice = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"invoice": invoice})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PaymentViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer


class DataViewSet(GenericViewSet):
    permission_classes = [IsAuthenticated]
    authentication_classes = [TestEnvironmentAuthentication]

    @action(methods=["post"], detail=False, url_path="flush")
    def flush(self, request: Request) -> HttpResponse:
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
    def load_currencies(self, request: Request) -> HttpResponse:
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
    def load_users(self, request: Request) -> HttpResponse:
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
    def load_transactions(self, request: Request) -> HttpResponse:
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
    def create_views(self, request: Request) -> HttpResponse:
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
    def reset(self, request: Request) -> HttpResponse:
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

    def retrieve(self, request, *args, **kwargs):
        donation_link: DonationLink = self.get_object()
        donation_link.visited_count += 1
        donation_link.save()
        return super().retrieve(request, args, kwargs)

    @action(
        methods=["post"],
        detail=True,
        serializer_class=GenerateDonationPayment,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, slug=None) -> Response:
        donation = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"donation": donation})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PosLinkViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = PosLink.objects.all()
    serializer_class = PosLinkSerializer
    lookup_field = "slug"

    @action(
        methods=["post"],
        detail=True,
        serializer_class=GeneratePosPayment,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, slug=None) -> Response:
        pos_link = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"pos_link": pos_link})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class SubscriptionCustomerViewSet(RetrieveModelMixin, GenericViewSet):
    throttle_scope = "public"
    queryset = SubscriptionCustomer.objects.all()
    serializer_class = SubscriptionCustomerSerializer

    @action(
        methods=["post"],
        detail=True,
        serializer_class=GenerateSubscriptionCustomerPayment,
        url_path="generate-payment",
    )
    def generate_payment(self, request: Request, pk=None) -> Response:
        subscription_customer = self.get_object()
        serializer = self.serializer_class(data=request.data, context={"subscription_customer": subscription_customer})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
