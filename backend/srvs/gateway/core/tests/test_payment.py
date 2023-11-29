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
from typing_extensions import Self

from backend.srvs.gateway.core.models import TransactionRequest
from backend.srvs.gateway.core.models import User
from backend.srvs.gateway.core.serializers import (
    PaymentSerializer,
    PublicPaymentSerializer,
)

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_DATA_DIR = os.path.join(TESTS_DIR, 'test_data')


class PaymentViewSetTestCase(APITestCase):
    fixtures = [
        "api_users.json",
        "api_shops.json",
        "api_generated.json",
    ]

    def setUp(self: Self):
        self.client = APIClient()
        self.default_payment = TransactionRequest.objects.get(
            id="18af20a3-1424-49fe-806a-f8da88cf5393",
        )

    def test_private_list_payments(self: Self):
        url = reverse('_payments-list') + "?limit=100"
        response = self.client.get(url)
        payments = TransactionRequest.objects.all()
        serializer = PaymentSerializer(payments, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 19)

    def test_private_retrieve_payment(self: Self):
        url = reverse(
            '_payments-detail',
            args=[self.default_payment.id],
        )
        response = self.client.get(url)
        default_shop = TransactionRequest.objects.get(
            id=self.default_payment.id,
        )
        serializer = PaymentSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_private_update_expired_date_payments(self: Self):
        url = reverse('_payments-list') + "update-expired-date/"

        response: Response
        with patch('django.utils.timezone.now') as mock_now:
            mock_now.return_value = timezone.make_aware(
                timezone.datetime(2023, 5, 31),
                timezone=datetime.timezone.utc,
            )
            response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        payments = TransactionRequest.objects.filter(expired_at__isnull=False)
        serializer = PaymentSerializer(payments, many=True)
        self.assertEqual(len(serializer.data), 5)

    def test_public_list_payment(self: Self):
        url = reverse('payments-list') + "?limit=100"
        response = self.client.get(url)
        payments = TransactionRequest.objects.all()
        serializer = PublicPaymentSerializer(payments, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 19)

    def test_public_retrieve_payment(self: Self):
        url = reverse(
            'payments-detail',
            args=[self.default_payment.id],
        )
        response = self.client.get(url)
        default_shop = TransactionRequest.objects.get(
            id=self.default_payment.id,
        )
        serializer = PublicPaymentSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_self_list_payment(self: Self):
        self.user = User.objects.get(username="max@zion.ae")

        with (patch('backend.srvs.gateway.core.signals.get_client_ip') as
              mock_get_client_ip):
            mock_get_client_ip.return_value = "localhost"
            self.client.force_login(user=self.user)

        url = reverse('self_payments-list') + "?limit=100"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data_path = os.path.join(
            TEST_DATA_DIR,
            'payment_self_list.json',
        )
        with open(expected_data_path, 'r') as f:
            expected_data = json.load(f)

        response_data = [dict(item) for item in response.data["results"]]
        response_data = sorted(response_data, key=lambda x: x['id'])
        self.assertListEqual(response_data, expected_data)

    def test_self_retrieve_payment(self: Self):
        self.user = User.objects.get(username="max@zion.ae")

        with (patch('backend.srvs.gateway.core.signals.get_client_ip') as
              mock_get_client_ip):
            mock_get_client_ip.return_value = "localhost"
            self.client.force_login(user=self.user)

        url = reverse('self_payments-detail', args=[self.default_payment.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data = {
            'id': '18af20a3-1424-49fe-806a-f8da88cf5393',
             'amount': '0.993020',
             'currency': 'LTC',
             'created_at': '2023-06-21T08:06:41.108000Z',
             'modified_at': '2023-06-21T08:06:41.132000Z',
             'deposited_at': '2023-06-21T08:06:41.108000Z',
             'received_amount': '0.893718',
             'outcome_amount': '0.893618',
             'rate': '0.034520',
             'address': 'd8602d6c-c30a-4acc-90c2-b186ea8cb827',
             'fixed_rate': True,
             'fee_paid_by_user': True,
             'commission_paid_by_user': True,
             'deposit_hash': '339b1572-4f00-40ac-9f1e-fef779dac8cd',
             'invoice_order_id': None,
             'invoice_description': None,
             'invoice_reference': 'e724e6197e',
             'invoice_currency': 'BNB',
             'invoice_amount': '28.763868',
             'invoice_status': 'UNDERPAID',
        }

        self.assertEqual(response.data, expected_data)
