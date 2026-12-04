from django.urls import path
from .views import PropertyListCreateAPIView
from rest_framework.routers import DefaultRouter
from .views import PropertyViewSet


urlpatterns = [

    path(
        '',
        PropertyListCreateAPIView.as_view(),
        name='property-list-create'
    ),

]
router = DefaultRouter()

router.register('properties', PropertyViewSet, basename='property')

urlpatterns = router.urls