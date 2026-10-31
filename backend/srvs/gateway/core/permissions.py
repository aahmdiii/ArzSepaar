import copy
import logging

from django.shortcuts import (
    get_object_or_404,
)
from ipware import (
    get_client_ip as ipware_client_ip,
)
from rest_framework.permissions import (
    BasePermission,
    DjangoModelPermissions,
)
from rest_framework.request import (
    Request,
)
from rest_framework.views import (
    APIView,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.core.exceptions import (
    InvalidIPException,
)
from backend.srvs.gateway.core.models import (
    AffiliateDepositsViewTable,
    AffiliateReferralViewTable,
    Conversion,
    DailyCurrencyDepositViewTable,
    DailyDepositViewTable,
    DonationLink,
    Invoice,
    MassWithdrawal,
    Member,
    MonthlyDepositViewTable,
    Payment,
    PermissionType,
    PosLink,
    ReferralLink,
    Shop,
    ShopCurrency,
    ShopIP,
    ShopToken,
    ShopWallet,
    Subscription,
    SupportGroup,
    User,
    Withdrawal,
)
from backend.srvs.gateway.core.settings import (
    IP_REQUIRED,
    OTP_REQUIRED,
)
from backend.srvs.gateway.core.utils import (
    CLIENT_IP_MODE_ENFORCE,
    CLIENT_IP_MODE_SHADOW,
    client_ip,
    client_ip_mode,
    ip_in_allowlist,
    log_chain,
)

logger = logging.getLogger(__name__)


def _legacy_client_ip(request):
    # django-ipware without proxy settings: the left-most X-Forwarded-For element.
    address, _ = ipware_client_ip(request)
    return address


def _log_ip_denied(gate: str, request, client_ip_value) -> None:
    logger.warning(
        "%s denied: mode=%s client_ip=%s remote_addr=%s x_forwarded_for=%s "
        "cf_connecting_ip=%s",
        gate,
        client_ip_mode(),
        client_ip_value,
        request.META.get("REMOTE_ADDR"),
        log_chain(request.META.get("HTTP_X_FORWARDED_FOR")),
        log_chain(request.META.get("HTTP_CF_CONNECTING_IP")),
    )


def _ip_gate(gate: str, request, is_allowed) -> bool:
    """
    Run an IP gate in the configured CLIENT_IP_MODE.

    is_allowed(address, enforce) -> bool; enforce selects the new matching rules
    together with the new address resolution, so shadow mode changes nothing.
    """
    mode = client_ip_mode()
    if mode == CLIENT_IP_MODE_ENFORCE:
        address = client_ip(request)
        allowed = bool(address) and is_allowed(address, True)
    else:
        address = _legacy_client_ip(request)
        allowed = bool(address) and is_allowed(address, False)

    if mode == CLIENT_IP_MODE_SHADOW:
        new_address = client_ip(request)
        new_allowed = bool(new_address) and is_allowed(new_address, True)
        if new_address != address or new_allowed != allowed:
            logger.warning(
                "client_ip_shadow_mismatch gate=%s legacy_ip=%s legacy_allowed=%s "
                "client_ip=%s client_ip_allowed=%s remote_addr=%s "
                "x_forwarded_for=%s cf_connecting_ip=%s",
                gate,
                address,
                allowed,
                new_address,
                new_allowed,
                request.META.get("REMOTE_ADDR"),
                log_chain(request.META.get("HTTP_X_FORWARDED_FOR")),
                log_chain(request.META.get("HTTP_CF_CONNECTING_IP")),
            )

    if not allowed:
        _log_ip_denied(gate, request, address)
    return allowed


class WithPasswordPermission(BasePermission):
    message = "This action needs your valid password to be performed. Invalid password."

    def has_permission(self: Self, request: Request, view: APIView) -> bool:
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

    def has_permission(self: Self, request: Request, view: APIView) -> bool:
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
    view_models_map = {
        "wallet": [
            Withdrawal,
            Conversion,
        ],
        "payments_tools": [
            Invoice,
            DonationLink,
            Subscription,
            PosLink,
            MassWithdrawal,
        ],
        "transactions": [
            Payment,
            Withdrawal,
            Conversion,
        ],
        "analytics": [
            DailyCurrencyDepositViewTable,
            DailyDepositViewTable,
            MonthlyDepositViewTable,
        ],
        "affiliate_programs": [
            AffiliateDepositsViewTable,
            AffiliateReferralViewTable,
            ReferralLink,
            Withdrawal,
        ],
        "shop_settings": [
            ShopCurrency,
            ShopToken,
            ShopIP,
            ShopWallet,
            Shop,
        ],
    }
    view_actions_map = {
        "wallet": [
            "balance",
            "estimated_balance",
        ],
        "analytics": [
            "total_deposits_summary",
        ],
        "affiliate_programs": [
            "affiliate_stats",
            "affiliate_balance",
        ],
        "shop_settings": [
            "update_with_password",
        ],
    }

    def has_permission(self: Self, request: Request, view: APIView) -> bool:
        user = request.user

        view_action = self.get_view_action(view)
        # handle /shops/
        if view_action in (
            "ShopViewSet_list",
            "ShopViewSet_None",
            "ShopViewSet_create",
        ):
            return True

        shop_id = view.kwargs.get("shop_pk")
        if shop_id is None:
            shop_id = view.kwargs.get("pk")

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

        # all members have access to 'retrieve' and 'default'
        if view_action in ("ShopViewSet_retrieve", "ShopViewSet_default"):
            return True

        # all members have access to 'ShopCurrency'
        if view_action == "ShopCurrencyViewSet_list":
            return True

        # the rest of the permissions are being decided by the rules
        permission_categories = self.get_view_category(view)
        if len(permission_categories) == 0:
            return False

        for category in permission_categories:
            category_permission = getattr(membership, category)
            if category_permission == PermissionType.CHANGE or (
                category_permission == PermissionType.VIEW and request.method == "GET"
            ):
                return True

        return False

    def has_object_permission(self: Self, request, view, obj):
        return self.has_permission(request, view)

    def get_view_category(self: Self, view, *args, **kwargs) -> list:
        view_model = view.queryset.model
        view_action = view.action

        permission_categories = []
        for category, models in self.view_models_map.items():
            if view_model in models:
                permission_categories.append(category)

        for category, actions in self.view_actions_map.items():
            if view_action in actions:
                permission_categories.append(category)

        return permission_categories

    @staticmethod
    def get_view_action(view) -> str:
        view_name = view.__class__.__name__
        action = view.action
        unique_identifier = f"{view_name}_{action}"
        return unique_identifier


class WithKYCPermission(BasePermission):
    message = "This action needs to have a validated KYC. Invalid KYC."

    def has_permission(self: Self, request: Request, view: APIView) -> bool:
        user: User = User.objects.get(id=request.user.id)
        is_verified = user.kyc_approved_at is not None
        return is_verified


class HasDoneGreetingsPermission(BasePermission):
    message = "Please complete your additional information after login."

    def has_permission(self: Self, request: Request, view: APIView) -> bool:
        user: User = User.objects.get(id=request.user.id)
        has_done_greeting = user.greetings_at is not None
        return has_done_greeting


class IsIPValidPermission(BasePermission):
    message = "This action needs a valid ip address. Invalid IP."

    def has_permission(self: Self, request: Request, view: APIView) -> bool:
        if not IP_REQUIRED:
            return True

        shop_id = view.kwargs.get("shop_pk")
        shop: Shop = get_object_or_404(Shop, pk=shop_id)

        allowed = _ip_gate(
            f"IsIPValidPermission shop={shop.pk}",
            request,
            lambda address, _enforce: shop.verify_ip(address),
        )
        if not allowed:
            raise InvalidIPException

        return True


class CustomDjangoModelPermission(DjangoModelPermissions):
    def __init__(self: Self) -> None:
        self.perms_map = copy.deepcopy(self.perms_map)
        self.perms_map["GET"] = ["%(app_label)s.view_%(model_name)s"]


class IsSupportIPValidPermission(BasePermission):
    message = "This action needs a valid support ip address. Invalid IP."

    def has_permission(self: Self, request, view):
        if not IP_REQUIRED:
            return True

        user_groups_ids = request.user.groups.values_list("id", flat=True)
        user_ips_list = SupportGroup.objects.filter(
            id__in=user_groups_ids,
        ).values_list("ips", flat=True)
        entries = [
            user_ip for user_ips in (user_ips_list or []) for user_ip in user_ips or []
        ]

        def is_allowed(address: str, enforce: bool) -> bool:
            if enforce:
                return ip_in_allowlist(address, entries)
            # legacy matching: plain string prefix ("1.2.3.4" admits "1.2.3.40")
            return any(
                address == entry or address.startswith(entry) for entry in entries
            )

        return _ip_gate("IsSupportIPValidPermission", request, is_allowed)

    def has_object_permission(self: Self, request, view, obj):
        return self.has_permission(request, view)
