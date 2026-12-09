from django.contrib import admin
from django.utils.html import format_html, format_html_join
from django.db.models import Count, Q
from .models import Event, Registration, StudentProfile, MissingEventRequest

@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'roll_number', 'branch', 'year', 'phone')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'roll_number', 'phone')
    list_filter = ('branch', 'year')

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'venue', 'image_preview')
    search_fields = ('title', 'venue')

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="width: 65px; height: 42px; object-fit: cover; border-radius: 4px;" />', obj.image.url)
        return "No Image"
    image_preview.short_description = "Poster"

@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'event', 'branch', 'year', 'user', 'registered_at')
    list_filter = ('event', 'branch', 'year')
    search_fields = ('name', 'email', 'phone', 'user__username')


@admin.register(MissingEventRequest)
class MissingEventRequestAdmin(admin.ModelAdmin):
    list_display = (
        'event_name',
        'demand_count_display',
        'category',
        'student_name',
        'email',
        'related_event',
        'status',
        'created_at'
    )
    list_editable = ('status',)
    list_filter = ('status', 'category', 'created_at')
    search_fields = ('event_name', 'student_name', 'email', 'related_event', 'reason')
    readonly_fields = ('created_at', 'demand_insights')
    ordering = ('-created_at',)
    change_list_template = "admin/events/missingeventrequest/change_list.html"

    fieldsets = (
        ("Student Details", {
            'fields': ('student_name', 'email')
        }),
        ("Requested Event Information", {
            'fields': ('event_name', 'related_event', 'category')
        }),
        ("Student Justification & Suggestions", {
            'fields': ('reason', 'additional_suggestions')
        }),
        ("Administration & Student Demand Insights", {
            'fields': ('status', 'demand_insights', 'created_at')
        }),
    )

    def demand_count_display(self, obj):
        # Calculate actual total requests for this specific event name
        count = MissingEventRequest.objects.filter(event_name__iexact=obj.event_name.strip()).count()
        if count > 5:
            badge_color = "#dc3545"  # High demand red
        elif count > 1:
            badge_color = "#fd7e14"  # Medium demand orange
        else:
            badge_color = "#0d6efd"  # Standard blue

        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 12px; font-weight: 600; font-size: 11px;">🔥 {} request{}</span>',
            badge_color,
            count,
            's' if count != 1 else ''
        )
    demand_count_display.short_description = "Student Demand"
    demand_count_display.admin_order_field = 'event_name'

    def demand_insights(self, obj):
        if not obj.pk:
            return "Save record first to see insights."
        normalized_name = obj.event_name.strip()
        all_matches = MissingEventRequest.objects.filter(event_name__iexact=normalized_name)
        count = all_matches.count()
        student_list_html = format_html_join(
            '',
            '<li>{} ({})</li>',
            ((req.student_name, req.email) for req in all_matches)
        )

        return format_html(
            '<div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px;">'
            '<strong>Total Demand for this Event:</strong> <span style="font-size: 16px; color: #0d6efd; font-weight: bold;">{} requests</span><br>'
            '<p style="margin-top: 8px; margin-bottom: 4px; font-weight: 600;">Students who requested this event:</p>'
            '<ul style="margin: 0; padding-left: 20px;">{}</ul>'
            '</div>',
            count,
            student_list_html
        )
    demand_insights.short_description = "Demand & Peer Requests"

    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}
        # Aggregate demand summary grouped by event_name and category
        demand_summary = (
            MissingEventRequest.objects.values('event_name', 'category')
            .annotate(
                total_requests=Count('id'),
                pending_count=Count('id', filter=Q(status='Pending')),
                planned_count=Count('id', filter=Q(status__in=['Planned', 'Added to Event Schedule']))
            )
            .order_by('-total_requests')[:10]
        )
        extra_context['demand_summary'] = demand_summary
        extra_context['total_missing_requests'] = MissingEventRequest.objects.count()
        return super().changelist_view(request, extra_context=extra_context)
