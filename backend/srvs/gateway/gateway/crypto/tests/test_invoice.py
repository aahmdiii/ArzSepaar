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
from backend.srvs.gateway.gateway.crypto.models import (
    Currency,
    Invoice,
)

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_DATA_DIR = os.path.join(TESTS_DIR, 'test_data')


class InvoiceViewSetTestCase(APITestCase):
    fixtures = [
        "account_users.json",
        "crypto_shops.json",
        "crypto_invoices_generated.json",
        "crypto_payments_generated.json",
    ]

    def setUp(self):
        self.client = APIClient()

        self.invoice_with_no_payment = Invoice.objects.get(reference="b83c45049e")
        self.invoice_with_payment = Invoice.objects.get(reference="253ecba394")

    def test_public_generate_payment_invoice(self):
        url = reverse('invoices-detail', args=[self.invoice_with_no_payment.id]) + "generate-payment/"

        currency = Currency.objects.get(name="BTC")

        payload = {
            "currency": currency.id
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # check payment values are correct
        self.assertEqual(response.data["coin_code"], currency.name)
        self.assertEqual(float(response.data["amount"]), 262.031944)
        self.assertEqual(float(response.data["fee"]), 0.001000)

    def test_public_generate_payment_invoice_not_successful_invoice_already_has_payment(self):
        url = reverse('invoices-detail', args=[self.invoice_with_payment.id]) + "generate-payment/"

        currency = Currency.objects.get(name="BTC")

        payload = {
            "currency": currency.id
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_private_update_expired_statuses_invoice(self):
        url = reverse('_invoices-list') + "update-expired-statuses/"

        response: Response
        with patch('django.utils.timezone.now') as mock_now:
            mock_now.return_value = timezone.make_aware(timezone.datetime(2023, 5, 15), timezone=datetime.timezone.utc)
            response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        # check invoices got expired
        self.assertEqual(Invoice.objects.filter(status=Invoice.Status.EXPIRED).count(), 1)

    def test_private_update_statuses_invoice(self):
        url = reverse('_invoices-list') + "update-statuses/"

        response: Response
        with patch('django.utils.timezone.now') as mock_now:
            mock_now.return_value = timezone.make_aware(timezone.datetime(2023, 5, 15), timezone=datetime.timezone.utc)
            response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        # check invoices got expired
        self.assertEqual(Invoice.objects.filter(status=Invoice.Status.EXPIRED).count(), 100)

    def test_self_export_invoice(self):
        self.user = User.objects.get(username="max@zion.ae")

        with patch('backend.srvs.gateway.gateway.account.signals.get_client_ip') as mock_get_client_ip:
            mock_get_client_ip.return_value = "localhost"
            self.client.force_login(user=self.user)

        url = reverse('self_invoices-list') + "export/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data_path = os.path.join(TEST_DATA_DIR, 'invoice_self_export.json')
        with open(expected_data_path, 'r') as f:
            expected_data = json.load(f)

        lines = response.content.decode().split()

        result = []
        head = lines[0].split(",")
        for line in lines[1:]:
            parts = line.split(",")
            columns = list(zip(head, parts))
            row = {}
            for c in columns:
                key, value = c
                row[key] = value
            result.append(row)

        response_data = sorted(result, key=lambda x: x['id'])

        self.assertEqual(
            response_data,
            expected_data
        )
