from django.contrib import admin
from .models import Property


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "title",
        "property_type",
        "city",
        "price",
        "is_available",
    )

    list_filter = (
        "property_type",
        "city",
        "is_available",
    )

    search_fields = (
        "title",
        "city",
        "address",
    )