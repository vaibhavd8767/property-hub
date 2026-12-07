from django.test import TestCase

# Create your tests here.

from django.contrib.auth.models import User
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase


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
