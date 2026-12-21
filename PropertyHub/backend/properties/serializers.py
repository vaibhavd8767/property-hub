from rest_framework import serializers

from .models import Property


class PropertySerializer(serializers.ModelSerializer):

    # Owner ID is visible in API responses but cannot be
    # supplied or changed by users through the API.
    owner_id = serializers.IntegerField(
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = Property

        # Include all model fields in API responses.
        fields = "__all__"

        # These fields are managed by the backend.
        read_only_fields = [
            "id",
            "created_at",
            "owner",
            "owner_id",
        ]

    # Validate property price.
    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Price must be greater than zero."
            )

        return value

    # Validate property area.
    def validate_area_sqft(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError(
                "Area must be greater than zero."
            )

        return value