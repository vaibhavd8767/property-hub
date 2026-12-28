
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    PropertyViewSet,
    AdminDashboardAPIView,
    PendingPropertyAPIView,
    PropertyVerificationAPIView,
)


# Register the PropertyViewSet at the root of this API.
# This creates:
# GET/POST  /api/properties/
# GET       /api/properties/1/
# PATCH     /api/properties/1/
# DELETE    /api/properties/1/
router = DefaultRouter()

router.register(
    r"",
    PropertyViewSet,
    basename="property"
)


urlpatterns = [

    # Admin dashboard statistics.
    path(
        "admin/dashboard/",
        AdminDashboardAPIView.as_view(),
        name="admin-dashboard"
    ),

    # List properties waiting for admin verification.
    path(
        "admin/pending/",
        PendingPropertyAPIView.as_view(),
        name="admin-pending-properties"
    ),

    # Approve or reject an individual property.
    path(
        "admin/properties/<int:pk>/verification/",
        PropertyVerificationAPIView.as_view(),
        name="property-verification"
    ),

    # Main property CRUD routes.
    # Keep this last so the specific admin routes above are matched first.
    path(
        "",
        include(router.urls)
    ),
]
