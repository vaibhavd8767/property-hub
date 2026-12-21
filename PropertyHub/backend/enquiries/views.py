
from django.db.models import Q

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Enquiry
from .serializers import EnquirySerializer
from .permissions import IsEnquiryOwnerOrReadOnly

class EnquiryViewSet(viewsets.ModelViewSet):

    serializer_class = EnquirySerializer

    permission_classes = [
        IsAuthenticated,
        IsEnquiryOwnerOrReadOnly,
    ]

    # Only support operations required for enquiry management.
    http_method_names = [
        "get",
        "post",
        "patch",
        "head",
        "options",
    ]

    def get_queryset(self):
        user = self.request.user

        # Administrators can view all enquiries.
        if user.is_staff:
            return Enquiry.objects.select_related(
                "property",
                "sender",
                "property__owner",
            ).all()

        # Normal users see only:
        # 1. Enquiries they submitted.
        # 2. Enquiries received on their properties.
        return Enquiry.objects.select_related(
            "property",
            "sender",
            "property__owner",
        ).filter(
            Q(sender=user) |
            Q(property__owner=user)
        ).distinct()

    def perform_create(self, serializer):

    # Always assign the authenticated user as sender.
    # Always initialize new enquiries with NEW status.
        serializer.save(
        sender=self.request.user,
        status="NEW"
        )