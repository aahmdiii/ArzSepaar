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
        "crypto_real.json",
    ]

    def setUp(self):
        self.client = APIClient()
        self.default_transaction = Transaction.objects.get(id="b50e051a-4fc9-4ab5-9afb-d6f8b61d4e88")
        self.default_payment = Payment.objects.get(id="18af20a3-1424-49fe-806a-f8da88cf5393")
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
        self.assertEqual(len(response.data["results"]), 14)

    def test_private_retrieve_transactions(self):
        url = reverse('_transactions-detail', args=[self.default_transaction.id])
        response = self.client.get(url)
        default_shop = Transaction.objects.get(id=self.default_transaction.id)
        serializer = TransactionSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    # def test_private_create_transactions_confirming(self):
    #     url = reverse('_transactions-list')
    #
    #     payload = deepcopy(self.new_transaction_dict)
    #     payload["receiver"] = self.default_payment.address
    #     payload["block_date"] = self.default_payment.created_at + datetime.timedelta(minutes=5)
    #     payload["amount"] = int(self.default_payment.amount)
    #     response = self.client.post(url, payload, format='json')
    #     self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    #
    #     # check invoice status
    #     self.default_payment.invoice.update_status()
    #     self.assertEqual(self.default_payment.invoice.status, Invoice.Status.CONFIRMING)

    # def test_private_create_transactions_completed(self):
    #     url = reverse('_transactions-list')
    #
    #     payment = Payment.objects.get(id="68b1f618-ad91-43f6-8346-a4ab2441a9bb")
    #
    #     payload = {
    #         "transaction_hash": "25c5b4f095c8bda82fc0c25df16751a75b7a7ca4fe8fbf841144bce8f8f2ad7a",
    #         "sender": "TLBB3Qr3XFZjhfraUe6TKVvmWLRmb7wdTR",
    #         "receiver": "TAVu3Tp11yqWnYkWsCZdV6kkxvfbpMxydJ",
    #         "amount": "2031801",
    #         "currency": str(Currency.objects.get(name="USDTTRC20").id),
    #         "block_date": "2023-05-31T21:05:12Z",
    #         "type": 1,
    #     }
    #
    #     response = self.client.post(url, payload, format='json')
    #     self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    #
    #     # confirmed
    #     payment.confirmed_at = "2023-05-31 05:30:22.182000+00:00"
    #
    #     # check invoice status
    #     payment.invoice.update_status()
    #     self.assertEqual(payment.invoice.status, Invoice.Status.COMPLETED)
    #
    # def test_private_create_transactions_overpaid(self):
    #     url = reverse('_transactions-list')
    #
    #     payment = Payment.objects.get(id="b7011aed-9a15-42bd-a76a-25bc081baae9")
    #
    #     payload = {
    #         "transaction_hash": "0xb3a95c0ddabc45aad00fb761e844b7d498a53582623025e554dc5e5e9f035718",
    #         "sender": "0xf8f72eaCCEDf1493dc28d498C5050b481AC78f08",
    #         "receiver": "0xa512De3DC18bA83Be0DAfB88FbB30F967e3072dd",
    #         "amount": "3556200000000000",
    #         "currency": str(Currency.objects.get(name="BNB").id),
    #         "block_date": "2023-03-22T18:04:52Z",
    #         "type": 1,
    #     }
    #
    #     response = self.client.post(url, payload, format='json')
    #     self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    #
    #     # confirmed
    #     payment.confirmed_at = "2023-05-31 05:30:22.182000+00:00"
    #
    #     # check invoice status
    #     payment.invoice.update_status()
    #     self.assertEqual(payment.invoice.status, Invoice.Status.OVERPAID)
    #
    # def test_private_create_transactions_underpaid(self):
    #     url = reverse('_transactions-list')
    #
    #     payment = Payment.objects.get(id="a74ac31c-51a8-4872-990d-c924b931938e")
    #
    #     payload = {
    #         "transaction_hash": "013f14b18579a22770220c3ebcee3b25b4d848f744eb1c60e89db2f42a117ee2",
    #         "sender": "TJpaMr8QdtWDwgVt56hWNAemi3nKDQKSFp",
    #         "receiver": "TLBB3Qr3XFZjhfraUe6TKVvmWLRmb7wdTR",
    #         "amount": "95890000",
    #         "currency": str(Currency.objects.get(name="USDTTRC20").id),
    #         "block_date": "2023-06-02T15:46:43Z",
    #         "type": 1,
    #     }
    #
    #     response = self.client.post(url, payload, format='json')
    #     self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    #
    #     # confirmed
    #     payment.confirmed_at = "2023-05-31 05:30:22.182000+00:00"
    #
    #     # check invoice status
    #     payment.invoice.update_status()
    #     self.assertEqual(payment.invoice.status, Invoice.Status.UNDERPAID)

    def test_private_create_transactions_unsuccessful_invalid_address(self):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = uuid4()
        payload["amount"] = 1000000
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
