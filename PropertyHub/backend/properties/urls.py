# Import Django REST Framework router.
from rest_framework.routers import DefaultRouter

# Import PropertyViewSet from the properties app.
from .views import PropertyViewSet


# Create router.
router = DefaultRouter()

# Register PropertyViewSet.
router.register(
    "properties",
    PropertyViewSet,
    basename="property"
)

# Generate API URL patterns.
urlpatterns = router.urls