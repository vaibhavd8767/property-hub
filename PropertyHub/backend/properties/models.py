from django.db import models

class Property(models.Model):

    PROPERTY_TYPES = [
        ('FLAT', 'Flat'),
        ('HOUSE', 'House'),
        ('PLOT', 'Plot'),
        ('SHOP', 'Shop'),
    ]

    title = models.CharField(max_length=200)

    description = models.TextField()

    property_type = models.CharField(
        max_length=20,
        choices=PROPERTY_TYPES
    )

    price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    location = models.CharField(max_length=200)

    bedrooms = models.PositiveIntegerField(default=0)

    area_sqft = models.PositiveIntegerField()

    is_available = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

# Create your models here.
