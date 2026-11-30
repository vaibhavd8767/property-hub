from django.test import TestCase
from .models import Property

class PropertyTestCase(TestCase):

    def test_property_creation(self):
        property = Property.objects.create(
            title="2 BHK Flat",
            description="Premium apartment",
            property_type="FLAT",
            price=7500000,
            location="Mumbai",
            bedrooms=2,
            area_sqft=950
        )

        self.assertEqual(property.title, "2 BHK Flat")
        self.assertEqual(property.location, "Mumbai")
        self.assertTrue(property.is_available)

    def test_property_string(self):
        property = Property.objects.create(
            title="My House",
            description="Beautiful house",
            property_type="HOUSE",
            price=5000000,
            location="Pune",
            bedrooms=3,
            area_sqft=1200
        )

        self.assertEqual(str(property), "My House")

# Create your tests here.
