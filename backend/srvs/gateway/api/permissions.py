import copy

from ipware import get_client_ip
from rest_framework.permissions import BasePermission, DjangoModelPermissions
from rest_framework.request import Request
from rest_framework.views import APIView

from backend.srvs.gateway.api.models import Shop, User
from backend.srvs.gateway.api.settings import ALLOWED_IP_LIST


class WithPasswordPermission(BasePermission):
    message = "This action needs your valid password to be performed. Invalid password."

    def has_permission(self, request: Request, view: APIView) -> bool:
        if request.method == "GET":
            return True

        password = request.data.get("password")
        if not password:
            return False

        user = User.objects.get(id=request.user.id)
        is_verified = user.check_password(password)
        return is_verified


class WithOTPPermission(BasePermission):
    message = "This action needs one-time password to be performed. Invalid token."

    def has_permission(self, request: Request, view: APIView) -> bool:
        if request.method == "GET":
            return True

        token = request.data.get("token")
        if not token:
            return False

        user: User = User.objects.get(id=request.user.id)
        is_verified = user.verify_otp(token)
        return is_verified


class WithShopIdPermission(BasePermission):
    message = "This action needs to be performed on a shop. Invalid shop id."

    def has_permission(self, request: Request, view: APIView) -> bool:
        if request.shop_id is None:
            return False
        is_shop_valid = Shop.objects.filter(id=request.shop_id, owner=request.user.id).exists()
        return is_shop_valid


class WithIPPermission(BasePermission):
    message = "This action needs to be sent from a specific IP address. Invalid IP address."

    def has_permission(self, request: Request, view: APIView) -> bool:
        client_ip, _ = get_client_ip(request)
        if not client_ip:
            return False

        shop: Shop = Shop.objects.get(id=request.shop_id)
        is_verified = shop.verify_ip(client_ip)
        return is_verified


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
