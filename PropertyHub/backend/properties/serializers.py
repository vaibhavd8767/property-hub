
from rest_framework import serializers
from .models import Property


class PropertySerializer(serializers.ModelSerializer):

    class Meta:
        model = Property
        fields = "__all__"

        # These fields cannot be changed by ordinary users.
        read_only_fields = [
            "id",
            "created_at",
            "owner",
            "verification_status",
            "verification_note",
            "verified_by",
            "verified_at",
        ]

    # Validate property price.
    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Property price must be greater than zero."
            )
        return value

    # Validate property area.
    def validate_area_sqft(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Property area must be greater than zero."
            )
        return value
