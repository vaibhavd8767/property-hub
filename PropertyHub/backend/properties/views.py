
from django.db.models import Q
from django.utils import timezone
from django.contrib.auth import get_user_model

from rest_framework import status, viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import (
    IsAuthenticatedOrReadOnly,
    IsAdminUser,
)

from .models import Property
from .serializers import PropertySerializer
from .permissions import IsOwnerOrAdminOrReadOnly


User = get_user_model()


def get_visible_properties(user):
    """
    Admin sees every property.
    Logged-in users see approved properties and their own.
    Anonymous users see approved properties only.
    """

    queryset = Property.objects.select_related(
        "owner",
        "verified_by"
    )

    if user.is_authenticated and user.is_staff:
        return queryset.all()

    if user.is_authenticated:
        return queryset.filter(
            Q(verification_status="APPROVED") |
            Q(owner=user)
        )

    return queryset.filter(
        verification_status="APPROVED"
    )


class PropertyListCreateAPIView(APIView):
    """Public property listing and authenticated creation."""

    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        properties = get_visible_properties(request.user)

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):
        serializer = PropertySerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        serializer.save(
            owner=request.user,
            verification_status="PENDING"
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


class PropertyViewSet(viewsets.ModelViewSet):
    """Owner-based property CRUD."""

    serializer_class = PropertySerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsOwnerOrAdminOrReadOnly,
    ]

    def get_queryset(self):
        return get_visible_properties(self.request.user)

    def perform_create(self, serializer):
        serializer.save(
            owner=self.request.user,
            verification_status="PENDING"
        )


class AdminDashboardAPIView(APIView):
    """Return actual database statistics for administrators."""

    permission_classes = [IsAdminUser]

    def get(self, request):

        return Response({
            "total_properties": Property.objects.count(),

            "pending_properties": Property.objects.filter(
                verification_status="PENDING"
            ).count(),

            "approved_properties": Property.objects.filter(
                verification_status="APPROVED"
            ).count(),

            "rejected_properties": Property.objects.filter(
                verification_status="REJECTED"
            ).count(),

            "available_properties": Property.objects.filter(
                is_available=True
            ).count(),

            "total_users": User.objects.count(),

            "active_users": User.objects.filter(
                is_active=True
            ).count(),

            "inactive_users": User.objects.filter(
                is_active=False
            ).count(),
        })


class AdminPropertyListAPIView(APIView):
    """Admin can list, search and filter every property."""

    permission_classes = [IsAdminUser]

    def get(self, request):

        properties = Property.objects.select_related(
            "owner",
            "verified_by"
        ).all().order_by("-created_at")

        search = request.query_params.get(
            "search", ""
        ).strip()

        if search:
            properties = properties.filter(
                Q(title__icontains=search) |
                Q(city__icontains=search) |
                Q(address__icontains=search) |
                Q(owner__username__icontains=search)
            )

        property_status = request.query_params.get(
            "status", ""
        ).upper().strip()

        if property_status:

            allowed_statuses = [
                "PENDING",
                "APPROVED",
                "REJECTED",
            ]

            if property_status not in allowed_statuses:
                return Response(
                    {"error": "Invalid property verification status."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            properties = properties.filter(
                verification_status=property_status
            )

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(serializer.data)


class PendingPropertyAPIView(APIView):
    """Return all properties waiting for verification."""

    permission_classes = [IsAdminUser]

    def get(self, request):

        properties = Property.objects.filter(
            verification_status="PENDING"
        ).select_related(
            "owner"
        ).order_by("-created_at")

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(serializer.data)


class PropertyVerificationAPIView(APIView):
    """Approve or reject an individual property."""

    permission_classes = [IsAdminUser]

    def patch(self, request, pk):

        try:
            property_obj = Property.objects.get(pk=pk)

        except Property.DoesNotExist:
            return Response(
                {"error": "Property not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get("status")

        if new_status not in ["APPROVED", "REJECTED"]:
            return Response(
                {"error": "Status must be APPROVED or REJECTED."},
                status=status.HTTP_400_BAD_REQUEST
            )

        note = request.data.get(
            "verification_note", ""
        )

        if not isinstance(note, str):
            return Response(
                {"error": "Verification note must be text."},
                status=status.HTTP_400_BAD_REQUEST
            )

        property_obj.verification_status = new_status
        property_obj.verification_note = note
        property_obj.verified_by = request.user
        property_obj.verified_at = timezone.now()

        property_obj.save(
            update_fields=[
                "verification_status",
                "verification_note",
                "verified_by",
                "verified_at",
            ]
        )

        serializer = PropertySerializer(property_obj)

        return Response({
            "message": f"Property {new_status.lower()} successfully.",
            "property": serializer.data,
        }, status=status.HTTP_200_OK)


class AdminPropertyDeleteAPIView(APIView):
    """Only administrators can delete properties."""

    permission_classes = [IsAdminUser]

    def delete(self, request, pk):

        try:
            property_obj = Property.objects.get(pk=pk)

        except Property.DoesNotExist:
            return Response(
                {"error": "Property not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        property_obj.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )
