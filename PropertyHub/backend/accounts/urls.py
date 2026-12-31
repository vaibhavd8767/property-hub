
from django.urls import path

from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenVerifyView,
)

from .views import (
    RegisterAPIView,
    LoginAPIView,
    UserProfileAPIView,
    AdminUserListAPIView,
    AdminUserStatusAPIView,
)


urlpatterns = [

    # User registration.
    path(
        "register/",
        RegisterAPIView.as_view(),
        name="register"
    ),

    # User login.
    path(
        "login/",
        LoginAPIView.as_view(),
        name="login"
    ),

    # Refresh JWT access token.
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh"
    ),

    # Verify JWT token.
    path(
        "token/verify/",
        TokenVerifyView.as_view(),
        name="token_verify"
    ),

    # Current user profile.
    path(
        "me/",
        UserProfileAPIView.as_view(),
        name="user_profile"
    ),

    # Admin: list and search registered users.
    path(
        "admin/users/",
        AdminUserListAPIView.as_view(),
        name="admin-users"
    ),

    # Admin: activate/deactivate user.
    path(
        "admin/users/<int:pk>/status/",
        AdminUserStatusAPIView.as_view(),
        name="admin-user-status"
    ),
]
