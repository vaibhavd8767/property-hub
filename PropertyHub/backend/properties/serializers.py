
from rest_framework import serializers
from .models import Property


class PropertySerializer(serializers.ModelSerializer):

    # Explicitly expose the owner's database ID in API responses.
    # This field is read-only; clients cannot assign another owner.
    owner_id = serializers.IntegerField(
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = Property
        fields = "__all__"

        # Users cannot change ownership or admin verification details
        # through the normal property create/update API.
        read_only_fields = [
            "id",
            "created_at",
            "owner",
            "owner_id",
            "verification_status",
            "verification_note",
            "verified_by",
            "verified_at",
        ]

    # A property must have a positive price.
    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Property price must be greater than zero."
            )
        return value

    # A property must have a positive area.
    def validate_area_sqft(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError(
                "Property area must be greater than zero."
            )
        return value
