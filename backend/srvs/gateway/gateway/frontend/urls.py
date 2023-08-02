from django.urls import path

from backend.srvs.gateway.gateway.frontend.views import (
    en_index,
    ru_index,
)

urlpatterns = [
    path("", en_index, name="home"),
    path("ru/", ru_index, name="ru_home"),
    path("", ru_index, name="services"),
    path("", ru_index, name="contacts"),
    path("", ru_index, name="aml"),
    path("", ru_index, name="pdp"),
    path("", ru_index, name="cmp"),
]
