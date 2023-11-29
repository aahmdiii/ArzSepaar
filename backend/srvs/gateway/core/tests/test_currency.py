from django.urls import reverse
from rest_framework import status
from rest_framework.test import (
    APITestCase,
    APIClient,
)
from typing_extensions import Self

from backend.srvs.gateway.core.models import Currency
from backend.srvs.gateway.core.serializers import (
    CurrencySerializer,
)


class CurrencyViewSetTestCase(APITestCase):
    def setUp(self: Self):
        self.client = APIClient()

    def test_private_list_currencies(self: Self):
        url = reverse('_currencies-list') + "?limit=100"
        response = self.client.get(url)
        currencies = Currency.objects.all()
        serializer = CurrencySerializer(currencies, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 15)

    def test_count_currencies(self: Self):
        currencies = Currency.objects.all()
        self.assertEqual(len(currencies), 15)
