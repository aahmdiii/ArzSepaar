from allauth.account.views import (
    SignupView as AllAuthSignUpView,
)
from django.http import (
    HttpRequest,
    HttpResponse,
    HttpResponseBadRequest,
    HttpResponseForbidden,
    HttpResponseRedirect,
)
from django.shortcuts import (
    get_object_or_404,
    render,
)
from django.views.decorators.http import (
    require_GET,
)
from typing_extensions import (
    Self,
)

from backend.libs.kyc import (
    KYC,
)
from backend.srvs.gateway.auth.forms import (
    UserRegisterForm,
)
from backend.srvs.gateway.auth.settings import (
    SIGNUP_URL,
    SUMSUB_APP_TOKEN,
    SUMSUB_BASE_URL,
    SUMSUB_LEVEL_NAME,
    SUMSUB_SECRET_KEY,
    WEBSITE_FIRST_PAGE,
)
from backend.srvs.gateway.core.exceptions import (
    ReferralLinkNotFound,
)
from backend.srvs.gateway.core.models import (
    ReferralLink,
)

kyc = KYC(
    secret_key=SUMSUB_SECRET_KEY,
    app_token=SUMSUB_APP_TOKEN,
    base_url=SUMSUB_BASE_URL,
    level_name=SUMSUB_LEVEL_NAME,
)


class SignUpView(AllAuthSignUpView):
    form_class = UserRegisterForm

    def get_initial(self: Self):
        initial = super().get_initial()

        referral_slug = self.request.COOKIES.get("referral")
        if not referral_slug:
            return initial

        try:
            referral: ReferralLink = ReferralLink.objects.get(slug=referral_slug)
        except ReferralLink.DoesNotExist:
            raise ReferralLinkNotFound(
                detail=f"Referral {referral_slug} was not found.",
            )

        initial["referral"] = referral.id
        initial["referral_slug"] = referral.slug
        initial["referral_email"] = referral.shop.owner.email

        return initial


@require_GET
def referral_view(request: HttpRequest, referral_slug: str) -> HttpResponse:
    _ = request
    del request

    if not referral_slug:
        return HttpResponseBadRequest("Invalid referral link.")

    referral: ReferralLink = get_object_or_404(ReferralLink, slug=referral_slug)

    redirect_url = SIGNUP_URL
    cookie_max_age = 60
    if referral.page == ReferralLink.PageType.WEBSITE:
        redirect_url = WEBSITE_FIRST_PAGE
        cookie_max_age = 30 * 60

    referral.visited_count += 1
    referral.save()

    response = HttpResponseRedirect(redirect_url)
    response.set_cookie(
        key="referral",
        value=str(referral.slug),
        max_age=cookie_max_age,
    )

    return response


@require_GET
def kyc_view(request: HttpRequest) -> HttpResponse:
    user = request.user
    if not user.is_authenticated:
        return HttpResponseForbidden("Access denied!")
    token = kyc.get_access_token(user.email)
    return render(
        request,
        "account/kyc.html",
        context={"access_token": token},
    )


def google_tags_view(request: HttpRequest) -> HttpResponse:
    return render(request, "google_tags.html")


def google_analytics_view(request: HttpRequest) -> HttpResponse:
    return render(request, "google_analytics.html")
