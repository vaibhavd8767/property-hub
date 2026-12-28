
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Property


User = get_user_model()


class PropertyOwnershipTests(APITestCase):

    def setUp(self):

        self.owner = User.objects.create_user(
            username="propertyowner",
            email="owner@example.com",
            password="TestPass123!"
        )

        self.other_user = User.objects.create_user(
            username="otheruser",
            email="other@example.com",
            password="TestPass123!"
        )

        self.admin = User.objects.create_user(
            username="adminuser",
            email="admin@example.com",
            password="TestPass123!",
            is_staff=True
        )

        self.list_url = reverse("property-list")

        self.property = Property.objects.create(
            title="Test Apartment",
            description="Test property description",
            property_type="FLAT",
            city="Pune",
            address="Pune Maharashtra",
            price="5000000",
            bedrooms=2,
            bathrooms=2,
            area_sqft=900,
            is_available=True,
            owner=self.owner,
            verification_status="APPROVED"
        )

        self.detail_url = reverse(
            "property-detail",
            args=[self.property.id]
        )

    def test_public_user_can_view_properties(self):

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_anonymous_user_cannot_create_property(self):

        response = self.client.post(
            self.list_url,
            {
                "title": "Unauthorized Property",
                "property_type": "FLAT",
                "city": "Pune",
                "address": "Pune",
                "price": "4000000",
                "description": "Unauthorized test"
            },
            format="json"
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN
            ]
        )

    def test_owner_can_update_property(self):

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.patch(
            self.detail_url,
            {"title": "Updated Apartment"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_other_user_cannot_update_property(self):

        self.client.force_authenticate(
            user=self.other_user
        )

        response = self.client.patch(
            self.detail_url,
            {"title": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_other_user_cannot_delete_property(self):

        self.client.force_authenticate(
            user=self.other_user
        )

        response = self.client.delete(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_owner_can_delete_property(self):

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.delete(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

    def test_admin_can_update_any_property(self):

        self.client.force_authenticate(
            user=self.admin
        )

        response = self.client.patch(
            self.detail_url,
            {"title": "Admin Updated Property"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_new_property_is_assigned_to_logged_in_owner(self):

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.post(
            self.list_url,
            {
                "title": "Owner New Apartment",
                "description": "New test property",
                "property_type": "FLAT",
                "city": "Pune",
                "address": "Pune Maharashtra",
                "price": "6000000",
                "bedrooms": 3,
                "bathrooms": 2,
                "area_sqft": 1200,
                "is_available": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response.data["owner_id"],
            self.owner.id
        )
