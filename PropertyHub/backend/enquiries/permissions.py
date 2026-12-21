
from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsEnquiryOwnerOrReadOnly(BasePermission):
    """
    Only the owner of the related property or an admin
    can modify an enquiry.

    Senders and property owners can view enquiries
    according to the queryset restrictions.
    """

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
        )

    def has_object_permission(self, request, view, obj):

        # Authenticated users can read enquiries
        # that appear in their permitted queryset.
        if request.method in SAFE_METHODS:
            return True

        # Administrators have full access.
        if request.user.is_staff:
            return True

        # Only the property's actual owner can modify it.
        return obj.property.owner_id == request.user.id