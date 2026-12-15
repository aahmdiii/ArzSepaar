import contextlib

from backend.clients.hooker import (
    HookerClient,
)
from django.contrib.auth.signals import (
    user_logged_in,
)
from django.core.mail import (
    send_mail,
)
from django.db.models.signals import (
    post_save,
    pre_save,
)
from django.dispatch import (
    receiver,
)
from django.template.loader import (
    render_to_string,
)
from django_otp import (
    devices_for_user,
)
from django_otp.plugins.otp_totp.models import (
    TOTPDevice,
)

from backend.srvs.gateway.core.models import (
    Payment,
    Session,
    Shop,
)
from backend.srvs.gateway.core.settings import (
    HOOKER_QUEUE,
    RABBIT_URL,
)
from backend.srvs.gateway.core.utils import (
    CLIENT_IP_MODE_ENFORCE,
    client_ip_mode,
    soft_client_ip,
)
from backend.srvs.gateway.merchant.serializers import (
    PaymentHookSerializer,
)
from backend.srvs.gateway.settings import (
    DEFAULT_FROM_EMAIL,
    EMAIL_HOST_USER,
    OTP_TOTP_DEFAULT_TOLERANCE,
)

hooker = HookerClient(rabbit_url=RABBIT_URL, queue=HOOKER_QUEUE)


@receiver(post_save, sender=Payment)
def publish_payment_hook(sender: Payment, instance, **kwargs):
    if kwargs.get("raw"):
        return
    _ = kwargs
    del kwargs

    instance: Payment = Payment.objects.get(pk=instance.pk)
    if instance.method == Payment.Method.MOCK:
        return

    serializer = PaymentHookSerializer(instance=instance)

    if instance.preliminary_transaction_id is None:
        return

    shop: Shop = instance.preliminary_transaction.shop
    if not shop.webhook_url:
        return

    hook = {
        "shop": str(shop.id),
        "url": shop.webhook_url,
        "payment": serializer.data,
        "hmac_secret": shop.hmac_secret,
    }

    hooker.publish_hook(hook)


@receiver(pre_save, sender=Payment)
def send_payment_email(sender: Payment, instance, **kwargs):
    if kwargs.get("raw") or instance.preliminary_transaction_id is None:
        return

    shop: Shop = instance.preliminary_transaction.shop

    if instance.status in (
        Payment.Status.COMPLETED,
        Payment.Status.DELAYED,
        Payment.Status.UNDERPAID,
        Payment.Status.OVERPAID,
    ):
        msg_html = render_to_string(
            "merchant/payment_completed_email.html",
            {
                "order_id": instance.order_id,
                "reference": instance.reference,
                "order_description": instance.order_description,
                "amount": instance.standard_amount,
            },
        )
        with contextlib.suppress(Exception):
            send_mail(
                subject=f"Payment {instance.reference} Completed!",
                from_email=DEFAULT_FROM_EMAIL,
                message="",
                html_message=msg_html,
                recipient_list=[shop.owner.email],
                fail_silently=False,
            )


def get_client_ip(request):
    if client_ip_mode() == CLIENT_IP_MODE_ENFORCE:
        address = soft_client_ip(request)
        if address:
            return address
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        ip = x_forwarded_for.split(",")[0]
    else:
        ip = request.META.get("REMOTE_ADDR")
    return ip


def add_login_session(sender, user, request, **kwargs):
    _ = sender
    _ = kwargs
    del sender, kwargs

    client_ip = get_client_ip(request)

    # save client ip to session
    new_session = Session.objects.create(ip_address=client_ip, user=user)
    new_session.save()


user_logged_in.connect(add_login_session)


def reset_otp_throttling(sender, user, request, **kwargs):
    """
    Clear failure counters on every OTP device after a successful login.

    django-otp only resets the device that accepted the code. The backup
    static device keeps its counter across years of logins, so its
    exponential back-off grows into hours — precisely when a backup code is
    needed.
    """
    _ = sender, request, kwargs
    del sender, request, kwargs

    for device in devices_for_user(user):
        if device.throttling_failure_count or device.throttling_failure_timestamp:
            device.throttle_reset()


@receiver(post_save, sender=TOTPDevice)
def apply_default_totp_tolerance(sender, instance, created, **kwargs):
    """Give a freshly created device the configured acceptance window."""
    _ = sender, kwargs
    del sender, kwargs

    if created and instance.tolerance != OTP_TOTP_DEFAULT_TOLERANCE:
        TOTPDevice.objects.filter(pk=instance.pk).update(
            tolerance=OTP_TOTP_DEFAULT_TOLERANCE,
        )


user_logged_in.connect(reset_otp_throttling)
