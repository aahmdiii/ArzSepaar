from allauth.account.views import (
    SignupView as AllAuthSignUpView,
)
from backend.libs.kyc import (
    KYC,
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
    redirect,
    render,
)
from django.utils import (
    timezone,
)
from django.utils.decorators import (
    method_decorator,
)
from django.views import (
    View,
)
from django.views.decorators.http import (
    require_GET,
)
from django_ratelimit.decorators import (
    ratelimit,
)
from typing_extensions import (
    Self,
)

from backend.srvs.gateway.auth.forms import (
    PhoneEnterForm,
    PhoneVerificationForm,
    UserGreetingsForm,
    UserRegisterForm,
)
from backend.srvs.gateway.auth.settings import (
    MERCHANT_LOGIN_REDIRECT_URL,
    SIGNUP_URL,
    SUMSUB_APP_TOKEN,
    SUMSUB_BASE_URL,
    SUMSUB_LEVEL_NAME,
    SUMSUB_SECRET_KEY,
    WEBSITE_FIRST_PAGE,
)
from backend.srvs.gateway.core.exceptions import (
    ReferralLinkNotFound,
    UnableToSendMessage,
)
from backend.srvs.gateway.core.models import (
    ReferralLink,
    User,
)
from backend.srvs.gateway.core.redis import (
    redis,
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


class GreetingsIntroView(View):
    template_name = "account/greetings/intro.html"

    def get(self, request):
        return HttpResponse(
            "<h1>We are currently undergoing maintenance. Please check back soon!</h1>",
        )
        return render(request, self.template_name)


class GreetingsOneView(View):
    template_name = "account/greetings/one.html"

    def get(self, request):
        form = UserGreetingsForm()
        context = {"form": form}
        return render(request, self.template_name, context)

    def post(self, request):
        user = self.request.user
        form = UserGreetingsForm(instance=user, data=request.POST)
        if form.is_valid():
            form.save()
            return redirect("greetings_two")

        return render(request, self.template_name, {"form": form})


class GreetingsTwoView(View):
    template_name = "account/greetings/two.html"

    def get(self, request):
        form = PhoneEnterForm()
        context = {"form": form}
        return render(request, self.template_name, context)

    @method_decorator(ratelimit(key="user", rate="1/2m", method="POST"))
    @method_decorator(ratelimit(key="user", rate="5/d", method="POST"))
    def post(self, request):
        return HttpResponse(
            "<h1>We are currently undergoing maintenance. Please check back soon!</h1>",
        )
        user = User.objects.get(id=request.user.id)

        form = PhoneEnterForm(data=request.POST)
        if form.is_valid():
            phone = form.cleaned_data["phone"]
            try:
                user.send_phone_otp(phone)
            except UnableToSendMessage:
                context = {
                    "form": form,
                    "send_message_failed": True,
                    "phone_number": form.cleaned_data["phone"],
                }
                return render(request, self.template_name, context)

            return redirect("greetings_three")

        return render(request, self.template_name, {"form": form})


class GreetingsThreeView(View):
    template_name = "account/greetings/three.html"

    def get(self, request):
        form = PhoneVerificationForm()
        context = {
            "form": form,
        }
        return render(request, self.template_name, context)

    @method_decorator(ratelimit(key="user", rate="1/m", method="POST"))
    @method_decorator(ratelimit(key="user", rate="5/d", method="POST"))
    def post(self, request):
        user = User.objects.get(id=request.user.id)

        form = PhoneVerificationForm(data=request.POST)
        if form.is_valid():
            verified = user.verify_phone_otp(form.cleaned_data["verification_code"])
            if not verified:
                context = {
                    "form": form,
                    "verification_failed": True,
                }

                return render(request, self.template_name, context)

            user_details = redis.get(f"user:{user.id}")

            user.phone = user_details["phone"]
            user.greetings_at = timezone.now()
            user.save()

            return redirect(MERCHANT_LOGIN_REDIRECT_URL)

        return render(request, self.template_name, {"form": form})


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
