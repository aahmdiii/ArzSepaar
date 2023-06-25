import copy

from ipware import get_client_ip
from rest_framework.permissions import BasePermission, DjangoModelPermissions
from rest_framework.request import Request
from rest_framework.views import APIView

from backend.srvs.gateway.gateway.api.models import User
from backend.srvs.gateway.gateway.api.settings import ALLOWED_IP_LIST


class WithPasswordPermission(BasePermission):
    message = "This action needs your valid password to be performed. Invalid password."

    def has_permission(self, request: Request, view: APIView) -> bool:
        if request.method == "GET":
            return True

        password = request.data.get("password")
        if not password:
            return False

        user = User.objects.get(id=request.user.id)
        if not user.check_password(password):
            return False

        return True


class CustomDjangoModelPermission(DjangoModelPermissions):
    def __init__(self) -> None:
        self.perms_map = copy.deepcopy(self.perms_map)
        self.perms_map["GET"] = ["%(app_label)s.view_%(model_name)s"]


class AllowedIpList:
    def has_permission(self, request, view):
        client_ip, is_routable = get_client_ip(request)

        if client_ip:
            allowed_ips = copy.deepcopy(ALLOWED_IP_LIST)
            if request.user.allowed_ip:
                allowed_ips += [request.user.allowed_ip]

            for allowed_ip in allowed_ips:
                if client_ip == allowed_ip or client_ip.startswith(allowed_ip):
                    return True

        return False

    def has_object_permission(self, request, view, obj):
        return self.has_permission(request, view)
