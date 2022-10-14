from django.shortcuts import render


def moon(request):
    return render(request, "index.html")
