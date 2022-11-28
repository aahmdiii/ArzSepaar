from rest_framework.authtoken.models import Token
from rest_framework.fields import (
    CharField,
    SerializerMethodField,
)
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
)

from sun.applications.gateway.gateway.account.models import User, Session


class SessionSerializer(ModelSerializer):
    class Meta:
        model = Session
        fields = [
            "id",
            "created_at",
            "ip_address",
            "user"
        ]


class UserSerializer(ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "username",
            "email",
            "phone",
            "is_active"
        ]


class SelfUserSerializer(Serializer):
    first_name: CharField = CharField()
    last_name: CharField = CharField()
    email: CharField = CharField()
    phone: CharField = CharField()
    token: SerializerMethodField = SerializerMethodField()

    @staticmethod
    def get_token(obj):
        token = Token.objects.filter(user_id=obj.pk).first()
        if token:
            return token.key
        return None


class SelfUpdateUserWithPasswordSerializer(Serializer):
    first_name: CharField = CharField(required=False)
    last_name: CharField = CharField(required=False)
    email: CharField = CharField(required=False)
    phone: CharField = CharField(required=False)
    password = CharField()
