import datetime
import json
import os
from unittest.mock import (
    patch,
)

from django.urls import (
    reverse,
)
from django.utils import (
    timezone,
)
from rest_framework import (
    status,
)
from rest_framework.response import (
    Response,
)
from rest_framework.test import (
    APIClient,
    APITestCase,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.models import (
    Invoice,
    Shop,
    User,
)
from backend.srvs.gateway.core.serializers import (
    SelfShopSerializer,
)

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_DATA_DIR = os.path.join(TESTS_DIR, "test_data")


class ShopViewSetTestCase(APITestCase):
    fixtures = [
        "api_users.json",
        "api_shops.json",
        "api_generated.json",
    ]

    @patch("backend.srvs.gateway.core.signals.get_client_ip")
    def setUp(self: Self, mock_get_client_ip):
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

    def test_self_list_shops(self: Self):
        url = reverse("self_shops-list") + "?limit=100"
        response = self.client.get(url)
        self_shops = Shop.objects.filter(owner=self.user).all()
        serializer = SelfShopSerializer(self_shops, many=True)
        assert response.status_code == status.HTTP_200_OK
        assert response.data["results"] == serializer.data
        assert len(response.data["results"]) == 1

    def test_self_retrieve_shop(self: Self):
        url = reverse("self_shops-detail", args=[self.default_shop.id])
        response = self.client.get(url)
        default_shop = Shop.objects.get(id=self.default_shop.id)
        serializer = SelfShopSerializer(default_shop)
        assert response.status_code == status.HTTP_200_OK
        assert response.data == serializer.data

    def test_self_create_shop_direct_creation_not_allowed(self: Self):
        url = reverse("self_shops-list")
        response = self.client.post(url, self.shop2, format="json")
        assert response.status_code == status.HTTP_405_METHOD_NOT_ALLOWED

    def test_self_create_shop_with_password_successful(self: Self):
        url = reverse("self_shops-create-with-password")
        payload = {
            **self.shop2,
            "password": self.user_password,
        }
        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_201_CREATED

        self_shops = Shop.objects.filter(owner=self.user).all()
        assert len(self_shops) == 2

    def test_self_create_shop_with_password_not_successful_wrong_password(
        self: Self,
    ):
        url = reverse("self_shops-create-with-password")
        payload = {
            **self.shop2,
            "password": self.user_password + "!",
        }
        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_403_FORBIDDEN

        self_shops = Shop.objects.filter(owner=self.user).all()
        assert len(self_shops) == 1

    def test_self_update_shop_with_password_successful(self: Self):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "update-with-password/"
        )
        new_name = "Puma"
        payload = {
            "name": new_name,
            "password": self.user_password,
        }

        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_200_OK

        default_shop = Shop.objects.get(id=self.default_shop.id)
        assert default_shop.name == new_name

    def test_self_update_shop_with_password_not_successful_wrong_password(
        self: Self,
    ):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "update-with-password/"
        )
        new_name = "Puma"
        payload = {
            "name": new_name,
            "password": self.user_password + "!",
        }

        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_403_FORBIDDEN

        default_shop = Shop.objects.get(id=self.default_shop.id)
        assert default_shop.name == self.default_shop.name

    def test_self_change_state_shop_successful(self: Self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=self.shop2["active"],
            default=self.shop2["default"],
            webhook_url=self.shop2["webhook_url"],
        )

        url = (
            reverse(
                "self_shops-detail",
                args=[second_shop.id],
            )
            + "change-state/"
        )
        payload = {
            "active": False,
        }
        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_200_OK

        added_shop = Shop.objects.get(id=second_shop.id)
        assert added_shop.active is False

    def test_self_change_state_shop_error_default_shop_can_not_be_deactivated(
        self: Self,
    ):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "change-state/"
        )
        payload = {
            "active": False,
        }
        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

        default_shop = Shop.objects.get(id=self.default_shop.id)
        assert default_shop.active is True

    def test_self_default_shop(self: Self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=self.shop2["active"],
            default=self.shop2["default"],
            webhook_url=self.shop2["webhook_url"],
        )

        url = (
            reverse(
                "self_shops-detail",
                args=[second_shop.id],
            )
            + "default/"
        )
        response = self.client.get(url)
        assert response.status_code == status.HTTP_200_OK

        second_shop = Shop.objects.get(id=second_shop.id)
        default_shop = Shop.objects.get(id=self.default_shop.id)
        assert second_shop.default is True
        assert default_shop.default is False

    def test_self_generate_invoice_shop(self: Self):
        invoices_count = Invoice.objects.filter(shop=self.default_shop.id).count()

        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "generate-invoice/"
        )
        payload = {
            "amount": 1,
            "currency": "USDTERC20",
        }
        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_200_OK

        # check an invoice is created
        invoices = Invoice.objects.filter(shop=self.default_shop.id).all()
        assert len(invoices) == invoices_count + 1

        # check invoice values are correct
        assert response.data["status"] == "New"
        assert float(response.data["amount"]) == payload["amount"]
        assert response.data["currency"] == payload["currency"]

    def test_generate_invoice_shop_error_fixed_rate_false_paid_by_user_true(
        self: Self,
    ):
        invoices_count = Invoice.objects.filter(
            shop=self.default_shop.id,
        ).count()

        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "generate-invoice/"
        )
        payload = {
            "amount": 1,
            "currency": "USDTERC20",
            "fixed_rate": False,
            "fee_paid_by_user": True,
        }
        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

        # check an invoice is created
        invoices = Invoice.objects.filter(shop=self.default_shop.id).all()
        assert len(invoices) == invoices_count

    def test_self_generate_invoice_shop_error_for_deactivated_shop(
        self: Self,
    ):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=False,
            default=False,
            webhook_url=self.shop2["webhook_url"],
        )

        url = (
            reverse(
                "self_shops-detail",
                args=[second_shop.id],
            )
            + "generate-invoice/"
        )
        payload = {
            "amount": 1,
            "currency": "USDTERC20",
        }
        response = self.client.post(url, payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

        # check an invoice is not created
        invoices = Invoice.objects.filter(shop=second_shop.id).all()
        assert len(invoices) == 0

    def test_self_balance_shop(self: Self):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "balance/"
        )
        response = self.client.get(url)
        assert response.status_code == status.HTTP_200_OK

        expected_data_path = os.path.join(
            TEST_DATA_DIR,
            "shop_self_balance.json",
        )
        with open(expected_data_path) as f:
            expected_data = json.load(f)

        response_data = [dict(item) for item in response.data]
        response_data = sorted(response_data, key=lambda x: x["currency_name"])

        self.assertListEqual(response_data, expected_data)

    def test_self_balance_shop_empty_because_of_no_invoice(self: Self):
        second_shop = Shop.objects.create(
            name=self.shop2["name"],
            owner=self.user,
            active=False,
            default=False,
            webhook_url=self.shop2["webhook_url"],
        )

        url = (
            reverse(
                "self_shops-detail",
                args=[second_shop.id],
            )
            + "balance/"
        )
        response = self.client.get(url)
        assert response.status_code == status.HTTP_200_OK

        assert response.data == []

    def test_self_total_invoices_per_day_shop(self: Self):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "total-invoices-per-day/"
        )

        response: Response
        with patch("django.utils.timezone.now") as mock_now:
            mock_now.return_value = timezone.make_aware(
                timezone.datetime(2023, 5, 31),
                timezone=datetime.timezone.utc,
            )
            response = self.client.get(url)

        assert response.status_code == status.HTTP_200_OK

        expected_data_path = os.path.join(
            TEST_DATA_DIR,
            "shop_self_total_invoices_per_day.json",
        )
        with open(expected_data_path) as f:
            expected_data = json.load(f)

        response_data = [dict(item) for item in response.data]
        self.assertListEqual(response_data, expected_data)

    def test_self_total_invoices_summary_shop(self: Self):
        url = (
            reverse("self_shops-detail", args=[self.default_shop.id])
            + "total-invoices-summary/"
        )

        response: Response
        with patch("django.utils.timezone.now") as mock_now:
            mock_now.return_value = timezone.make_aware(
                timezone.datetime(2023, 5, 31),
                timezone=datetime.timezone.utc,
            )
            response = self.client.get(url)

        assert response.status_code == status.HTTP_200_OK

        expected_data = {
            "all_time": "5920.92",
            "last_month": "0.00",
            "last_week": "0.00",
            "today": "0.00",
        }

        self.assertDictEqual(response.data, expected_data)

    def test_self_total_invoices_currency_shop(self: Self):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "total-invoices-currency/"
        )
        response = self.client.get(url)
        assert response.status_code == status.HTTP_200_OK

        expected_data_path = os.path.join(
            TEST_DATA_DIR,
            "shop_self_total_invoices_currency.json",
        )
        with open(expected_data_path) as f:
            expected_data = json.load(f)

        response_data = [dict(item) for item in response.data]
        response_data = sorted(response_data, key=lambda x: x["percentage"])
        self.assertListEqual(response_data, expected_data)

    def test_self_get_currencies_shop(self: Self):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "currencies/"
        )
        response = self.client.get(url)
        assert response.status_code == status.HTTP_200_OK

        expected_data_path = os.path.join(
            TEST_DATA_DIR,
            "shop_self_get_currencies.json",
        )
        with open(expected_data_path) as f:
            expected_data = json.load(f)

        response_data = []
        for item in response.data:
            item_dict = dict(item)
            item_dict.pop("currency_id")
            response_data.append(item_dict)
        response_data = sorted(response_data, key=lambda x: x["id"])

        self.assertListEqual(response_data, expected_data)

    def test_self_patch_currencies_shop(self: Self):
        url = (
            reverse(
                "self_shops-detail",
                args=[self.default_shop.id],
            )
            + "currencies/"
        )

        shop_currency = self.default_shop.shopcurrency_set.first()
        payload = {
            "id": shop_currency.id,
            "active": not shop_currency.active,
            "auto_exchange": not shop_currency.auto_convert,
            "commission_paid_by_user": not shop_currency.commission_paid_by_user,
            "fee_paid_by_user": not shop_currency.fee_paid_by_user,
        }

        response = self.client.patch(url, payload, format="json")
        assert response.status_code == status.HTTP_200_OK

        shop_currency_after = self.default_shop.shopcurrency_set.get(
            id=shop_currency.id,
        )
        assert shop_currency.active == (not shop_currency_after.active)
        assert shop_currency.auto_convert == (not shop_currency_after.auto_convert)
        assert shop_currency.commission_paid_by_user == (
            not shop_currency_after.commission_paid_by_user
        )
        assert shop_currency.fee_paid_by_user == (
            not shop_currency_after.fee_paid_by_user
        )
