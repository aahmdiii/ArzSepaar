from backend.srvs.gateway.auth.settings import (
    WEBSITE_FIRST_PAGE,
)


def site_settings(request):
    return {
        "first_page": WEBSITE_FIRST_PAGE,
    }
