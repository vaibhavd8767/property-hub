from django.test import TestCase

# Create your tests here.

from django.contrib.auth.models import User
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from django.contrib.auth import get_user_model

User = get_user_model()

class RegistrationAPITestCase(APITestCase):

    def setUp(self):
        self.url = reverse('register')

        self.valid_data = {
            'username': 'vaibhav123',
            'email': 'vaibhav@gmail.com',
            'password': 'Secure@12345',
            'password2': 'Secure@12345'
        }

    def test_successful_registration(self):

        response = self.client.post(
            self.url,
            self.valid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            User.objects.filter(
                username='vaibhav123'
            ).exists()
        )

        self.assertNotIn('password', response.data)
        self.assertNotIn('password2', response.data)

    def test_password_is_hashed(self):

        self.client.post(
            self.url,
            self.valid_data,
            format='json'
        )

        user = User.objects.get(
            username='vaibhav123'
        )

        self.assertNotEqual(
            user.password,
            'Secure@12345'
        )

        self.assertTrue(
            user.check_password('Secure@12345')
        )

    def test_duplicate_email(self):

        User.objects.create_user(
            username='existing',
            email='vaibhav@gmail.com',
            password='Existing@12345'
        )

        response = self.client.post(
            self.url,
            self.valid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_password_mismatch(self):

        data = self.valid_data.copy()
        data['password2'] = 'Different@12345'

        response = self.client.post(
            self.url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_weak_password(self):

        data = self.valid_data.copy()
        data['password'] = '123'
        data['password2'] = '123'

        response = self.client.post(
            self.url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

class LoginAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="Test@12345"
        )

        self.login_url = "/api/auth/login/"
        self.profile_url = "/api/auth/me/"

    def get_token(self, login_value="testuser"):
        response = self.client.post(
            self.login_url,
            {
                "username_or_email": login_value,
                "password": "Test@12345"
            },
            format="json"
        )
        return response

    def test_login_with_username(self):
        response = self.get_token("testuser")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_with_email(self):
        response = self.get_token("test@example.com")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_login_with_wrong_password(self):
        response = self.client.post(
            self.login_url,
            {
                "username_or_email": "testuser",
                "password": "WrongPassword"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_with_wrong_username(self):
        response = self.get_token("unknownuser")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_profile_without_token(self):
        response = self.client.get(self.profile_url)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_with_valid_token(self):
        response = self.get_token()

        access_token = response.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access_token}"
        )

        profile_response = self.client.get(self.profile_url)

        self.assertEqual(
            profile_response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            profile_response.data["username"],
            "testuser"
        )