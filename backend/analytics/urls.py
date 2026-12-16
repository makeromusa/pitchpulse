"""URL routing for analytics API endpoints."""
from django.urls import path

from .views import football_view, health_view, highlights_view, wrapped_view

urlpatterns = [
    path("health/", health_view, name="api-health"),
    path("football/", football_view, name="api-football"),
    path("wrapped/", wrapped_view, name="api-wrapped"),
    path("highlights/", highlights_view, name="api-highlights"),
]
