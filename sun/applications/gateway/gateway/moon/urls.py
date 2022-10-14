from django.urls import path

from sun.applications.gateway.gateway.moon.views import moon

urlpatterns = [
    path('panel/', moon, name='panel'),
    path('pay/', moon, name='panel'),
    path('payment/', moon, name='panel'),
    path('invoice/', moon, name='panel'),
]
