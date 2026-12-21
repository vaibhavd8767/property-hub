
from django.conf import settings
from django.db import models

class Enquiry(models.Model):
    """
    Stores a user's enquiry about a particular property.

    The sender is the user who submits the enquiry.
    The property owner is obtained through the Property model.
    """

    STATUS_CHOICES = [
        ("NEW", "New"),
        ("READ", "Read"),
        ("REPLIED", "Replied"),
        ("CLOSED", "Closed"),
    ]

    # Property associated with this enquiry.
    property = models.ForeignKey(
        "properties.Property",
        on_delete=models.CASCADE,
        related_name="enquiries",
    )

    # Authenticated user who sends the enquiry.
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_enquiries",
    )

    # Actual enquiry message.
    message = models.TextField(max_length=2000)

    # Owner can track the enquiry using its status.
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="NEW",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return (
            f"Enquiry #{self.id} - "
            f"{self.property.title}"
        )