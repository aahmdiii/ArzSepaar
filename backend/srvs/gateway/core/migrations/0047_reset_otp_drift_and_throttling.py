from django.conf import (
    settings,
)
from django.db import (
    migrations,
)


def reset_otp_drift_and_throttling(apps, schema_editor):
    """
    Unstick devices that accumulated a drift offset or a long back-off.

    Existing devices carry state produced under OTP_TOTP_SYNC=True: a drift
    offset that permanently shifts their acceptance window, and failure
    counters that push the retry delay into hours. Neither clears on its own.
    """
    _ = schema_editor
    del schema_editor

    tolerance = getattr(settings, "OTP_TOTP_DEFAULT_TOLERANCE", 2)

    apps.get_model("otp_totp", "TOTPDevice").objects.update(
        drift=0,
        tolerance=tolerance,
        throttling_failure_count=0,
        throttling_failure_timestamp=None,
    )
    apps.get_model("otp_static", "StaticDevice").objects.update(
        throttling_failure_count=0,
        throttling_failure_timestamp=None,
    )


class Migration(migrations.Migration):
    dependencies = [
        ("core", "0046_alter_payment_wallet_delete_block"),
        ("otp_totp", "0002_auto_20190420_0723"),
        ("otp_static", "0002_throttling"),
    ]

    operations = [
        migrations.RunPython(
            reset_otp_drift_and_throttling,
            migrations.RunPython.noop,
        ),
    ]
