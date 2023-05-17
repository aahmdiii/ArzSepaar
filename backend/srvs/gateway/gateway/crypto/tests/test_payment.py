import datetime
from unittest.mock import patch

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.gateway.crypto.models import Payment
from backend.srvs.gateway.gateway.crypto.serializers import (
    PaymentSerializer,
    PublicPaymentSerializer,
)


class PaymentViewSetTestCase(APITestCase):
    fixtures = [
        "account_users.json",
        "crypto_shops.json",
        "crypto_invoices_generated.json",
        "crypto_payments_generated.json",
    ]

    def setUp(self):
        self.client = APIClient()
        self.default_payment = Payment.objects.get(id="00eba4f9-3028-4b9b-99da-7f4b1254ba06")

    def test_private_list_payments(self):
        url = reverse('_payments-list') + "?limit=100"
        response = self.client.get(url)
        payments = Payment.objects.all()
        serializer = PaymentSerializer(payments, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 100)

    def test_private_retrieve_payment(self):
        url = reverse('_payments-detail', args=[self.default_payment.id])
        response = self.client.get(url)
        default_shop = Payment.objects.get(id=self.default_payment.id)
        serializer = PaymentSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_private_update_expired_date_payments(self):
        url = reverse('_payments-list') + "update-expired-date/"

        response: Response
        with patch('django.utils.timezone.now') as mock_now:
            mock_now.return_value = timezone.make_aware(timezone.datetime(2023, 5, 11), timezone=datetime.timezone.utc)
            response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        payments = Payment.objects.filter(expired_at__isnull=False)
        serializer = PaymentSerializer(payments, many=True)
        self.assertEqual(len(serializer.data), 72)

    def test_public_list_payment(self):
        url = reverse('payments-list') + "?limit=100"
        response = self.client.get(url)
        payments = Payment.objects.all()
        serializer = PublicPaymentSerializer(payments, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 100)

    def test_public_retrieve_payment(self):
        url = reverse('payments-detail', args=[self.default_payment.id])
        response = self.client.get(url)
        default_shop = Payment.objects.get(id=self.default_payment.id)
        serializer = PublicPaymentSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)
