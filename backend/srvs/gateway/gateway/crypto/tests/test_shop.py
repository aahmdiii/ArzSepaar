from unittest.mock import patch

from django.urls import reverse
from rest_framework import status
from rest_framework.test import (
    APITestCase,
    APIClient,
)

from backend.srvs.gateway.gateway.account.models import User
from backend.srvs.gateway.gateway.crypto.models import (
    Shop,
    Invoice,
)
from backend.srvs.gateway.gateway.crypto.serializers import (
    SelfShopSerializer,
)


class CoinViewSetTestCase(APITestCase):
    fixtures = [
        "account_users.json",
        "crypto_shops.json",
        "crypto_invoices.json",
        "crypto_payments.json",
    ]

    @patch('backend.srvs.gateway.gateway.account.signals.get_client_ip')
    def setUp(self, mock_get_client_ip):
        self.client = APIClient()

        self.user = User.objects.get(username="max@zion.ae")
        self.user_password = "max"

        self.shop2 = {
            "name": "Nike",
            "active": True,
            "default": False,
            "webhook_url": "https://www.nike.com/api/hook/zion/",
        }

        self.default_shop = self.user.shops.first()

        mock_get_client_ip.return_value = "localhost"
        self.client.force_login(user=self.user)

    def test_self_list_shops(self):
        url = reverse('self_shops-list') + "?limit=100"
        response = self.client.get(url)
        self_shops = Shop.objects.filter(owner=self.user).all()
        serializer = SelfShopSerializer(self_shops, many=True)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], serializer.data)
        self.assertEqual(len(response.data["results"]), 1)

    def test_self_retrieve_shop(self):
        url = reverse('self_shops-detail', args=[self.default_shop.id])
        response = self.client.get(url)
        default_shop = Shop.objects.get(id=self.default_shop.id)
        serializer = SelfShopSerializer(default_shop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, serializer.data)

    def test_self_create_shop_direct_creation_not_allowed(self):
        url = reverse('self_shops-list')
        response = self.client.post(url, self.shop2, format='json')
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_self_create_shop_with_password_successful(self):
        url = reverse('self_shops-create-with-password')
        payload = {
            **self.shop2,
            "password": self.user_password,
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self_shops = Shop.objects.filter(owner=self.user).all()
        self.assertEqual(len(self_shops), 2)

    def test_self_create_shop_with_password_not_successful_wrong_password(self):
        url = reverse('self_shops-create-with-password')
        payload = {
            **self.shop2,
            "password": self.user_password + "!",
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

        self_shops = Shop.objects.filter(owner=self.user).all()
        self.assertEqual(len(self_shops), 1)

    def test_self_update_shop_with_password_successful(self):
        url = reverse('self_shops-detail', args=[self.default_shop.id]) + "update-with-password/"
        new_name = "Puma"
        payload = {
            "name": new_name,
            "password": self.user_password,
        }

        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        default_shop = Shop.objects.get(id=self.default_shop.id)
        self.assertEqual(default_shop.name, new_name)

    def test_self_update_shop_with_password_not_successful_wrong_password(self):
        url = reverse('self_shops-detail', args=[self.default_shop.id]) + "update-with-password/"
        new_name = "Puma"
        payload = {
            "name": new_name,
            "password": self.user_password + "!",
        }

        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

        default_shop = Shop.objects.get(id=self.default_shop.id)
        self.assertEqual(default_shop.name, self.default_shop.name)

    def test_self_change_state_shop_successful(self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=self.shop2["active"],
            default=self.shop2["default"],
            webhook_url=self.shop2["webhook_url"],
        )

        url = reverse('self_shops-detail', args=[second_shop.id]) + "change-state/"
        payload = {
            "active": False,
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        added_shop = Shop.objects.get(id=second_shop.id)
        self.assertEqual(added_shop.active, False)

    def test_self_change_state_shop_not_successful_default_shop_can_not_be_deactivated(self):
        url = reverse('self_shops-detail', args=[self.default_shop.id]) + "change-state/"
        payload = {
            "active": False,
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        default_shop = Shop.objects.get(id=self.default_shop.id)
        self.assertEqual(default_shop.active, True)

    def test_self_default_shop(self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=self.shop2["active"],
            default=self.shop2["default"],
            webhook_url=self.shop2["webhook_url"],
        )

        url = reverse('self_shops-detail', args=[second_shop.id]) + "default/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        second_shop = Shop.objects.get(id=second_shop.id)
        default_shop = Shop.objects.get(id=self.default_shop.id)
        self.assertEqual(second_shop.default, True)
        self.assertEqual(default_shop.default, False)

    def test_self_generate_invoice_shop(self):
        invoices_count = Invoice.objects.filter(shop=self.default_shop.id).count()

        url = reverse('self_shops-detail', args=[self.default_shop.id]) + "generate-invoice/"
        payload = {
            "amount": 1,
            "currency": "USDTERC20",
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # check an invoice is created
        invoices = Invoice.objects.filter(shop=self.default_shop.id).all()
        self.assertEqual(len(invoices), invoices_count + 1)

    def test_self_generate_invoice_shop_not_successful_for_deactivated_shop(self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=False,
            default=False,
            webhook_url=self.shop2["webhook_url"],
        )

        url = reverse('self_shops-detail', args=[second_shop.id]) + "generate-invoice/"
        payload = {
            "amount": 1,
            "currency": "USDTERC20",
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        # check an invoice is not created
        invoices = Invoice.objects.filter(shop=self.default_shop.id).all()
        self.assertEqual(len(invoices), 0)

    def test_self_balance_shop(self):
        url = reverse('self_shops-detail', args=[self.default_shop.id]) + "balance/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data = [
            {
                'balance': '51.00',
                'currency_name': 'BNB'
            },
            {
                'balance': '205.12',
                'currency_name': 'BTC'
            },
            {
                'balance': '152.99',
                'currency_name': 'ETH'
            },
            {
                'balance': '150.00',
                'currency_name': 'USDTERC20'
            },
            {
                'balance': '100.00',
                'currency_name': 'USDTTRC20'
            },
        ]

        response_data = [dict(item) for item in response.data]
        response_data = sorted(response_data, key=lambda x: x['currency_name'])

        self.assertListEqual(response_data, expected_data)

    def test_self_balance_shop_empty_because_of_no_invoice(self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=False,
            default=False,
            webhook_url=self.shop2["webhook_url"],
        )

        url = reverse('self_shops-detail', args=[second_shop.id]) + "balance/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data, list())

    def test_self_monthly_average_shop(self):
        url = reverse('self_shops-detail', args=[self.default_shop.id]) + "monthly-average/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data = {
            'average': '659.11',
        }

        self.assertDictEqual(response.data, expected_data)

    def test_self_monthly_average_shop_zero_because_of_no_invoice(self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=False,
            default=False,
            webhook_url=self.shop2["webhook_url"],
        )

        url = reverse('self_shops-detail', args=[second_shop.id]) + "monthly-average/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data = {
            'average': '0.000000',
        }

        self.assertDictEqual(response.data, expected_data)

    def test_self_network_percentage_shop(self):
        url = reverse('self_shops-detail', args=[self.default_shop.id]) + "network-percentage/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        expected_data = [
            {
                'network_name': 'Bitcoin',
                'currency_code': 'BTC',
                'percent': '31.121189',
                'network_total': '205.121212'
            },
            {
                'network_name': 'Ethereum',
                'currency_code': 'ETH',
                'percent': '23.211404',
                'network_total': '152.987448'
            },
            {
                'network_name': 'Ethereum',
                'currency_code': 'USDT',
                'percent': '22.758145',
                'network_total': '150.000000'
            },
            {
                'network_name': 'Tron',
                'currency_code': 'USDT',
                'percent': '15.172097',
                'network_total': '100.000000'
            },
            {
                'network_name': 'Binance Smart Chain',
                'currency_code': 'BNB',
                'percent': '7.737164',
                'network_total': '50.996012'
            }
        ]
        response_data = [dict(item) for item in response.data]
        self.assertListEqual(response_data, expected_data)

    def test_self_network_percentage_shop_empty_because_of_no_invoice(self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=False,
            default=False,
            webhook_url=self.shop2["webhook_url"],
        )
        url = reverse('self_shops-detail', args=[second_shop.id]) + "network-percentage/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertListEqual(response.data, list())
