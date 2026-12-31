
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    PropertyViewSet,
    AdminDashboardAPIView,
    AdminPropertyListAPIView,
    AdminPropertyDeleteAPIView,
    PendingPropertyAPIView,
    PropertyVerificationAPIView,
)


router = DefaultRouter()

router.register(
    r"",
    PropertyViewSet,
    basename="property"
)


urlpatterns = [

    # Dashboard statistics.
    path(
        "admin/dashboard/",
        AdminDashboardAPIView.as_view(),
        name="admin-dashboard"
    ),

    # All properties for administration.
    path(
        "admin/all/",
        AdminPropertyListAPIView.as_view(),
        name="admin-all-properties"
    ),

    # Pending property verification.
    path(
        "admin/pending/",
        PendingPropertyAPIView.as_view(),
        name="admin-pending-properties"
    ),

    # Approve or reject a property.
    path(
        "admin/properties/<int:pk>/verification/",
        PropertyVerificationAPIView.as_view(),
        name="property-verification"
    ),

    # Delete property.
    path(
        "admin/properties/<int:pk>/delete/",
        AdminPropertyDeleteAPIView.as_view(),
        name="admin-property-delete"
    ),

    # Existing property CRUD routes.
    path(
        "",
        include(router.urls)
    ),
]
