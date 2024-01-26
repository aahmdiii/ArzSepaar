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
    Currency,
)
from backend.srvs.gateway.core.serializers import (
    CurrencySerializer,
)


class CurrencyViewSetTestCase(APITestCase):
    def setUp(self: Self):
        self.client = APIClient()

    def test_private_list_currencies(self: Self):
        url = reverse("_currencies-list") + "?limit=100"
        response = self.client.get(url)
        currencies = Currency.objects.all()
        serializer = CurrencySerializer(currencies, many=True)
        assert response.status_code == status.HTTP_200_OK
        assert response.data["results"] == serializer.data
        assert len(response.data["results"]) == 15

    def test_count_currencies(self: Self):
        currencies = Currency.objects.all()
        assert len(currencies) == 15
