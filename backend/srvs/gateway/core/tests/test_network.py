from rest_framework.test import (
    APIClient,
    APITestCase,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Network,
)


class NetworkViewSetTestCase(APITestCase):
    def setUp(self: Self):
        self.client = APIClient()

    def test_count_networks(self: Self):
        networks = Network.objects.all()
        assert len(networks) == 11
