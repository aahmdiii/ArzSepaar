import os
from copy import deepcopy
from unittest import mock
from typing_extensions import Self

from django.http.response import HttpResponseBase
from django.test import (
    TestCase,
    Client,
)
from django.urls import reverse

from backend.srvs.gateway.core.models import User


class TestViews(TestCase):
    def setUp(self: Self) -> None:
        self.client = Client()
        self.user_credentials = {
            "first_name": "Asghar",
            "last_name": "Farhadi",
            "email": "asghar.farhadi@gmail.com",
            "username": "asghar.farhadi@gmail.com",
            "phone": "09155055555",
            "shop": "Adidas",
            "password1": "Aa123456!",
            "password2": "Aa123456!",
            "g-recaptcha-response": "PASSED",
        }

    def test_login_GET(self: Self) -> None:
        response = self.client.get(reverse("login"))
        self.assertEquals(response.status_code, 200)
        self.assertTemplateUsed(
            response,
            "registration/login.html",
        )

    def test_signup_GET(self: Self) -> None:
        response = self.client.get(reverse("signup"))
        self.assertEquals(response.status_code, 200)
        self.assertTemplateUsed(
            response,
            "registration/signup.html",
        )

    def test_signup_POST_creates_user_successful(self: Self) -> None:
        payload = deepcopy(self.user_credentials)

        response = self._signup_without_captcha(payload)

        self.assertEqual(response.status_code, 302)
        # check redirects to login
        self.assertEqual(response.url, reverse('login'))

        users = User.objects.all()
        self.assertEqual(users.count(), 1)

    def test_signup_POST_required_field_not_create_user(self: Self) -> None:
        # TODO test for all required fields
        # required_fields = ["shop", "email", "phone", "password1", "password2"]

        required_fields = ["shop"]
        for field in required_fields:
            payload = deepcopy(self.user_credentials)
            del payload[field]

            response = self._signup_without_captcha(payload)
            self.assertContains(response, "This field is required.")

        users = User.objects.all()
        self.assertEqual(users.count(), 0)

    def test_signup_POST_duplicate_email_not_create_user(self: Self) -> None:
        # create user for first time
        User.objects.create_user(
            first_name=self.user_credentials["first_name"],
            last_name=self.user_credentials["last_name"],
            username=self.user_credentials["username"],
            email=self.user_credentials["email"],
            phone=self.user_credentials["phone"],
            password=self.user_credentials["password1"],
        )

        # create user for second time
        payload = deepcopy(self.user_credentials)
        payload["phone"] = "09155055556"
        response = self._signup_without_captcha(payload)
        self.assertContains(response, "email already exists.")

        users = User.objects.all()
        self.assertEqual(users.count(), 1)

    def test_signup_POST_duplicate_phone_not_create_user(self: Self) -> None:
        # create user for first time
        User.objects.create_user(
            first_name=self.user_credentials["first_name"],
            last_name=self.user_credentials["last_name"],
            username=self.user_credentials["username"],
            email=self.user_credentials["email"],
            phone=self.user_credentials["phone"],
            password=self.user_credentials["password1"],
        )

        # create user for second time
        payload = deepcopy(self.user_credentials)
        payload["email"] = "asghar.farhadi2@gmail.com"
        response = self._signup_without_captcha(payload)
        self.assertContains(response, "phone already exists.")

        users = User.objects.all()
        self.assertEqual(users.count(), 1)

    def test_login_POST_login_successful(self: Self) -> None:
        User.objects.create_user(
            first_name=self.user_credentials["first_name"],
            last_name=self.user_credentials["last_name"],
            username=self.user_credentials["username"],
            email=self.user_credentials["email"],
            phone=self.user_credentials["phone"],
            password=self.user_credentials["password1"],
        )

        payload = {
            "username": "asghar.farhadi@gmail.com",
            "password": "Aa123456!",
            "g-recaptcha-response": "PASSED",
        }
        response = self._signin_without_captcha(payload)
        self.assertEqual(response.status_code, 302)

        # check redirects to panel
        self.assertEqual(response.url, reverse('panel'))

    def test_login_POST_wrong_username_login_fails(self: Self) -> None:
        User.objects.create_user(
            first_name=self.user_credentials["first_name"],
            last_name=self.user_credentials["last_name"],
            username=self.user_credentials["username"],
            email=self.user_credentials["email"],
            phone=self.user_credentials["phone"],
            password=self.user_credentials["password1"],
        )

        payload = {
            "username": "john.smith@gmail.com",
            "password": "Aa123456!",
            "g-recaptcha-response": "PASSED",
        }
        response = self._signin_without_captcha(payload)
        # check does not redirect to panel
        self.assertEqual(response.status_code, 200)
        self.assertContains(
            response,
            "Please enter a correct username and password."
            " Note that both fields may be case-sensitive."
        )

    def test_login_POST_wrong_password_login_fails(self: Self) -> None:
        User.objects.create_user(
            first_name=self.user_credentials["first_name"],
            last_name=self.user_credentials["last_name"],
            username=self.user_credentials["username"],
            email=self.user_credentials["email"],
            phone=self.user_credentials["phone"],
            password=self.user_credentials["password1"],
        )

        payload = {
            "username": "asghar.farhadi@gmail.com",
            "password": "Aa12345678!",
            "g-recaptcha-response": "PASSED",
        }
        response = self._signin_without_captcha(payload)
        # check does not redirect to panel
        self.assertEqual(response.status_code, 200)
        self.assertContains(
            response,
            "Please enter a correct username and password."
            " Note that both fields may be case-sensitive."
        )

    def _signup_without_captcha(self: Self, payload: dict) -> HttpResponseBase:
        return self._post_without_captcha(reverse('signup'), payload)

    def _signin_without_captcha(self: Self, payload: dict) -> HttpResponseBase:
        return self._post_without_captcha(reverse('login'), payload)

    def _post_without_captcha(
            self: Self,
            url: str,
            payload: dict,
    ) -> HttpResponseBase:
        with mock.patch.dict(os.environ, {"RECAPTCHA_TESTING": "True"}):
            response = self.client.post(url, payload)
        return response
