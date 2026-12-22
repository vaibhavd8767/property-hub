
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

    Logged-in users see approved properties
    and their own pending/rejected properties.

    Anonymous users see approved properties only.
    """

    queryset = Property.objects.select_related(
        "owner", "verified_by"
    )

    if user.is_authenticated and user.is_staff:
        return queryset.all()

    if user.is_authenticated:
        return queryset.filter(
            Q(
                verification_status="APPROVED"
            ) | Q(owner=user)
        )

    return queryset.filter(
        verification_status="APPROVED"
    )


class PropertyListCreateAPIView(APIView):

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

        # Logged-in user becomes the property owner.
        # New property remains pending for verification.
        serializer.save(
            owner=request.user,
            verification_status="PENDING"
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


class PropertyViewSet(viewsets.ModelViewSet):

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
    """
    Provides property and user statistics.
    Only staff administrators can access this API.
    """

    permission_classes = [IsAdminUser]

    def get(self, request):

        total_properties = Property.objects.count()

        pending = Property.objects.filter(
            verification_status="PENDING"
        ).count()

        approved = Property.objects.filter(
            verification_status="APPROVED"
        ).count()

        rejected = Property.objects.filter(
            verification_status="REJECTED"
        ).count()

        available = Property.objects.filter(
            is_available=True
        ).count()

        total_users = User.objects.count()

        return Response({
            "total_properties": total_properties,
            "pending_properties": pending,
            "approved_properties": approved,
            "rejected_properties": rejected,
            "available_properties": available,
            "total_users": total_users,
        })


class PendingPropertyAPIView(APIView):
    """
    Returns all properties waiting for admin verification.
    """

    permission_classes = [IsAdminUser]

    def get(self, request):

        properties = Property.objects.filter(
            verification_status="PENDING"
        ).select_related("owner")

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(serializer.data)


class PropertyVerificationAPIView(APIView):
    """
    Admin can approve or reject a property.
    """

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

        allowed_statuses = [
            "APPROVED",
            "REJECTED",
        ]

        if new_status not in allowed_statuses:
            return Response(
                {
                    "error": (
                        "Status must be APPROVED "
                        "or REJECTED."
                    )
                },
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

        # Save verification details.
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
