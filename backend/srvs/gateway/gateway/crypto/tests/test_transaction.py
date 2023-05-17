import datetime
from copy import deepcopy
from django.urls import reverse
from uuid import uuid4
from rest_framework import status
from rest_framework.test import (
    APITestCase,
    APIClient,
)
from decimal import Decimal

from backend.srvs.gateway.gateway.crypto.models import (
    Transaction,
    Currency,
    Payment,
    Invoice,
)
from backend.srvs.gateway.gateway.crypto.serializers import (
    TransactionSerializer,
)


class TransactionViewSetTestCase(APITestCase):
    fixtures = [
        "account_users.json",
        "crypto_shops.json",
        "crypto_invoices_generated.json",
        "crypto_payments_generated.json",
        "crypto_transactions_generated.json",
    ]

    def setUp(self):
        self.client = APIClient()
        self.default_transaction = Transaction.objects.get(id="036a8abe-818e-43c2-bf31-edaf1a46131f")
        self.default_payment = Payment.objects.get(id="46ac7eaf-1de3-4b94-ab23-84274e0a5316")
        self.new_transaction_dict = {
            "transaction_hash": uuid4(),
            "sender": uuid4(),
            "currency": Currency.objects.get(name="BNB").id,
            "block_date": self.default_payment.created_at + datetime.timedelta(minutes=5),
            "type": 1,
        }

    def test_private_list_transactions(self):
        url = reverse('_transactions-list') + "?limit=100"
        response = self.client.get(url)
        transactions = Transaction.objects.all()
        serializer = TransactionSerializer(transactions, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 27)

    def test_private_retrieve_transactions(self):
        url = reverse('_transactions-detail', args=[self.default_transaction.id])
        response = self.client.get(url)
        default_shop = Transaction.objects.get(id=self.default_transaction.id)
        serializer = TransactionSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_private_create_transactions_completed(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = self.default_payment.address
        payload["block_date"] = self.default_payment.created_at + datetime.timedelta(minutes=5)
        payload["amount"] = self.default_payment.amount
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # check invoice status
        self.assertEqual(self.default_payment.invoice.status, Invoice.Status.COMPLETED)

    def test_private_create_transactions_overpaid(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = self.default_payment.address
        payload["block_date"] = self.default_payment.created_at + datetime.timedelta(minutes=5)
        payload["amount"] = int(self.default_payment.amount + (Decimal(0.05) * self.default_payment.amount))
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # check invoice status
        self.assertEqual(self.default_payment.invoice.status, Invoice.Status.OVERPAID)

    def test_private_create_transactions_underpaid(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = self.default_payment.address
        payload["block_date"] = self.default_payment.created_at + datetime.timedelta(minutes=5)
        payload["amount"] = int(self.default_payment.amount - (Decimal(0.05) * self.default_payment.amount))
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # check invoice status
        self.assertEqual(self.default_payment.invoice.status, Invoice.Status.UNDERPAID)

    def test_private_create_transactions_delayed(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = self.default_payment.address
        payload["block_date"] = self.default_payment.created_at + datetime.timedelta(minutes=300)
        payload["amount"] = self.default_payment.amount
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # check invoice status
        self.assertEqual(self.default_payment.invoice.status, Invoice.Status.DELAYED)

    def test_private_create_transactions_unsuccessful_invalid_address(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = uuid4()
        payload["amount"] = 1000000
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
