# Django admin and URL configuration imports.
from django.contrib import admin
from django.urls import path, include


# Main URL configuration for the entire PropertyHub backend.
urlpatterns = [

    # Django Admin Panel.
    path(
        "admin/",
        admin.site.urls
    ),

    # Property APIs.
    # Actual routes are defined in properties/urls.py.
    path(
        "api/properties/",
        include("properties.urls")
    ),

    # Authentication APIs.
    # Actual routes are defined in accounts/urls.py.
    path(
        "api/auth/",
        include("accounts.urls")
    ),
    #enquiries.urls
    path(
    "api/enquiries/",
    include("enquiries.urls")
    ),

]