
from django.contrib import admin
from .models import Enquiry

@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):

    list_display = [
        "id",
        "property",
        "sender",
        "status",
        "created_at",
    ]

    list_filter = [
        "status",
        "created_at",
    ]

    search_fields = [
        "property__title",
        "sender__username",
        "message",
    ]

    readonly_fields = [
        "created_at",
        "updated_at",
    ]