from django.contrib.auth.signals import user_logged_in

from sun.applications.gateway.gateway.account.models import Session


def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def add_login_session(sender, user, request, **kwargs):
    client_ip = get_client_ip(request)

    # save client ip to session
    new_session = Session.objects.create(
        ip_address=client_ip,
        user=user
    )
    new_session.save()


user_logged_in.connect(add_login_session)
