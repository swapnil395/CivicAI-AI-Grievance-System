from django.contrib.auth.models import User
from django.db import transaction
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Complaint, UserProfile


class ComplaintSerializer(serializers.ModelSerializer):

    assigned_to_username = serializers.CharField(
        source="assigned_to.username",
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = Complaint

        fields = [
            "complaint_id",
            "user",
            "text",
            "image",
            "category",
            "urgency",
            "status",
            "feedback",
            "created_at",
            "updated_at",

            # Staff assignment
            "assigned_to",
            "assigned_to_username",
            "assigned_at",
            "staff_remarks",

            # AI analysis
            "ai_category",
            "ai_urgency",
            "ai_department",
            "ai_summary",
            "ai_explanation",
            "ai_analysis_status",
            "ai_analyzed_at",
        ]

        read_only_fields = [
            "complaint_id",
            "user",
            "status",
            "feedback",
            "created_at",
            "updated_at",
            "assigned_to",
            "assigned_to_username",
            "assigned_at",
            "staff_remarks",

            "ai_category",
            "ai_urgency",
            "ai_department",
            "ai_summary",
            "ai_explanation",
            "ai_analysis_status",
            "ai_analyzed_at",
        ]


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    password2 = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User

        fields = [
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "password2",
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({
                "password": "Passwords do not match."
            })

        validate_password(attrs["password"])

        return attrs

    def create(self, validated_data):
        validated_data.pop("password2")
        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        UserProfile.objects.create(
            user=user,
            role="citizen"
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):

    role = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "phone",
            "department",
            "is_active",
        ]

    def get_role(self, obj):
        profile = getattr(obj, "profile", None)

        if profile:
            return profile.role

        return "admin" if obj.is_superuser else "citizen"

    def get_phone(self, obj):
        profile = getattr(obj, "profile", None)
        return profile.phone if profile else ""

    def get_department(self, obj):
        profile = getattr(obj, "profile", None)
        return profile.department if profile else ""
    
class StaffComplaintUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = Complaint
        fields = [
            "complaint_id",
            "status",
            "staff_remarks",
            "updated_at",
        ]

        read_only_fields = [
            "complaint_id",
            "updated_at",
        ]


class StaffComplaintSerializer(serializers.ModelSerializer):

    class Meta:
        model = Complaint

        fields = [
            "complaint_id",
            "text",
            "image",
            "category",
            "urgency",
            "status",
            "created_at",
            "updated_at",
            "assigned_at",
            "staff_remarks",
            "ai_category",
            "ai_urgency",
            "ai_department",
            "ai_summary",
            "ai_explanation",
            "ai_analysis_status",
            "ai_analyzed_at",
        ]

        read_only_fields = [
            "complaint_id",
            "text",
            "image",
            "category",
            "urgency",
            "created_at",
            "updated_at",
            "assigned_at",
            "ai_category",
            "ai_urgency",
            "ai_department",
            "ai_summary",
            "ai_explanation",
            "ai_analysis_status",
            "ai_analyzed_at",
        ]


# ==========================================
# ADMIN STAFF CREATION
# ==========================================

class AdminStaffCreateSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    phone = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=15
    )

    department = serializers.CharField(
        required=True,
        max_length=100
    )

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "phone",
            "department",
        ]

        read_only_fields = ["id"]

    def validate_email(self, value):

        if User.objects.filter(
            email__iexact=value
        ).exists():

            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    def validate_password(self, value):

        validate_password(value)
        return value

    @transaction.atomic
    def create(self, validated_data):

        password = validated_data.pop("password")
        phone = validated_data.pop("phone", "")
        department = validated_data.pop("department")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        UserProfile.objects.create(
            user=user,
            role="staff",
            phone=phone,
            department=department
        )

        return user


# ==========================================
# ADMIN STAFF UPDATE
# ==========================================

class AdminStaffUpdateSerializer(serializers.ModelSerializer):

    phone = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=15
    )

    department = serializers.CharField(
        required=False,
        max_length=100
    )

    is_active = serializers.BooleanField(
        required=False
    )

    class Meta:
        model = User

        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone",
            "department",
            "is_active",
        ]

        read_only_fields = ["id"]

    def validate_email(self, value):

        existing = User.objects.filter(
            email__iexact=value
        ).exclude(
            id=self.instance.id
        )

        if existing.exists():

            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    @transaction.atomic
    def update(self, instance, validated_data):

        phone = validated_data.pop("phone", None)
        department = validated_data.pop("department", None)

        # Update Django user details.
        for field, value in validated_data.items():
            setattr(instance, field, value)

        instance.save()

        # Update existing staff profile.
        profile = UserProfile.objects.get(
            user=instance,
            role="staff"
        )

        if phone is not None:
            profile.phone = phone

        if department is not None:
            profile.department = department

        profile.save()

        return instance



# ==========================================
# ADMIN COMPLAINT STATUS UPDATE
# ==========================================

class AdminComplaintStatusSerializer(serializers.ModelSerializer):

    class Meta:
        model = Complaint

        fields = [
            "complaint_id",
            "status",
            "updated_at",
        ]

        read_only_fields = [
            "complaint_id",
            "updated_at",
        ]
