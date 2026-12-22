
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    PropertyListCreateAPIView,
    PropertyViewSet,
    AdminDashboardAPIView,
    PendingPropertyAPIView,
    PropertyVerificationAPIView,
)


router = DefaultRouter()

router.register(
    r"properties",
    PropertyViewSet,
    basename="property"
)


urlpatterns = [

    # Existing property list/create endpoint.
    path(
        "",
        PropertyListCreateAPIView.as_view(),
        name="property-list-create"
    ),

    # Admin dashboard statistics.
    path(
        "admin/dashboard/",
        AdminDashboardAPIView.as_view(),
        name="admin-dashboard"
    ),

    # All pending properties.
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

    # Existing CRUD router.
    path("", include(router.urls)),
]
