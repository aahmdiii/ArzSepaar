import contextlib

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

from backend.clients.hooker import (
    HookerClient,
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
from backend.srvs.gateway.merchant.serializers import (
    PaymentHookSerializer,
)
from backend.srvs.gateway.settings import (
    EMAIL_HOST_USER,
)

hooker = HookerClient(rabbit_url=RABBIT_URL, queue=HOOKER_QUEUE)


@receiver(post_save, sender=Payment)
def publish_payment_hook(sender: Payment, instance, **kwargs):
    _ = kwargs
    del kwargs

    instance: Payment = Payment.objects.get(pk=instance.pk)
    if instance.method == Payment.Method.MOCK:
        return

    serializer = PaymentHookSerializer(instance=instance)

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
                from_email=EMAIL_HOST_USER,
                message="",
                html_message=msg_html,
                recipient_list=[shop.owner.email],
                fail_silently=False,
            )


def get_client_ip(request):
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
