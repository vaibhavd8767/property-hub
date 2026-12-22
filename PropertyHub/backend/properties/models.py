
from django.conf import settings
from django.db import models


class Property(models.Model):

    # Property categories.
    PROPERTY_TYPES = [
        ("FLAT", "Flat"),
        ("HOUSE", "House"),
        ("PG", "PG"),
        ("ROOM", "Room"),
        ("COMMERCIAL", "Commercial"),
    ]

    # Admin verification statuses.
    class VerificationStatus(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    # Basic property information.
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")

    property_type = models.CharField(
        max_length=20,
        choices=PROPERTY_TYPES,
        default="FLAT"
    )

    # Property location.
    city = models.CharField(
        max_length=100,
        blank=True,
        default="Unknown"
    )

    address = models.TextField(blank=True, default="")

    # Property specifications.
    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0.00
    )

    bedrooms = models.PositiveIntegerField(default=1)
    bathrooms = models.PositiveIntegerField(default=1)
    area_sqft = models.PositiveIntegerField(default=0)

    # Property availability.
    is_available = models.BooleanField(default=True)

    # Admin verification information.
    verification_status = models.CharField(
        max_length=20,
        choices=VerificationStatus.choices,
        default=VerificationStatus.PENDING
    )

    verification_note = models.TextField(
        blank=True,
        default=""
    )

    # Records which admin verified the property.
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_properties"
    )

    verified_at = models.DateTimeField(
        null=True,
        blank=True
    )

    # Creation date.
    created_at = models.DateTimeField(auto_now_add=True)

    # Property owner.
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="properties"
    )

    def __str__(self):
        return self.title
