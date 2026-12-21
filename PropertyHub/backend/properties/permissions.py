from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrAdminOrReadOnly(BasePermission):
    """
    Rules:

    1. Anyone can view property information.
    2. Only authenticated users can modify properties.
       IsAuthenticatedOrReadOnly enforces authentication.
    3. Only the property owner can update or delete it.
    4. Staff/admin users can update or delete any property.
    """

    def has_object_permission(self, request, view, obj):

        # Public access for GET, HEAD and OPTIONS.
        if request.method in SAFE_METHODS:
            return True

        # Staff users can manage all properties.
        if (
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        ):
            return True

        # Regular users can modify only their own properties.
        return (
            request.user.is_authenticated
            and obj.owner_id == request.user.id
        )