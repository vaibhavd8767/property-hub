from rest_framework import serializers
from .models import Property


class PropertySerializer(serializers.ModelSerializer):

    owner_id = serializers.IntegerField(
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = Property
        fields = "__all__"
        read_only_fields = [
            "id",
            "created_at",
            "owner",
            "owner_id",
        ]

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Price must be greater than zero."
            )
        return value

    def validate_area_sqft(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError(
                "Area must be greater than zero."
            )
        return value