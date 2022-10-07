from django.urls import path

from sun.applications.gateway.gateway.frontend.views import SignUpView

urlpatterns = [
    path("signup/", SignUpView.as_view(), name="signup"),
]
