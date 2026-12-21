from rest_framework import status, viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from .models import Property
from .serializers import PropertySerializer
from .permissions import IsOwnerOrAdminOrReadOnly


class PropertyListCreateAPIView(APIView):
    """
    Handles:
    GET  - View all properties.
    POST - Create a property.
    """

    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        # Fetch properties along with their owner information.
        properties = Property.objects.select_related("owner").all()

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def post(self, request):
        # Validate incoming property data.
        serializer = PropertySerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        # Always assign the logged-in user as the owner.
        serializer.save(owner=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


class PropertyViewSet(viewsets.ModelViewSet):
    """
    Complete property CRUD API.

    GET    - List properties.
    POST   - Create property.
    GET    - Retrieve one property.
    PATCH  - Partially update property.
    PUT    - Fully update property.
    DELETE - Delete property.
    """

    queryset = Property.objects.select_related("owner").all()

    serializer_class = PropertySerializer

    # First permission checks authentication.
    # Second permission checks ownership for individual objects.
    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsOwnerOrAdminOrReadOnly,
    ]

    def perform_create(self, serializer):
        # Never accept owner information from the frontend.
        # The authenticated user automatically becomes the owner.
        serializer.save(owner=self.request.user)