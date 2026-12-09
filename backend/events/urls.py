from django.urls import path, re_path
from . import views
from . import api_views

urlpatterns = [
    # REST API endpoints for React Frontend
    path('api/csrf/', api_views.get_csrf_token, name='api_csrf'),
    path('api/auth/me/', api_views.current_user, name='api_current_user'),
    path('api/auth/login/', api_views.api_login, name='api_login'),
    path('api/auth/signup/', api_views.api_signup, name='api_signup'),
    path('api/auth/logout/', api_views.api_logout, name='api_logout'),
    path('api/events/', api_views.list_events, name='api_events'),
    path('api/events/<int:event_id>/', api_views.event_detail, name='api_event_detail'),
    path('api/events/<int:event_id>/register/', api_views.register_for_event, name='api_register_for_event'),
    path('api/dashboard/', api_views.student_dashboard, name='api_dashboard'),
    path('api/missing-events/', api_views.missing_events, name='api_missing_events'),
    path('api/form-metadata/', api_views.form_metadata, name='api_form_metadata'),

    # React App Catch-All route (SPA)
    path('', views.react_app, name='react_home'),
    re_path(r'^(?!api/|admin/|media/|assets/|static/).*$', views.react_app, name='react_spa'),
]
