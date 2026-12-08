
from django.urls import path

from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenVerifyView,
)

from .views import (
    RegisterAPIView,
    LoginAPIView,
    UserProfileAPIView,
)

urlpatterns = [
    # User Registration
    path(
        "register/",
        RegisterAPIView.as_view(),
        name="register"
    ),

    # User Login
    path(
        "login/",
        LoginAPIView.as_view(),
        name="login"
    ),

    # Refresh JWT Access Token
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh"
    ),

    # Verify JWT Token
    path(
        "token/verify/",
        TokenVerifyView.as_view(),
        name="token_verify"
    ),

    # User Profile
    path(
        "me/",
        UserProfileAPIView.as_view(),
        name="user_profile"
    ),
]
