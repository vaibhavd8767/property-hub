
from django.test import TestCase
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Property


# --------------------------------
# MODEL TESTING
# --------------------------------

class PropertyTestCase(TestCase):

    def test_property_creation(self):

        property = Property.objects.create(
            title="2 BHK Flat",
            description="Premium apartment",
            property_type="FLAT",
            city="Mumbai",
            address="Andheri, Mumbai",
            price=7500000,
            bedrooms=2,
            bathrooms=2,
            area_sqft=950
        )

        self.assertEqual(property.title, "2 BHK Flat")
        self.assertEqual(property.city, "Mumbai")
        self.assertTrue(property.is_available)

    def test_property_string(self):

        property = Property.objects.create(
            title="My House",
            description="Beautiful house",
            property_type="HOUSE",
            city="Pune",
            address="Wakad, Pune",
            price=5000000,
            bedrooms=3,
            bathrooms=2,
            area_sqft=1200
        )

        self.assertEqual(str(property), "My House")


# --------------------------------
# API TESTING
# --------------------------------

class PropertyAPITest(APITestCase):

    def setUp(self):

        self.property = Property.objects.create(
            title="Test Flat",
            description="Test property",
            property_type="FLAT",
            city="Pune",
            address="Wakad, Pune",
            price="5000000.00",
            bedrooms=2,
            bathrooms=2,
            area_sqft=1000
        )

        self.list_url = reverse("property-list")

        self.detail_url = reverse(
            "property-detail",
            args=[self.property.id]
        )

    # GET ALL PROPERTIES

    def test_get_properties(self):

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    # GET SINGLE PROPERTY

    def test_get_single_property(self):

        response = self.client.get(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    # CREATE PROPERTY

    def test_create_property(self):

        data = {
            "title": "New Flat",
            "description": "New property",
            "property_type": "FLAT",
            "city": "Mumbai",
            "address": "Andheri, Mumbai",
            "price": "6000000.00",
            "bedrooms": 2,
            "bathrooms": 2,
            "area_sqft": 1200
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

    # INVALID PROPERTY

    def test_invalid_property(self):

        data = {
            "title": "",
            "property_type": "FLAT"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    # UPDATE PROPERTY

    def test_update_property(self):

        data = {
            "price": "7000000.00"
        }

        response = self.client.patch(
            self.detail_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    # DELETE PROPERTY

    def test_delete_property(self):

        response = self.client.delete(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            Property.objects.filter(
                id=self.property.id
            ).exists()
        )

