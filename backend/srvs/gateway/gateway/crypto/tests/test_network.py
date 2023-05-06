from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.gateway.crypto.models import Network


class NetworkViewSetTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()

    def test_count_networks(self):
        networks = Network.objects.all()
        self.assertEqual(len(networks), 11)
