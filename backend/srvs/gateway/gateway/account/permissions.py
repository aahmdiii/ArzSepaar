from rest_framework.permissions import BasePermission
from rest_framework.request import Request
from rest_framework.views import APIView

from backend.srvs.gateway.gateway.account.models import User


class WithPasswordPermission(BasePermission):
    message = "This action needs your valid password to be performed. Invalid password."

    def has_permission(self, request: Request, view: APIView) -> bool:
        if request.method == "GET":
            return True

        password = request.data.get("password")
        if not password:
            return False

        user = User.objects.get(id=request.user.id)
        if not user.check_password(password):
            return False

        return True
