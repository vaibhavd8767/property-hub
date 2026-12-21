
from rest_framework import serializers

from properties.models import Property
from .models import Enquiry


class EnquirySerializer(serializers.ModelSerializer):

    # Display property title in API responses.
    property_title = serializers.CharField(
        source="property.title",
        read_only=True
    )

    # Display sender information.
    sender_username = serializers.CharField(
        source="sender.username",
        read_only=True
    )

    sender_id = serializers.IntegerField(
        source="sender.id",
        read_only=True
    )

    # Accept property ID when creating an enquiry.
    property_id = serializers.PrimaryKeyRelatedField(
        source="property",
        queryset=Property.objects.all()
    )

    class Meta:
        model = Enquiry

        fields = [
            "id",
            "property_id",
            "property_title",
            "sender_id",
            "sender_username",
            "message",
            "status",
            "created_at",
            "updated_at",
        ]

        # Status is intentionally NOT read-only.
        # Property owners need to update it using PATCH.
        read_only_fields = [
            "id",
            "sender_id",
            "sender_username",
            "property_title",
            "created_at",
            "updated_at",
        ]

    def validate_message(self, value):

        message = value.strip()

        if len(message) < 10:
            raise serializers.ValidationError(
                "Enquiry must contain at least 10 characters."
            )

        if len(message) > 2000:
            raise serializers.ValidationError(
                "Enquiry cannot exceed 2000 characters."
            )

        return message

    def validate(self, attrs):

        property_obj = attrs.get("property")

        # Property must have an assigned owner.
        if property_obj and property_obj.owner_id is None:
            raise serializers.ValidationError({
                "property_id":
                    "This property does not have an assigned owner."
            })

        request = self.context.get("request")

        # Prevent users from enquiring about their own property.
        if (
            request
            and property_obj
            and property_obj.owner_id == request.user.id
        ):
            raise serializers.ValidationError({
                "property_id":
                    "You cannot enquire about your own property."
            })

        return attrs
