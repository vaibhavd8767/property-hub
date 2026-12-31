
from django.db.models import Q
from django.contrib.auth import get_user_model

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    IsAdminUser,
)

from .serializers import RegisterSerializer, LoginSerializer


User = get_user_model()


class RegisterAPIView(generics.CreateAPIView):
    """Public user registration."""

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginAPIView(APIView):
    """Authenticate users and return JWT tokens."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        user = data["user"]

        return Response({
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "is_staff": user.is_staff,
            },
            "access": data["access"],
            "refresh": data["refresh"],
        }, status=status.HTTP_200_OK)


class UserProfileAPIView(APIView):
    """Return the currently authenticated user's profile."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "is_staff": user.is_staff,
        })


class AdminUserListAPIView(APIView):
    """
    Administrator can view all registered users.

    Supports:
    - Search by username or email.
    - Active/inactive filtering.
    """

    permission_classes = [IsAdminUser]

    def get(self, request):

        users = User.objects.all().order_by("-date_joined")

        # Search users by username or email.
        search = request.query_params.get(
            "search", ""
        ).strip()

        if search:
            users = users.filter(
                Q(username__icontains=search) |
                Q(email__icontains=search)
            )

        # Filter by account status.
        account_status = request.query_params.get(
            "status", ""
        ).lower().strip()

        if account_status == "active":
            users = users.filter(is_active=True)

        elif account_status == "inactive":
            users = users.filter(is_active=False)

        elif account_status not in ["", "all"]:
            return Response(
                {"error": "Invalid user status filter."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Never expose passwords or sensitive authentication fields.
        user_data = [
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
                "is_active": user.is_active,
                "date_joined": user.date_joined,
                "last_login": user.last_login,
            }
            for user in users
        ]

        return Response(user_data)


class AdminUserStatusAPIView(APIView):
    """
    Administrators can activate or deactivate regular users.
    """

    permission_classes = [IsAdminUser]

    def patch(self, request, pk):

        try:
            target_user = User.objects.get(pk=pk)

        except User.DoesNotExist:
            return Response(
                {"error": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get("is_active")

        # Accept only actual Boolean values.
        if not isinstance(new_status, bool):
            return Response(
                {"error": "is_active must be true or false."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent administrator from deactivating themselves.
        if target_user.pk == request.user.pk and not new_status:
            return Response(
                {"error": "You cannot deactivate your own account."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Protect superuser accounts from this operation.
        if target_user.is_superuser:
            return Response(
                {"error": "Superuser account status cannot be changed here."},
                status=status.HTTP_403_FORBIDDEN
            )

        target_user.is_active = new_status

        target_user.save(
            update_fields=["is_active"]
        )

        return Response({
            "message": (
                "User activated successfully."
                if new_status
                else "User deactivated successfully."
            ),
            "user": {
                "id": target_user.id,
                "username": target_user.username,
                "email": target_user.email,
                "is_active": target_user.is_active,
            }
        }, status=status.HTTP_200_OK)
