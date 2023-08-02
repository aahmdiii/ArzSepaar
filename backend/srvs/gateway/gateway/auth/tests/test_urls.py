from django.test import SimpleTestCase
from django.urls import (
    reverse,
    resolve,
)

from backend.srvs.gateway.gateway.frontend.views import (
    LoginView,
    SignUpView,
)


class TestUrls(SimpleTestCase):
    def test_login_url_is_resolved(self):
        url = reverse("login")
        self.assertEquals(resolve(url).func.view_class, LoginView)

    def test_signup_url_is_resolved(self):
        url = reverse("signup")
        self.assertEquals(resolve(url).func.view_class, SignUpView)
