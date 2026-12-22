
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
        "owner",
        "verification_status",
        "is_available",
        "created_at",
    )

    list_filter = (
        "property_type",
        "verification_status",
        "is_available",
        "city",
    )

    search_fields = (
        "title",
        "city",
        "address",
    )

    readonly_fields = (
        "created_at",
        "verified_at",
    )

    list_per_page = 20
