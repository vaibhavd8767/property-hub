from django.conf import settings
from django.db import models


class Property(models.Model):

    PROPERTY_TYPES = [
        ('FLAT', 'Flat'),
        ('HOUSE', 'House'),
        ('PG', 'PG'),
        ('ROOM', 'Room'),
        ('COMMERCIAL', 'Commercial'),
    ]

    title = models.CharField(
        max_length=200
    )

    description = models.TextField(
        blank=True,
        default=''
    )

    property_type = models.CharField(
        max_length=20,
        choices=PROPERTY_TYPES,
        default='FLAT'
    )

    city = models.CharField(
        max_length=100,
        blank=True,
        default='Unknown'
    )

    address = models.TextField(
        blank=True,
        default=''
    )

    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0.00
    )

    bedrooms = models.PositiveIntegerField(
        default=1
    )

    bathrooms = models.PositiveIntegerField(
        default=1
    )

    area_sqft = models.PositiveIntegerField(
        default=0
    )

    is_available = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    owner = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.SET_NULL,
    null=True,
    blank=True,
    related_name="properties"
    )


    def __str__(self):
        return self.title
