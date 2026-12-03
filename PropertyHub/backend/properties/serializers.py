from rest_framework import serializers
from .models import Property


class PropertySerializer(serializers.ModelSerializer):

    class Meta:
        model = Property
        fields = '__all__'

    def validate_title(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Property title cannot be empty."
            )

        if len(value.strip()) < 3:
            raise serializers.ValidationError(
                "Property title must contain at least 3 characters."
            )

        return value.strip()