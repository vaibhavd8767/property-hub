from rest_framework import status, viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import (
    IsAuthenticatedOrReadOnly,
)

from .models import Property
from .serializers import PropertySerializer
from .permissions import IsOwnerOrAdminOrReadOnly


class PropertyListCreateAPIView(APIView):

    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):

        properties = Property.objects.select_related(
            "owner"
        ).all()

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def post(self, request):

        serializer = PropertySerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(owner=request.user)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class PropertyViewSet(viewsets.ModelViewSet):

    queryset = Property.objects.select_related(
        "owner"
    ).all()

    serializer_class = PropertySerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsOwnerOrAdminOrReadOnly,
    ]

    def perform_create(self, serializer):

        serializer.save(owner=self.request.user)