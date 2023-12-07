import secrets

from rest_framework.exceptions import (
    AuthenticationFailed,
)
from rest_framework.fields import (
    CharField,
)
from rest_framework.serializers import (
    ModelSerializer,
)
from typing_extensions import (
    Self,
)


class ModelWithPasswordSerializer(ModelSerializer):
    password: CharField = CharField(
        max_length=128,
        required=True,
        write_only=True,
    )

    def _check_password(self: Self, validated_data):
        password = validated_data.get("password")
        user = self.context["request"].user
        is_valid = user.check_password(password)
        if not is_valid:
            raise AuthenticationFailed(detail="wrong password")

    def create(self: Self, validated_data):
        self._check_password(validated_data)
        del validated_data["password"]
        validated_data["owner"] = self.context["request"].user
        return super().create(validated_data)

    def update(self: Self, instance, validated_data):
        self._check_password(validated_data)
        return super().update(instance, validated_data)


def random_reference():
    return secrets.token_hex(5)


def random_hmac_secret():
    return secrets.token_hex(16)


def human_readable_operation_ids(result, generator, request, public):
    # your modifications to the schema in parameter result

    for path, sch in result["paths"].items():
        for method, value in sch.items():
            operation_id = value["operationId"]
            result["paths"][path][method]["operationId"] = " ".join(
                [word.capitalize() for word in operation_id.split("_")],
            )

    return result
