from allauth.account.views import SignupView
from django.http import (
    HttpRequest,
    HttpResponse,
    HttpResponseBadRequest,
    HttpResponseRedirect,
)
from django.shortcuts import (
    get_object_or_404,
    render,
)
from django.views.decorators.http import (
    require_GET,
)
from rest_framework.authtoken.models import Token

from backend.srvs.gateway.api.models import ReferralLink, Shop, User
from backend.srvs.gateway.auth.forms import (
    UserRegisterForm,
)
from backend.srvs.gateway.auth.settings import (
    SIGNUP_URL,
    WEBSITE_FIRST_PAGE,
)


class SignUpView(SignupView):
    form_class = UserRegisterForm

    def get_initial(self):
        initial = super().get_initial()

        referral_slug = self.request.COOKIES.get("referral")
        if not referral_slug:
            return initial

        referral: ReferralLink = get_object_or_404(ReferralLink, slug=referral_slug)
        initial["referral"] = referral.id
        initial["referral_slug"] = referral.slug
        initial["referral_email"] = referral.shop.owner.email

        return initial

    def form_valid(self, form: UserRegisterForm) -> HttpResponse:
        user: User = form.instance
        user.referral_link = form.cleaned_data["referral"]

        form.instance.username = user.email
        response = super().form_valid(form)

        shop_title = form.cleaned_data["shop"]
        shop = Shop.objects.create(name=shop_title, owner_id=user.id, default=True)
        shop.save()
        Token.objects.create(user=user)

        return response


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


def en_index(request):
    return render(request, "landing/en/index.html")


def ru_index(request):
    return render(request, "landing/ru/index.html")


def moon(request):
    return render(request, "moon/index.html")
