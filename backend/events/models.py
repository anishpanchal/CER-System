from django.db import models
from django.db.models import UniqueConstraint
from django.db.models.functions import Lower
from django.core.exceptions import ValidationError
from django.contrib.auth.models import User

class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    roll_number = models.CharField(max_length=50, blank=True, verbose_name="Roll Number / Enrollment No")
    phone = models.CharField(max_length=15, blank=True)
    branch = models.CharField(max_length=100, blank=True)
    year = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} ({self.roll_number or 'Student'})"


class Event(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    date = models.DateField()
    venue = models.CharField(max_length=200)
    image = models.ImageField(upload_to='events/', blank=True, null=True, verbose_name="Upload Image")

    class Meta:
        constraints = [
            UniqueConstraint(
                Lower('title'),
                'date',
                Lower('venue'),
                name='unique_event_title_date_venue',
            )
        ]

    def clean(self):
        super().clean()
        if self.title:
            self.title = self.title.strip()
        if self.venue:
            self.venue = self.venue.strip()

        if self.title and self.date and self.venue:
            qs = Event.objects.filter(
                title__iexact=self.title,
                date=self.date,
                venue__iexact=self.venue,
            )
            if self.pk:
                qs = qs.exclude(pk=self.pk)
            if qs.exists():
                raise ValidationError(
                    "An event with the same title, date, and venue already exists."
                )

    def __str__(self):
        return self.title

    @property
    def image_url_or_default(self):
        if self.image:
            return self.image.url
        return "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80"


class Registration(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='registrations')
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='registrations')
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=15)
    branch = models.CharField(max_length=100)
    year = models.IntegerField()
    registered_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.event.title}"



CATEGORY_CHOICES = [
    ('Sports', 'Sports'),
    ('Gaming', 'Gaming'),
    ('Technical', 'Technical'),
    ('Cultural', 'Cultural'),
    ('Music and Entertainment', 'Music and Entertainment'),
    ('Other', 'Other'),
]

YEAR_CHOICES = [
    (1, '1st Year'),
    (2, '2nd Year'),
    (3, '3rd Year'),
    (4, '4th Year'),
]

BRANCH_CHOICES = [
    'Computer Science & Engineering',
    'Artificial Intelligence & Machine Learning',
    'Artificial Intelligence & Data Science',
    'Information Technology',
    'Electronics & Communication',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Management Studies (MBA/BBA)',
    'Applied Sciences',
    'Other',
]

STATUS_CHOICES = [
    ('Pending', 'Pending'),
    ('Under Review', 'Under Review'),
    ('Planned', 'Planned'),
    ('Added to Event Schedule', 'Added to Event Schedule'),
    ('Rejected', 'Rejected'),
]

class MissingEventRequest(models.Model):
    student_name = models.CharField(max_length=150, verbose_name="Student Name")
    email = models.EmailField(verbose_name="College Email")
    event_name = models.CharField(max_length=200, verbose_name="Event or Competition Name")
    related_event = models.CharField(
        max_length=200,
        blank=True,
        null=True,
        verbose_name="Related College Fest or Event"
    )
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, verbose_name="Event Category")
    reason = models.TextField(verbose_name="Why do you want this event?")
    additional_suggestions = models.TextField(
        blank=True,
        null=True,
        verbose_name="Additional Suggestions"
    )
    status = models.CharField(
        max_length=50,
        choices=STATUS_CHOICES,
        default='Pending',
        verbose_name="Review Status"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Requested On")

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Missing Event Request"
        verbose_name_plural = "Missing Event Requests"

    def __str__(self):
        return f"{self.event_name} (Requested by {self.student_name})"
