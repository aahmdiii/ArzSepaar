from django.urls import (
    reverse,
)
from rest_framework import (
    status,
)
from rest_framework.test import (
    APIClient,
    APITestCase,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Coin,
)
from backend.srvs.gateway.core.serializers import (
    CoinSerializer,
)


class CoinViewSetTestCase(APITestCase):
    def setUp(self: Self):
        self.client = APIClient()

    def test_private_list_coins(self: Self):
        url = reverse("_coins-list") + "?limit=100"
        response = self.client.get(url)
        coins = Coin.objects.all()
        serializer = CoinSerializer(coins, many=True)
        assert response.status_code == status.HTTP_200_OK
        assert response.data["results"] == serializer.data
        assert len(response.data["results"]) == 14

    def test_count_coin(self: Self):
        coins = Coin.objects.all()
        assert len(coins) == 14
