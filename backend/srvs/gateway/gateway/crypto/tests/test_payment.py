import datetime
import json
import os
from unittest.mock import patch

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.gateway.account.models import User
from backend.srvs.gateway.gateway.crypto.models import Payment
from backend.srvs.gateway.gateway.crypto.serializers import (
    PaymentSerializer,
    PublicPaymentSerializer,
)

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_DATA_DIR = os.path.join(TESTS_DIR, 'test_data')


class PaymentViewSetTestCase(APITestCase):
    fixtures = [
        "account_users.json",
        "crypto_shops.json",
        "crypto_generated.json",
    ]

    def setUp(self):
        self.client = APIClient()
        self.default_payment = Payment.objects.get(id="6cbbc21e-2963-4ae9-a1ae-2024cf3e921e")

    def test_private_list_payments(self):
        url = reverse('_payments-list') + "?limit=100"
        response = self.client.get(url)
        payments = Payment.objects.all()
        serializer = PaymentSerializer(payments, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 22)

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
            mock_now.return_value = timezone.make_aware(timezone.datetime(2023, 5, 31), timezone=datetime.timezone.utc)
            response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        payments = Payment.objects.filter(expired_at__isnull=False)
        serializer = PaymentSerializer(payments, many=True)
        self.assertEqual(len(serializer.data), 8)

    def test_public_list_payment(self):
        url = reverse('payments-list') + "?limit=100"
        response = self.client.get(url)
        payments = Payment.objects.all()
        serializer = PublicPaymentSerializer(payments, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 22)

    def test_public_retrieve_payment(self):
        url = reverse('payments-detail', args=[self.default_payment.id])
        response = self.client.get(url)
        default_shop = Payment.objects.get(id=self.default_payment.id)
        serializer = PublicPaymentSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_self_list_payment(self):
        self.user = User.objects.get(username="max@zion.ae")

        with patch('backend.srvs.gateway.gateway.account.signals.get_client_ip') as mock_get_client_ip:
            mock_get_client_ip.return_value = "localhost"
            self.client.force_login(user=self.user)

        url = reverse('self_payments-list') + "?limit=100"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data_path = os.path.join(TEST_DATA_DIR, 'payment_self_list.json')
        with open(expected_data_path, 'r') as f:
            expected_data = json.load(f)

        response_data = [dict(item) for item in response.data["results"]]
        response_data = sorted(response_data, key=lambda x: x['id'])
        self.assertListEqual(response_data, expected_data)

    def test_self_retrieve_payment(self):
        self.user = User.objects.get(username="max@zion.ae")

        with patch('backend.srvs.gateway.gateway.account.signals.get_client_ip') as mock_get_client_ip:
            mock_get_client_ip.return_value = "localhost"
            self.client.force_login(user=self.user)

        url = reverse('self_payments-detail', args=[self.default_payment.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data = {
            "id": "6cbbc21e-2963-4ae9-a1ae-2024cf3e921e",
            "amount": "139.403942",
            "currency": "DASH",
            "created_at": "2023-05-30T09:46:16.738000Z",
            "modified_at": "2023-05-30T09:46:17.525000Z",
            "deposited_at": "2023-05-30T09:46:16.738000Z",
            "received_amount": "125.463548",
            "outcome_amount": "125.463448",
            "rate": "2.241515",
            "address": "21118a2a-d262-44bf-8023-0e84d51695e5",
            "fixed_rate": False,
            "fee_paid_by_user": False,
            "commission_paid_by_user": True,
            "deposit_hash": "cc50df81-67f0-4e2d-a4dc-ad870b230a28",
            "invoice_order_id": None,
            "invoice_description": None,
            "invoice_reference": "03e5b0b387",
            "invoice_currency": "BCH",
            "invoice_amount": "62.191848",
            "invoice_status": "UNDERPAID"
        }

        self.assertEqual(response.data, expected_data)
