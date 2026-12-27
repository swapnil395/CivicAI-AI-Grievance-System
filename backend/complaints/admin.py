from django.contrib import admin

from .models import Complaint, UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "role",
        "phone",
        "department",
        "created_at",
    )

    list_filter = (
        "role",
        "department",
    )

    search_fields = (
        "user__username",
        "user__email",
        "phone",
        "department",
    )


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):

    list_display = (
        "complaint_id",
        "category",
        "urgency",
        "status",
        "created_at",
    )

    list_filter = (
        "category",
        "urgency",
        "status",
    )

    search_fields = (
        "complaint_id",
        "text",
    )

    readonly_fields = (
        "complaint_id",
        "created_at",
        "updated_at",
    )