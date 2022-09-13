from django.urls import path

from sun.srvs.gateway.gateway.account.views import SignUpView

urlpatterns = [
    path("signup/", SignUpView.as_view(), name="signup"),
]
