
from django.db import models
from django.contrib.auth.models import User
import uuid


class UserProfile(models.Model):

    ROLE_CHOICES = [
        ("citizen", "Citizen"),
        ("staff", "Department Staff"),
        ("admin", "Administrator"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default="citizen"
    )

    phone = models.CharField(
        max_length=15,
        blank=True
    )

    department = models.CharField(
        max_length=100,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.role}"


class Complaint(models.Model):

    CATEGORY_CHOICES = [
        ("Water", "Water"),
        ("Roads", "Roads"),
        ("Electricity", "Electricity"),
        ("Other", "Other"),
    ]

    URGENCY_CHOICES = [
        ("Low", "Low"),
        ("Medium", "Medium"),
        ("High", "High"),
    ]

    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("In Progress", "In Progress"),
        ("Resolved", "Resolved"),
    ]

    complaint_id = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True
    )

    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="complaints"
    )

    # Staff assignment
    assigned_to = models.ForeignKey(
    User,
    on_delete=models.SET_NULL,
    null=True,
    blank=True,
    related_name="assigned_complaints"
    )

    assigned_at = models.DateTimeField(
    null=True,
    blank=True
    )

# Staff remarks
    staff_remarks = models.TextField(
    blank=True
    )

    text = models.TextField()

    image = models.ImageField(
        upload_to="complaints/",
        blank=True,
        null=True
    )

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default="Other"
    )

    urgency = models.CharField(
        max_length=20,
        choices=URGENCY_CHOICES,
        default="Medium"
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="Pending"
    )

    feedback = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    # AI analysis fields

    ai_category = models.CharField(
        max_length=50,
        blank=True
    )

    ai_urgency = models.CharField(
        max_length=20,
        blank=True
    )

    ai_department = models.CharField(
        max_length=100,
        blank=True
    )

    ai_summary = models.TextField(
        blank=True
    )

    ai_explanation = models.TextField(
        blank=True
    )

    ai_analysis_status = models.CharField(
        max_length=20,
        choices=[
            ("Pending", "Pending"),
            ("Completed", "Completed"),
            ("Failed", "Failed"),
        ],
        default="Pending"
    )

    ai_analyzed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    def __str__(self):
        return str(self.complaint_id)
