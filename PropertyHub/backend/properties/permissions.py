from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrAdminOrReadOnly(BasePermission):

    def has_object_permission(self, request, view, obj):

        # Allow public read access
        if request.method in SAFE_METHODS:
            return True

        # Allow admin access
        if request.user and request.user.is_staff:
            return True

        # Only property owner can update or delete
        return (
            request.user
            and request.user.is_authenticated
            and obj.owner_id == request.user.id
        )