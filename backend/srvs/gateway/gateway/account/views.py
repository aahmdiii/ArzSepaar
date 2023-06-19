from django.db.models import (
    QuerySet,
)
from django.http import JsonResponse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.mixins import (
    CreateModelMixin,
    ListModelMixin,
    RetrieveModelMixin,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.viewsets import (
    GenericViewSet,
    ReadOnlyModelViewSet,
)

from backend.srvs.gateway.gateway.account.models import (
    ReferralLink,
    Session,
    User,
)
from backend.srvs.gateway.gateway.account.permissions import (
    WithPasswordPermission,
)
from backend.srvs.gateway.gateway.account.serializers import (
    ReferralLinkSerializer,
    SelfUpdateUserSerializer,
    SelfUserSerializer,
    SessionSerializer,
    UserSerializer,
)


class SelfSessionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = SessionSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return Session.objects.filter(user=user).all()


class SelfReferralLinkViewSet(
    RetrieveModelMixin,
    ListModelMixin,
    CreateModelMixin,
    GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = ReferralLinkSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return ReferralLink.objects.filter(owner=user).all()


class SelfUserViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = UserSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return User.objects.filter(id=user.id).all()

    def list(self, request: Request, *args, **kwargs) -> Response:
        serializer = SelfUserSerializer(self.get_queryset(), many=True)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfUpdateUserSerializer,
        url_path="update-with-password",
        permission_classes=[IsAuthenticated, WithPasswordPermission],
    )
    def update_with_password(self, request: Request) -> Response:
        serializer = SelfUpdateUserSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        instance = serializer.save(user_id=request.user.id)
        result_serializer = UserSerializer(instance)
        return Response(result_serializer.data, status=status.HTTP_200_OK)

    @action(
        methods=["post"],
        detail=False,
        url_path="generate-token",
    )
    def generate_token(self, request) -> JsonResponse:
        Token.objects.filter(user_id=request.user.pk).delete()
        token = Token.objects.create(user_id=request.user.pk)

        return JsonResponse({"token": token.key})
