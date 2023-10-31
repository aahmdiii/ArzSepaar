import copy

from django.shortcuts import get_object_or_404
from ipware import get_client_ip
from rest_framework.permissions import BasePermission, DjangoModelPermissions
from rest_framework.request import Request
from rest_framework.views import APIView

from backend.srvs.gateway.api.exceptions import InvalidIPException
from backend.srvs.gateway.api.models import (
    AffiliateDepositsViewTable,
    AffiliateReferralViewTable,
    Conversion,
    DailyCurrencyDepositViewTable,
    DailyDepositViewTable,
    DonationLink,
    Invoice,
    Member,
    MonthlyDepositViewTable,
    Payment,
    PosLink,
    ReferralLink,
    Shop,
    ShopCurrency,
    ShopIP,
    ShopToken,
    ShopWallet,
    Subscription,
    User,
    Withdrawal,
)
from backend.srvs.gateway.api.settings import ALLOWED_IP_LIST, OTP_REQUIRED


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
        if not OTP_REQUIRED:
            return True

        if request.method == "GET":
            return True

        token = request.data.get("token")
        if not token:
            return False

        user: User = User.objects.get(id=request.user.id)
        is_verified = user.verify_otp(token)
        return is_verified


class IsOwnerOrMemberPermission(BasePermission):
    message = "This action needs owner or a valid member permission. Permission denied."
    views_map = {
        "invoices": [
            Invoice,
            DonationLink,
            PosLink,
            Subscription,
        ],
        "payments": [
            Payment,
            Conversion,
            Withdrawal,
        ],
        "api_keys": [
            ShopToken,
        ],
        "balances": [
            AffiliateDepositsViewTable,
            AffiliateReferralViewTable,
            DailyCurrencyDepositViewTable,
            DailyDepositViewTable,
            MonthlyDepositViewTable,
        ],
        "shop_settings": [
            ReferralLink,
            ShopIP,
            ShopWallet,
            ShopCurrency,
            Member,
        ],
    }

    def has_permission(self, request: Request, view: APIView) -> bool:
        user = request.user
        shop_id = view.kwargs.get("shop_pk")

        shop: Shop = get_object_or_404(Shop, pk=shop_id)
        if shop.owner_id == user.id:
            authorization_header = request.META.get("HTTP_AUTHORIZATION")
            if not authorization_header:
                return True

            method, key = str.split(authorization_header, " ")
            if method.lower() != "token":
                return True

            token: ShopToken = ShopToken.objects.filter(key=key).first()
            if token and token.shop_id == shop.id:
                return True

            return False

        membership = Member.objects.filter(shop=shop, user=user).first()
        if not membership:
            return False

        category = self.get_view_category(view)
        if not category:
            return False

        category_permission = getattr(membership, category)
        if category_permission == Member.PermissionType.CHANGE:
            return True
        elif category_permission == Member.PermissionType.VIEW and request.method == "GET":
            return True

        return False

    def has_object_permission(self, request, view, obj):
        return self.has_permission(request, view)

    def get_view_category(self, view, *args, **kwargs):
        view_model = view.queryset.model

        for category, models in self.views_map.items():
            if any(view_model == model for model in models):
                return category
        return None


class WithKYCPermission(BasePermission):
    message = "This action needs to have a validated KYC. Invalid KYC."

    def has_permission(self, request: Request, view: APIView) -> bool:
        user: User = User.objects.get(id=request.user.id)
        is_verified = user.kyc_accepted_at is not None
        return is_verified


class IsIPValidPermission(BasePermission):
    message = "This action needs a valid ip address. Invalid IP."

    def has_permission(self, request: Request, view: APIView) -> bool:
        shop_id = view.kwargs.get("shop_pk")
        shop: Shop = get_object_or_404(Shop, pk=shop_id)

        client_ip, _ = get_client_ip(request)
        if (not client_ip) or (not shop.verify_ip(client_ip)):
            raise InvalidIPException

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
