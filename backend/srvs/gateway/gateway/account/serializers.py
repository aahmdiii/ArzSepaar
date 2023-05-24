from rest_framework.authtoken.models import Token
from rest_framework.fields import (
    CharField,
    EmailField,
    IntegerField,
    RegexField,
    SerializerMethodField,
)
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
)

from backend.srvs.gateway.gateway.account.models import Session, User


class SessionSerializer(ModelSerializer):
    class Meta:
        model = Session
        fields = ["id", "created_at", "ip_address", "user"]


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
            "is_active",
            "company",
        ]


class SelfUserSerializer(Serializer):
    first_name: RegexField = RegexField("^[a-zA-Z ]{2,32}$")
    last_name: RegexField = RegexField("^[a-zA-Z ]{2,32}$")
    email: EmailField = EmailField(min_length=4, max_length=100)
    phone: IntegerField = IntegerField()
    company: RegexField = RegexField("^[a-zA-Z ]{1,32}$")
    token: SerializerMethodField = SerializerMethodField()

    @staticmethod
    def get_token(obj):
        token = Token.objects.filter(user_id=obj.pk).first()
        if token:
            return token.key
        return None


class SelfUpdateUserWithPasswordSerializer(Serializer):
    first_name: RegexField = RegexField("^[a-zA-Z ]{2,32}$")
    last_name: RegexField = RegexField("^[a-zA-Z ]{2,32}$")
    email: EmailField = EmailField(min_length=4, max_length=100, required=False)
    phone: IntegerField = IntegerField(required=False)
    company: RegexField = RegexField("^[a-zA-Z ]{1,32}$")
    password: CharField = CharField(max_length=128)
