from django.urls import path
from django.contrib.auth import views

from sun.applications.gateway.gateway.frontend.forms import UserLoginForm
from sun.applications.gateway.gateway.frontend.views import (
    SignUpView,
    en_index,
    ru_index,
    moon,
    LoginView,
)

urlpatterns = [
    path("signup/", SignUpView.as_view(), name="signup"),
    path('', en_index, name='home'),
    path('ru/', ru_index, name='ru_home'),
    path('', ru_index, name='services'),
    path('', ru_index, name='contacts'),
    path('', ru_index, name='aml'),
    path('', ru_index, name='pdp'),
    path('', ru_index, name='cmp'),
    path('panel/', moon, name='panel'),
    path('pay/', moon, name='panel'),
    path('payment/', moon, name='panel'),
    path('invoice/', moon, name='panel'),
    path(
        'login/',
        LoginView.as_view(),
        name='login'
    ),
]
