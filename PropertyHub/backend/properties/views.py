from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import Property
from .serializers import PropertySerializer


class PropertyListCreateAPIView(APIView):

    # GET - Display all properties
    def get(self, request):

        properties = Property.objects.all()

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # POST - Add new property
    def post(self, request):

        serializer = PropertySerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
# Create your views here.
class PropertyViewSet(viewsets.ModelViewSet):

    queryset = Property.objects.all().order_by('-created_at')
    serializer_class = PropertySerializer

    # Development testing only.
    # Restrict permissions before production.
    permission_classes = [AllowAny]