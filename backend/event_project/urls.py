import os
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('events.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    assets_dir = settings.PROJECT_ROOT / 'frontend' / 'dist' / 'assets'
    if assets_dir.exists():
        urlpatterns += static('/assets/', document_root=assets_dir)
