import datetime
import json
import os
from unittest.mock import patch
from typing_extensions import Self

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.core.models import (
    Currency,
    Invoice,
)
from backend.srvs.gateway.core.models import User

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_DATA_DIR = os.path.join(TESTS_DIR, 'test_data')


class InvoiceViewSetTestCase(APITestCase):
    fixtures = [
        "api_users.json",
        "api_shops.json",
        "api_generated.json",
    ]

    def setUp(self: Self):
        self.client = APIClient()

        self.invoice_with_no_payment = Invoice.objects.get(
            reference="7b1dc5d8e7",
        )
        self.invoice_with_payment = Invoice.objects.get(reference="c14643d4fc")

    def test_public_generate_payment_invoice(self: Self):
        url = reverse(
            'invoices-detail',
            args=[self.invoice_with_no_payment.id]) + "generate-payment/",

        currency = Currency.objects.get(name="BTC")

        payload = {
            "currency": currency.id
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # check payment values are correct
        self.assertEqual(response.data["coin_code"], currency.name)
        self.assertEqual(float(response.data["amount"]), 0.226993)
        self.assertEqual(float(response.data["fee"]), 0.001000)

    def test_generate_payment_invoice_not_successful_invoice_has_payment(
            self: Self,
    ):
        url = reverse(
            'invoices-detail',
            args=[self.invoice_with_payment.id]) + "generate-payment/",

        currency = Currency.objects.get(name="BTC")

        payload = {
            "currency": currency.id
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_private_update_expired_statuses_invoice(self: Self):
        url = reverse('_invoices-list') + "update-expired-statuses/"

        response: Response
        with patch('django.utils.timezone.now') as mock_now:
            mock_now.return_value = timezone.make_aware(
                timezone.datetime(2023, 5, 31),
                timezone=datetime.timezone.utc,
            )
            response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        # check invoices got expired
        self.assertEqual(
            Invoice.objects.filter(status=Invoice.Status.EXPIRED).count(),
            0,
        )

    def test_private_update_statuses_invoice(self: Self):
        url = reverse('_invoices-list') + "update-statuses/"

        response: Response
        with patch('django.utils.timezone.now') as mock_now:
            mock_now.return_value = timezone.make_aware(
                timezone.datetime(2023, 5, 31),
                timezone=datetime.timezone.utc,
            )
            response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        # check invoices got expired
        self.assertEqual(
            Invoice.objects.filter(status=Invoice.Status.EXPIRED).count(),
            0,
        )

    def test_self_export_invoice(self: Self):
        self.user = User.objects.get(username="max@zion.ae")

        with (patch('backend.srvs.gateway.core.signals.get_client_ip') as
              mock_get_client_ip):
            mock_get_client_ip.return_value = "localhost"
            self.client.force_login(user=self.user)

        url = reverse('self_invoices-list') + "export/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data_path = os.path.join(
            TEST_DATA_DIR,
            'invoice_self_export.json',
        )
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

        self.assertEqual(response_data, expected_data)
