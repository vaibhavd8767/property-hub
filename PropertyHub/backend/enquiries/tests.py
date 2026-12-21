
from django.contrib.auth import get_user_model

from rest_framework import status
from rest_framework.test import APITestCase

from properties.models import Property
from .models import Enquiry

User = get_user_model()

class EnquiryAPITests(APITestCase):

    def setUp(self):

        self.sender = User.objects.create_user(
            username="buyer",
            password="Buyer@12345"
        )

        self.owner = User.objects.create_user(
            username="owner",
            password="Owner@12345"
        )

        self.other_user = User.objects.create_user(
            username="other",
            password="Other@12345"
        )

        self.property = Property.objects.create(
            title="Test Flat",
            owner=self.owner
        )

        self.url = "/api/enquiries/"

        self.payload = {
            "property_id": self.property.id,
            "message": "I am interested in this property. Please contact me."
        }

    def test_anonymous_user_cannot_create_enquiry(self):

        response = self.client.post(
            self.url,
            self.payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_authenticated_user_can_create_enquiry(self):

        self.client.force_authenticate(
            user=self.sender
        )

        response = self.client.post(
            self.url,
            self.payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Enquiry.objects.count(),
            1
        )

        self.assertEqual(
            Enquiry.objects.first().sender,
            self.sender
        )

    def test_owner_can_view_received_enquiry(self):

        enquiry = Enquiry.objects.create(
            property=self.property,
            sender=self.sender,
            message="Please share property details."
        )

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.get(
            f"{self.url}{enquiry.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_sender_cannot_change_enquiry_status(self):

        enquiry = Enquiry.objects.create(
            property=self.property,
            sender=self.sender,
            message="Please share property details."
        )

        self.client.force_authenticate(
            user=self.sender
        )

        response = self.client.patch(
            f"{self.url}{enquiry.id}/",
            {"status": "CLOSED"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_owner_can_update_enquiry_status(self):

        enquiry = Enquiry.objects.create(
            property=self.property,
            sender=self.sender,
            message="Please share property details."
        )

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.patch(
            f"{self.url}{enquiry.id}/",
            {"status": "REPLIED"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        enquiry.refresh_from_db()

        self.assertEqual(
            enquiry.status,
            "REPLIED"
        )

    def test_user_cannot_enquire_about_own_property(self):

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.post(
            self.url,
            self.payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_short_message_is_rejected(self):

        self.client.force_authenticate(
            user=self.sender
        )

        response = self.client.post(
            self.url,
            {
                "property_id": self.property.id,
                "message": "Hello"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )