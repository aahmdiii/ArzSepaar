import datetime
from copy import deepcopy
from uuid import uuid4
from typing_extensions import Self

from django.urls import reverse
from rest_framework import status
from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.core.models import (
    Transaction,
    Currency,
    TransactionRequest,
)
from backend.srvs.gateway.core.serializers import (
    TransactionSerializer,
)


class TransactionViewSetTestCase(APITestCase):
    fixtures = [
        "api_users.json",
        "api_shops.json",
        "api_generated.json",
        "api_real.json",
    ]

    def setUp(self: Self):
        self.client = APIClient()
        self.default_transaction = Transaction.objects.get(
            id="b50e051a-4fc9-4ab5-9afb-d6f8b61d4e88",
        )
        self.default_payment = TransactionRequest.objects.get(
            id="18af20a3-1424-49fe-806a-f8da88cf5393",
        )
        self.new_transaction_dict = {
            "transaction_hash": uuid4(),
            "sender": uuid4(),
            "currency": Currency.objects.get(name="BNB").id,
            "block_date": self.default_payment.created_at + datetime.timedelta(
                minutes=5,
            ),
            "type": 1,
        }

    def test_private_list_transactions(self: Self):
        url = reverse('_transactions-list') + "?limit=100"
        response = self.client.get(url)
        transactions = Transaction.objects.all()
        serializer = TransactionSerializer(transactions, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 14)

    def test_private_retrieve_transactions(self: Self):
        url = reverse(
            '_transactions-detail',
            args=[self.default_transaction.id],
        )
        response = self.client.get(url)
        default_shop = Transaction.objects.get(id=self.default_transaction.id)
        serializer = TransactionSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_private_create_transactions_unsuccessful_invalid_address(
            self: Self,
    ):
        url = reverse('_transactions-list')

        payload = deepcopy(self.new_transaction_dict)
        payload["receiver"] = uuid4()
        payload["amount"] = 1000000
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
