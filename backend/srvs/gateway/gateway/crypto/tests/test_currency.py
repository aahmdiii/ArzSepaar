from django.urls import reverse
from rest_framework import status
from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.gateway.crypto.models import Currency
from backend.srvs.gateway.gateway.crypto.serializers import (
    CurrencySerializer,
    PublicCurrencySerializer,
)


class CurrencyViewSetTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()

    def test_private_list_currencies(self):
        url = reverse('_currencies-list') + "?limit=100"
        response = self.client.get(url)
        currencies = Currency.objects.all()
        serializer = CurrencySerializer(currencies, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 15)

    def test_public_list_currencies(self):
        url = reverse('currencies-list') + "?limit=100"
        response = self.client.get(url)
        currencies = Currency.objects.all()
        serializer = PublicCurrencySerializer(currencies, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 15)

    def test_public_list_currencies_filter_disable(self):
        url = reverse('currencies-list') + "?limit=100&disable=true"
        response = self.client.get(url)
        currencies = Currency.objects.filter(disable=True).all()
        serializer = PublicCurrencySerializer(currencies, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)

        url = reverse('currencies-list') + "?limit=100&disable=false"
        response = self.client.get(url)
        currencies = Currency.objects.filter(disable=False).all()
        serializer = PublicCurrencySerializer(currencies, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)

    def test_count_currencies(self):
        currencies = Currency.objects.all()
        self.assertEqual(len(currencies), 15)
