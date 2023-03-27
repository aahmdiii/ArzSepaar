from django.core.exceptions import ValidationError
from django.db.models import (
    QuerySet,
)
from django.http import JsonResponse
from django.http import QueryDict
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.viewsets import ReadOnlyModelViewSet

from backend.srvs.gateway.gateway.account.models import User, Session
from backend.srvs.gateway.gateway.account.serializers import (
    SelfUserSerializer,
    SelfUpdateUserWithPasswordSerializer,
    UserSerializer,
    SessionSerializer,
)


class SessionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    queryset = Session.objects.all()
    serializer_class = SessionSerializer


class SelfSessionViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = SessionSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return Session.objects.filter(user=user).all()


class SelfUserViewSet(ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = "self"
    serializer_class = SelfUpdateUserWithPasswordSerializer

    def get_queryset(self) -> QuerySet:
        user = self.request.user
        return User.objects.filter(id=user.id).all()

    def list(self, request: Request, *args, **kwargs) -> Response:
        serializer = SelfUserSerializer(self.get_queryset(), many=True)
        return Response(serializer.data)

    @action(
        methods=["post"],
        detail=False,
        serializer_class=SelfUpdateUserWithPasswordSerializer,
        url_path="update-with-password",
    )
    def update_with_password(self, request: Request) -> Response:
        validator_serializer = SelfUpdateUserWithPasswordSerializer(data=request.data)
        validator_serializer.is_valid(raise_exception=True)

        request_data = request.data  # We need to do this to avoid type error!
        if isinstance(request_data, QueryDict):
            data = request_data.dict()
        else:
            data = dict(request_data)

        password = data.pop("password")
        is_valid = self.request.user.check_password(password)
        if not is_valid:
            return Response(
                None,
                status=status.HTTP_403_FORBIDDEN,
            )

        # if no field is sent to be updated
        if (
            not data["first_name"]
            and not data["last_name"]
            and not data["email"]
            and not data["phone"]
        ):
            return Response(
                None,
                status=status.HTTP_400_BAD_REQUEST,
            )

        user_id = request.user.id
        try:
            instance: User = User.objects.get(id=user_id)
        except ValidationError:
            return Response(None, status=status.HTTP_404_NOT_FOUND)

        # create payload with only valid inputs
        data = {k: v for k, v in data.items() if v}
        data["id"] = user_id

        # exception is username should be changed if email has been changed
        if "email" in data:
            data["username"] = data["email"]
        else:
            data["username"] = instance.username

        serializer = UserSerializer(instance=instance, data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(
        methods=["post"],
        detail=False,
        url_path="generate-token",
    )
    def generate_token(self, request) -> JsonResponse:
        Token.objects.filter(user_id=request.user.pk).delete()
        token = Token.objects.create(user_id=request.user.pk)

        return JsonResponse({"token": token.key})
