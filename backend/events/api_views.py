from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import transaction
from django.db.models import Count
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import (
    BRANCH_CHOICES,
    CATEGORY_CHOICES,
    YEAR_CHOICES,
    Event,
    MissingEventRequest,
    Registration,
    StudentProfile,
)


VALID_CATEGORIES = {choice[0] for choice in CATEGORY_CHOICES}
VALID_YEARS = {choice[0] for choice in YEAR_CHOICES}


def get_user_profile_data(user):
    try:
        profile = user.student_profile
        profile_data = {
            'roll_number': profile.roll_number,
            'branch': profile.branch,
            'year': profile.year,
            'phone': profile.phone,
        }
    except StudentProfile.DoesNotExist:
        profile_data = None

    return {
        'id': user.id,
        'username': user.username,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'email': user.email,
        'is_staff': user.is_staff,
        'profile': profile_data,
    }


def _parse_valid_year(raw_year):
    """Parse and validate academic year (1-4)."""
    try:
        year_int = int(raw_year)
    except (TypeError, ValueError):
        return None
    return year_int if year_int in VALID_YEARS else None


def _validate_email_address(email):
    try:
        validate_email(email)
        return True
    except ValidationError:
        return False


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def get_csrf_token(request):
    """Returns CSRF token and sets the csrf cookie."""
    token = get_token(request)
    return Response({'csrfToken': token})


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def current_user(request):
    if request.user.is_authenticated:
        return Response({
            'authenticated': True,
            'user': get_user_profile_data(request.user)
        })
    return Response({
        'authenticated': False,
        'user': None
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def api_login(request):
    data = request.data
    username = str(data.get('username', '')).strip()
    password = str(data.get('password', ''))

    if not username or not password:
        return Response({'error': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, username=username, password=password)
    if user is not None:
        login(request, user)
        return Response({
            'message': f"Welcome back, {user.first_name or user.username}!",
            'user': get_user_profile_data(user)
        })
    return Response({'error': 'Invalid username or password.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_signup(request):
    data = request.data
    username = str(data.get('username', '')).strip()
    email = str(data.get('email', '')).strip()
    first_name = str(data.get('first_name', '')).strip()
    last_name = str(data.get('last_name', '')).strip()
    password = str(data.get('password', ''))
    confirm_password = str(data.get('confirm_password', ''))
    roll_number = str(data.get('roll_number', '')).strip()
    branch = str(data.get('branch', '')).strip()
    raw_year = data.get('year')
    phone = str(data.get('phone', '')).strip()

    if not username or not email or not password or not first_name:
        return Response({'error': 'Please fill all required identification fields.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(username) > 150:
        return Response({'error': 'Username must be 150 characters or fewer.'}, status=status.HTTP_400_BAD_REQUEST)

    if not _validate_email_address(email):
        return Response({'error': 'Please enter a valid email address.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(password) < 6:
        return Response({'error': 'Password must be at least 6 characters long.'}, status=status.HTTP_400_BAD_REQUEST)

    if password != confirm_password:
        return Response({'error': 'Passwords do not match.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(roll_number) > 50 or len(branch) > 100 or len(phone) > 15:
        return Response({'error': 'One or more profile fields exceed the maximum allowed length.'}, status=status.HTTP_400_BAD_REQUEST)

    year_val = None
    if raw_year not in (None, ''):
        year_val = _parse_valid_year(raw_year)
        if year_val is None:
            return Response({'error': 'Year of study must be between 1 and 4.'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username__iexact=username).exists():
        return Response({'error': 'Username is already taken. Please choose another.'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(email__iexact=email).exists():
        return Response({'error': 'An account with this email already exists.'}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name
        )

        StudentProfile.objects.create(
            user=user,
            roll_number=roll_number,
            branch=branch,
            year=year_val,
            phone=phone
        )

    login(request, user)
    return Response({
        'message': f"Welcome {first_name}! Your student account has been created successfully.",
        'user': get_user_profile_data(user)
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_logout(request):
    logout(request)
    return Response({'message': 'Logged out successfully.'})


@api_view(['GET'])
@permission_classes([AllowAny])
def list_events(request):
    events = Event.objects.all().order_by('date')
    registered_ids = set()
    if request.user.is_authenticated:
        registered_ids = set(
            Registration.objects.filter(user=request.user).values_list('event_id', flat=True)
        )

    results = []
    for ev in events:
        results.append({
            'id': ev.id,
            'title': ev.title,
            'description': ev.description,
            'date': ev.date.strftime('%Y-%m-%d'),
            'date_display': ev.date.strftime('%b %d, %Y'),
            'date_full': ev.date.strftime('%A, %B %d, %Y'),
            'venue': ev.venue,
            'image_url': ev.image_url_or_default,
            'is_registered': ev.id in registered_ids
        })

    return Response({
        'events': results,
        'count': len(results),
        'registered_event_ids': list(registered_ids)
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def event_detail(request, event_id):
    try:
        ev = Event.objects.get(id=event_id)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found.'}, status=status.HTTP_404_NOT_FOUND)

    is_registered = False
    if request.user.is_authenticated:
        is_registered = Registration.objects.filter(user=request.user, event=ev).exists()

    return Response({
        'id': ev.id,
        'title': ev.title,
        'description': ev.description,
        'date': ev.date.strftime('%Y-%m-%d'),
        'date_display': ev.date.strftime('%b %d, %Y'),
        'date_full': ev.date.strftime('%A, %B %d, %Y'),
        'venue': ev.venue,
        'image_url': ev.image_url_or_default,
        'is_registered': is_registered
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def register_for_event(request, event_id):
    try:
        ev = Event.objects.get(id=event_id)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.user.is_authenticated:
        if Registration.objects.filter(user=request.user, event=ev).exists():
            return Response({
                'error': f'You are already registered for {ev.title}. Check your pass in your dashboard!'
            }, status=status.HTTP_400_BAD_REQUEST)

    data = request.data
    name = str(data.get('name', '')).strip()
    email = str(data.get('email', '')).strip()
    phone = str(data.get('phone', '')).strip()
    branch = str(data.get('branch', '')).strip()
    raw_year = data.get('year')

    if not name or not email or not phone or not branch or raw_year in (None, ''):
        return Response({'error': 'All fields are required.'}, status=status.HTTP_400_BAD_REQUEST)

    if not _validate_email_address(email):
        return Response({'error': 'Please enter a valid email address.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(name) > 100 or len(phone) > 15 or len(branch) > 100:
        return Response({'error': 'Input exceeds maximum allowed character length (phone max 15 chars).'}, status=status.HTTP_400_BAD_REQUEST)

    year_val = _parse_valid_year(raw_year)
    if year_val is None:
        return Response({'error': 'Please select a valid year of study (1-4).'}, status=status.HTTP_400_BAD_REQUEST)

    if not request.user.is_authenticated and Registration.objects.filter(event=ev, email__iexact=email).exists():
        return Response({
            'error': f'This email is already registered for {ev.title}.'
        }, status=status.HTTP_400_BAD_REQUEST)

    reg = Registration.objects.create(
        event=ev,
        name=name,
        email=email,
        phone=phone,
        branch=branch,
        year=year_val,
        user=request.user if request.user.is_authenticated else None
    )

    return Response({
        'message': f"🎉 Successfully registered for {ev.title}!",
        'registration': {
            'id': reg.id,
            'pass_code': f"PASS-{reg.id:04d}",
            'event_id': ev.id,
            'event_title': ev.title,
            'name': reg.name,
            'email': reg.email,
            'phone': reg.phone,
            'branch': reg.branch,
            'year': reg.year,
            'registered_at': reg.registered_at.strftime('%d %b %Y, %I:%M %p')
        }
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def student_dashboard(request):
    profile_data = None
    try:
        profile = request.user.student_profile
        profile_data = {
            'roll_number': profile.roll_number,
            'branch': profile.branch,
            'year': profile.year,
            'phone': profile.phone
        }
    except StudentProfile.DoesNotExist:
        pass

    registrations = Registration.objects.filter(user=request.user).select_related('event').order_by('-registered_at')
    reg_list = []
    for r in registrations:
        reg_list.append({
            'id': r.id,
            'pass_code': f"PASS-{r.id:04d}",
            'event': {
                'id': r.event.id,
                'title': r.event.title,
                'date': r.event.date.strftime('%Y-%m-%d'),
                'date_display': r.event.date.strftime('%b %d, %Y'),
                'venue': r.event.venue,
                'image_url': r.event.image_url_or_default,
            },
            'name': r.name,
            'email': r.email,
            'phone': r.phone,
            'branch': r.branch,
            'year': r.year,
            'registered_at': r.registered_at.strftime('%d %b %Y, %I:%M %p'),
        })

    return Response({
        'user': {
            'username': request.user.username,
            'full_name': request.user.get_full_name() or request.user.username,
            'first_name': request.user.first_name,
            'last_name': request.user.last_name,
            'email': request.user.email,
        },
        'profile': profile_data,
        'registrations': reg_list,
        'total_registrations': len(reg_list)
    })


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def missing_events(request):
    if request.method == 'GET':
        top_demanded = list(
            MissingEventRequest.objects.values('event_name', 'category')
            .annotate(total_requests=Count('id'))
            .order_by('-total_requests')[:6]
        )
        active_events = [
            {'id': ev.id, 'title': ev.title, 'date': ev.date.strftime('%b %d, %Y'), 'venue': ev.venue}
            for ev in Event.objects.all().order_by('-date')[:6]
        ]
        categories = [choice[0] for choice in CATEGORY_CHOICES]
        return Response({
            'top_demanded': top_demanded,
            'active_events': active_events,
            'categories': categories,
        })

    data = request.data
    student_name = str(data.get('student_name', '')).strip()
    email = str(data.get('email', '')).strip()
    event_name = str(data.get('event_name', '')).strip()
    related_event = str(data.get('related_event', '')).strip()
    category = str(data.get('category', '')).strip()
    reason = str(data.get('reason', '')).strip()
    additional_suggestions = str(data.get('additional_suggestions', '')).strip()

    if not student_name or not email or not event_name or not category or not reason:
        return Response({'error': 'Please complete all required fields.'}, status=status.HTTP_400_BAD_REQUEST)

    if not _validate_email_address(email):
        return Response({'error': 'Please enter a valid college email address.'}, status=status.HTTP_400_BAD_REQUEST)

    if category not in VALID_CATEGORIES:
        return Response({'error': 'Please select a valid event category.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(student_name) > 150 or len(event_name) > 200 or len(related_event) > 200:
        return Response({'error': 'Input exceeds maximum allowed character length.'}, status=status.HTTP_400_BAD_REQUEST)

    missing_req = MissingEventRequest.objects.create(
        student_name=student_name,
        email=email,
        event_name=event_name,
        related_event=related_event or None,
        category=category,
        reason=reason,
        additional_suggestions=additional_suggestions or None
    )

    return Response({
        'message': 'Thank you! Your event proposal has been submitted to the college administration.',
        'request_id': missing_req.id
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([AllowAny])
def form_metadata(request):
    """Returns branches, years, and categories for frontend forms."""
    return Response({
        'branches': BRANCH_CHOICES,
        'years': [{'value': c[0], 'label': c[1]} for c in YEAR_CHOICES],
        'categories': [c[0] for c in CATEGORY_CHOICES]
    })
