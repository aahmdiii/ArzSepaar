from django.urls import (
    path,
)

from backend.srvs.gateway.frontend.views import (
    en_aml,
    en_index,
    en_pdp,
    ru_index,
)

urlpatterns = [
    path("", en_index, name="home"),
    path("ru/", ru_index, name="ru_home"),
    path("", ru_index, name="services"),
    path("", ru_index, name="contacts"),
    path("aml/", en_aml, name="aml"),
    path("pdp/", en_pdp, name="pdp"),
    path("", ru_index, name="cmp"),
]
