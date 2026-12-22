
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrAdminOrReadOnly(BasePermission):
    """
    Allows everyone to read public objects.

    Only the owner or an administrator can modify
    an existing property.
    """

    def has_permission(self, request, view):

        if request.method in SAFE_METHODS:
            return True

        return (
            request.user
            and request.user.is_authenticated
        )

    def has_object_permission(self, request, view, obj):

        if request.method in SAFE_METHODS:
            return True

        # Administrators can modify any property.
        if request.user.is_staff:
            return True

        # Ordinary users can modify only their own property.
        return obj.owner_id == request.user.id
