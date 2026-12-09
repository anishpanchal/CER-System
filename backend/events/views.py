import os
from django.conf import settings
from django.http import FileResponse, HttpResponse

def react_app(request, *args, **kwargs):
    """Serves the React single page application."""
    dist_index = settings.PROJECT_ROOT / 'frontend' / 'dist' / 'index.html'
    if os.path.exists(dist_index):
        return FileResponse(open(dist_index, 'rb'), content_type='text/html')
    return HttpResponse(
        "<html><body><h2>React build not found.</h2><p>Please run <code>npm run build</code> in the frontend folder.</p></body></html>",
        status=503,
        content_type='text/html'
    )
