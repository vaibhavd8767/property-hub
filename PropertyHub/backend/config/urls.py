
from django.contrib import admin
from django.urls import path, include


urlpatterns = [
    path('admin/', admin.site.urls),

    # Property APIs (existing)
    path(
        'api/properties/',
        include('properties.urls')
    ),

    # Authentication APIs (new)
    path(
        'api/auth/',
        include('accounts.urls')
    ),
]
