import copy

from ipware import get_client_ip
from rest_framework.permissions import DjangoModelPermissions

from backend.srvs.gateway.gateway.crypto.settings import ALLOWED_IP_LIST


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
