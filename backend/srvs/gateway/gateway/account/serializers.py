from rest_framework.authtoken.models import Token
from rest_framework.exceptions import ValidationError
from rest_framework.fields import (
    CharField,
    ChoiceField,
    EmailField,
    IntegerField,
    RegexField,
    SerializerMethodField,
)
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
)

from backend.srvs.gateway.gateway.account.models import (
    ReferralLink,
    Session,
    User,
)


class SessionSerializer(ModelSerializer):
    class Meta:
        model = Session
        fields = [
            "id",
            "created_at",
            "ip_address",
            "user",
        ]


class ReferralLinkSerializer(ModelSerializer):
    standard_page: CharField = CharField(
        read_only=True,
    )
    page: ChoiceField = ChoiceField(
        choices=ReferralLink.PageType,
        write_only=True,
    )

    class Meta:
        model = ReferralLink
        fields = [
            "id",
            "created_at",
            "name",
            "page",
            "standard_page",
        ]

    def create(self, validated_data):
        user = User.objects.get(id=self.context["request"].user.id)
        validated_data["owner"] = user
        return ReferralLink.objects.create(**validated_data)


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
    first_name: RegexField = RegexField("^[a-zA-Z ]{0,32}$")
    last_name: RegexField = RegexField("^[a-zA-Z ]{0,32}$")
    email: EmailField = EmailField(min_length=4, max_length=100)
    phone: IntegerField = IntegerField()
    company: RegexField = RegexField("^[a-zA-Z ]{0,32}$")
    token: SerializerMethodField = SerializerMethodField()

    @staticmethod
    def get_token(obj):
        token = Token.objects.filter(user_id=obj.pk).first()
        if token:
            return token.key
        return None


class SelfUpdateUserWithPasswordSerializer(Serializer):
    first_name: RegexField = RegexField("^[a-zA-Z ]{0,32}$", required=False, allow_blank=True)
    last_name: RegexField = RegexField("^[a-zA-Z ]{0,32}$", required=False, allow_blank=True)
    email: EmailField = EmailField(min_length=4, max_length=100, required=False)
    phone: IntegerField = IntegerField(required=False)
    company: RegexField = RegexField("^[a-zA-Z ]{0,32}$", required=False, allow_blank=True)
    password: CharField = CharField(max_length=128)

    def validate_password(self, value):
        if not self.context["request"].user.check_password(value):
            raise ValidationError("Invalid password")
        return value

    def save(self, **kwargs):
        user = User.objects.get(id=kwargs["user_id"])

        self.validated_data.pop("password")

        for attr, value in self.validated_data.items():
            setattr(user, attr, value)
        user.save()

        return user
