from django.conf import settings
from django.shortcuts import (
    render,
)


def en_index(request):
    context = {
        "login_url": settings.LOGIN_URL,
    }
    return render(request, "landing/en/index.html", context=context)


def ru_index(request):
    context = {
        "login_url": settings.LOGIN_URL,
    }
    return render(request, "landing/ru/index.html", context=context)
