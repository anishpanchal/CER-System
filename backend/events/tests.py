import json
import datetime
from django.test import TestCase, Client
from django.contrib.auth.models import User
from events.models import Event, Registration, StudentProfile, MissingEventRequest

class CollegeEventSystemTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.event1 = Event.objects.create(
            title="AI Hackathon 2026",
            description="Compete in building cutting-edge AI models.",
            date=datetime.date.today() + datetime.timedelta(days=10),
            venue="Tech Auditorium Hall A"
        )
        self.event2 = Event.objects.create(
            title="Inter-College Football Cup",
            description="Annual campus sports tournament.",
            date=datetime.date.today() + datetime.timedelta(days=20),
            venue="Main Sports Ground"
        )

        self.student_user = User.objects.create_user(
            username="student_john",
            email="john@college.edu",
            password="secretpassword123",
            first_name="John",
            last_name="Doe"
        )
        self.student_profile = StudentProfile.objects.create(
            user=self.student_user,
            roll_number="0827CS231045",
            branch="Computer Science & Engineering",
            year=3,
            phone="9876543210"
        )

    # ------------------ Auth Tests ------------------
    def test_csrf_endpoint(self):
        response = self.client.get('/api/csrf/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('csrfToken', response.json())

    def test_current_user_unauthenticated(self):
        response = self.client.get('/api/auth/me/')
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()['authenticated'])
        self.assertIsNone(response.json()['user'])

    def test_student_login_success(self):
        payload = {
            'username': 'student_john',
            'password': 'secretpassword123'
        }
        response = self.client.post('/api/auth/login/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('user', data)
        self.assertEqual(data['user']['username'], 'student_john')
        self.assertEqual(data['user']['profile']['roll_number'], '0827CS231045')

    def test_student_login_failure(self):
        payload = {
            'username': 'student_john',
            'password': 'wrongpassword'
        }
        response = self.client.post('/api/auth/login/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('error', response.json())

    def test_student_signup_success(self):
        payload = {
            'username': 'new_student',
            'email': 'newstudent@college.edu',
            'password': 'mypassword123',
            'confirm_password': 'mypassword123',
            'first_name': 'Alice',
            'last_name': 'Smith',
            'roll_number': '0827IT231099',
            'branch': 'Information Technology',
            'year': 2,
            'phone': '9123456780'
        }
        response = self.client.post('/api/auth/signup/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 201)
        self.assertTrue(User.objects.filter(username='new_student').exists())
        self.assertTrue(StudentProfile.objects.filter(roll_number='0827IT231099').exists())

    def test_student_signup_password_mismatch(self):
        payload = {
            'username': 'mismatch_student',
            'email': 'mismatch@college.edu',
            'password': 'password1',
            'confirm_password': 'password2',
            'first_name': 'Bob',
            'last_name': 'Smith',
            'roll_number': '0827CS231002',
            'branch': 'Computer Science & Engineering',
            'year': 1,
            'phone': '9123456781'
        }
        response = self.client.post('/api/auth/signup/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('Passwords do not match', response.json()['error'])

    def test_student_signup_duplicate_username(self):
        payload = {
            'username': 'student_john',
            'email': 'another@college.edu',
            'password': 'password123',
            'confirm_password': 'password123',
            'first_name': 'John',
            'last_name': 'Doe',
            'roll_number': '0827CS231003',
            'branch': 'Computer Science & Engineering',
            'year': 1,
            'phone': '9123456782'
        }
        response = self.client.post('/api/auth/signup/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('already taken', response.json()['error'])

    def test_student_logout(self):
        self.client.force_login(self.student_user)
        response = self.client.post('/api/auth/logout/')
        self.assertEqual(response.status_code, 200)

        me_res = self.client.get('/api/auth/me/')
        self.assertFalse(me_res.json()['authenticated'])

    # ------------------ Events API Tests ------------------
    def test_list_events(self):
        response = self.client.get('/api/events/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('events', data)
        self.assertGreaterEqual(data['count'], 2)

    def test_event_detail_success(self):
        response = self.client.get(f'/api/events/{self.event1.id}/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['title'], 'AI Hackathon 2026')

    def test_event_detail_not_found(self):
        response = self.client.get('/api/events/999999/')
        self.assertEqual(response.status_code, 404)

    def test_register_for_event_authenticated(self):
        self.client.force_login(self.student_user)
        payload = {
            'name': 'John Doe',
            'email': 'john@college.edu',
            'phone': '9876543210',
            'branch': 'Computer Science & Engineering',
            'year': 3
        }
        response = self.client.post(f'/api/events/{self.event1.id}/register/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertIn('registration', data)
        self.assertIn('PASS-', data['registration']['pass_code'])

        # Check duplicate registration prevention
        dup_res = self.client.post(f'/api/events/{self.event1.id}/register/', json.dumps(payload), content_type='application/json')
        self.assertEqual(dup_res.status_code, 400)
        self.assertIn('already registered', dup_res.json()['error'])

    def test_register_for_event_missing_fields(self):
        payload = {
            'name': 'Incomplete User'
        }
        response = self.client.post(f'/api/events/{self.event1.id}/register/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)

    # ------------------ Dashboard Tests ------------------
    def test_student_dashboard_authenticated(self):
        # Register for event1 first
        Registration.objects.create(
            user=self.student_user,
            event=self.event1,
            name="John Doe",
            email="john@college.edu",
            phone="9876543210",
            branch="Computer Science & Engineering",
            year=3
        )

        self.client.force_login(self.student_user)
        response = self.client.get('/api/dashboard/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['total_registrations'], 1)
        self.assertEqual(data['registrations'][0]['event']['title'], 'AI Hackathon 2026')
        self.assertEqual(data['profile']['roll_number'], '0827CS231045')

    def test_student_dashboard_unauthenticated(self):
        response = self.client.get('/api/dashboard/')
        self.assertEqual(response.status_code, 403)

    # ------------------ Missing Events Tests ------------------
    def test_missing_events_get(self):
        MissingEventRequest.objects.create(
            student_name="Test Student",
            email="test@college.edu",
            event_name="RoboWars",
            category="Technical",
            reason="We want robotics competitions."
        )
        response = self.client.get('/api/missing-events/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('top_demanded', data)
        self.assertIn('categories', data)
        self.assertIn('active_events', data)

    def test_missing_events_post_success(self):
        payload = {
            'student_name': 'Sarah Connor',
            'email': 'sarah@college.edu',
            'event_name': 'Drone Racing',
            'related_event': 'TechFest',
            'category': 'Technical',
            'reason': 'Fast emerging sport and great fun for engineers.',
            'additional_suggestions': 'Outdoor obstacle course'
        }
        response = self.client.post('/api/missing-events/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 201)
        self.assertTrue(MissingEventRequest.objects.filter(event_name='Drone Racing').exists())

    def test_missing_events_post_missing_fields(self):
        payload = {
            'student_name': 'Incomplete'
        }
        response = self.client.post('/api/missing-events/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)

    # ------------------ Form Metadata Tests ------------------
    def test_form_metadata(self):
        response = self.client.get('/api/form-metadata/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('branches', data)
        self.assertIn('years', data)
        self.assertIn('categories', data)

    # ------------------ React SPA Serving Tests ------------------
    def test_react_spa_root(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'text/html')

    def test_react_spa_client_routes(self):
        # Route should serve the React SPA index.html so React Router takes over
        for path in ['/dashboard', '/login', '/signup', '/request-missing-event']:
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response['Content-Type'], 'text/html')

    # ------------------ Validation & Security Regression Tests ------------------
    def test_student_signup_validation_and_atomicity(self):
        # Invalid year should return 400 and not leave an orphaned User
        payload = {
            'username': 'bad_year_user',
            'email': 'badyear@college.edu',
            'password': 'password123',
            'confirm_password': 'password123',
            'first_name': 'Bad',
            'last_name': 'Year',
            'roll_number': '0827CS231099',
            'branch': 'Computer Science & Engineering',
            'year': 'third',
            'phone': '9876543210'
        }
        response = self.client.post('/api/auth/signup/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(username='bad_year_user').exists())

        # Invalid email
        payload['year'] = 3
        payload['email'] = 'not-an-email'
        response = self.client.post('/api/auth/signup/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)

        # Too-short password
        payload['email'] = 'valid@college.edu'
        payload['password'] = '123'
        payload['confirm_password'] = '123'
        response = self.client.post('/api/auth/signup/', json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)

    def test_register_validation_and_unauth_duplicate_prevention(self):
        # Invalid year
        res = self.client.post(f'/api/events/{self.event1.id}/register/', json.dumps({
            'name': 'Guest User',
            'email': 'guest@college.edu',
            'phone': '9876543210',
            'branch': 'Computer Science & Engineering',
            'year': 'invalid'
        }), content_type='application/json')
        self.assertEqual(res.status_code, 400)

        # Oversized phone (> 15 chars)
        res = self.client.post(f'/api/events/{self.event1.id}/register/', json.dumps({
            'name': 'Guest User',
            'email': 'guest@college.edu',
            'phone': '12345678901234567890',
            'branch': 'Computer Science & Engineering',
            'year': 2
        }), content_type='application/json')
        self.assertEqual(res.status_code, 400)

        # Valid unauthenticated registration
        valid_payload = {
            'name': 'Guest User',
            'email': 'guest@college.edu',
            'phone': '9876543210',
            'branch': 'Computer Science & Engineering',
            'year': 2
        }
        res = self.client.post(f'/api/events/{self.event1.id}/register/', json.dumps(valid_payload), content_type='application/json')
        self.assertEqual(res.status_code, 201)

        # Duplicate email for same event should be blocked
        dup = self.client.post(f'/api/events/{self.event1.id}/register/', json.dumps(valid_payload), content_type='application/json')
        self.assertEqual(dup.status_code, 400)
        self.assertIn('already registered', dup.json()['error'])

    def test_missing_event_validation_and_admin_insights_escaping(self):
        # Invalid category
        res = self.client.post('/api/missing-events/', json.dumps({
            'student_name': 'Alice',
            'email': 'alice@college.edu',
            'event_name': 'Chess',
            'category': 'NonExistentCategory',
            'reason': 'Fun game'
        }), content_type='application/json')
        self.assertEqual(res.status_code, 400)

        # XSS + curly braces in student_name must be escaped safely in admin demand_insights
        from django.contrib.admin.sites import AdminSite
        from events.admin import MissingEventRequestAdmin

        req = MissingEventRequest.objects.create(
            student_name='<script>alert(1)</script> {test}',
            email='xss@college.edu',
            event_name='Chess Tournament',
            category='Other',
            reason='Testing escaping'
        )
        admin_instance = MissingEventRequestAdmin(MissingEventRequest, AdminSite())
        rendered = admin_instance.demand_insights(req)
        self.assertNotIn('<script>', rendered)
        self.assertIn('&lt;script&gt;', rendered)
        self.assertIn('{test}', rendered)

    def test_duplicate_event_prevented(self):
        from django.core.exceptions import ValidationError
        from django.db import IntegrityError, transaction

        dup = Event(
            title="ai hackathon 2026",
            description="Duplicate event attempt",
            date=self.event1.date,
            venue="tech auditorium hall a"
        )
        with self.assertRaises(ValidationError):
            dup.full_clean()

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                dup.save()
