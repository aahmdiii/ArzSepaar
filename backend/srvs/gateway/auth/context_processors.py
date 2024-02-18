from backend.srvs.gateway.auth.settings import (
    FACEBOOK_PIXEL_ID,
    GOOGLE_ANALYTICS_GTAG_PROPERTY_ID,
    WEBSITE_FIRST_PAGE,
)


def site_settings(request):
    return {
        "first_page": WEBSITE_FIRST_PAGE,
        "GOOGLE_ANALYTICS_GTAG_PROPERTY_ID": GOOGLE_ANALYTICS_GTAG_PROPERTY_ID,
        "FACEBOOK_PIXEL_ID": FACEBOOK_PIXEL_ID,
    }
