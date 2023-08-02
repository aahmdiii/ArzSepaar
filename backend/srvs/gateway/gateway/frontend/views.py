from django.shortcuts import (
    render,
)


def en_index(request):
    return render(request, "landing/en/index.html")


def ru_index(request):
    return render(request, "landing/ru/index.html")
