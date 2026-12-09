from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('events.urls')),
    re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]

if settings.DEBUG:
    assets_dir = settings.PROJECT_ROOT / 'frontend' / 'dist' / 'assets'
    if assets_dir.exists():
        urlpatterns += static('/assets/', document_root=assets_dir)
