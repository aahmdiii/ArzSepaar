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
        "crypto_generated.json",
    ]

    def setUp(self):
        self.client = APIClient()
        self.default_transaction = Transaction.objects.get(id="fce05663-6f3f-49c3-9985-297ff856d2a9")
        self.default_payment = Payment.objects.get(id="8c0c7f27-6f9c-462a-b2b1-4527e071ee1b")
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
        self.assertEqual(len(response.data["results"]), 13)

    def test_private_retrieve_transactions(self):
        url = reverse('_transactions-detail', args=[self.default_transaction.id])
        response = self.client.get(url)
        default_shop = Transaction.objects.get(id=self.default_transaction.id)
        serializer = TransactionSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_private_create_transactions_confirming(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = self.default_payment.address
        payload["block_date"] = self.default_payment.created_at + datetime.timedelta(minutes=5)
        payload["amount"] = int(self.default_payment.amount)
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # check invoice status
        self.default_payment.invoice.update_status()
        self.assertEqual(self.default_payment.invoice.status, Invoice.Status.CONFIRMING)

    def test_private_create_transactions_unsuccessful_invalid_address(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = uuid4()
        payload["amount"] = 1000000
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
