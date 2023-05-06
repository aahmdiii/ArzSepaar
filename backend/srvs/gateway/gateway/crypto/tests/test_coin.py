from django.urls import reverse
from rest_framework import status
from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.gateway.crypto.models import Coin
from backend.srvs.gateway.gateway.crypto.serializers import (
    CoinSerializer,
    PublicCoinSerializer,
)


class CoinViewSetTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()

    def test_private_list_coins(self):
        url = reverse('_coins-list') + "?limit=100"
        response = self.client.get(url)
        coins = Coin.objects.all()
        serializer = CoinSerializer(coins, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 14)

    def test_public_list_coins(self):
        url = reverse('coins-list') + "?limit=100"
        response = self.client.get(url)
        coins = Coin.objects.all()
        serializer = PublicCoinSerializer(coins, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 14)

    def test_count_coin(self):
        coins = Coin.objects.all()
        self.assertEqual(len(coins), 14)
