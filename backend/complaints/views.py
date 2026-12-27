
from django.contrib.auth.models import User
import logging

from django.utils import timezone
from django.contrib.auth import authenticate

from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    BasePermission,
)
from rest_framework.authtoken.models import Token

from .models import Complaint, UserProfile
from .serializers import (
    ComplaintSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    StaffComplaintSerializer,
    AdminStaffCreateSerializer,
    AdminStaffUpdateSerializer,
    AdminComplaintStatusSerializer,
)

from .ai_service import analyze_complaint


logger = logging.getLogger(__name__)


# ==========================================
# STAFF PERMISSION
# ==========================================

class IsStaffUser(BasePermission):
    """
    Allows access only to authenticated users
    whose profile role is staff.
    """

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        profile = UserProfile.objects.filter(
            user=request.user
        ).first()

        return (
            profile is not None
            and profile.role == "staff"
        )


# ==========================================
# ADMIN PERMISSION
# ==========================================

class IsAdminUser(BasePermission):

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        profile = UserProfile.objects.filter(
            user=request.user
        ).first()

        return (
            request.user.is_superuser
            or (
                profile is not None
                and profile.role == "admin"
            )
        )


# ==========================================
# CITIZEN COMPLAINT MANAGEMENT
# ==========================================

class ComplaintViewSet(viewsets.ModelViewSet):

    serializer_class = ComplaintSerializer
    permission_classes = [IsAuthenticated]

    # Citizens can only view and submit complaints.
    http_method_names = [
        "get",
        "post",
        "head",
        "options",
    ]

    def get_queryset(self):

        return Complaint.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):

        # Save complaint under logged-in citizen.
        complaint = serializer.save(
            user=self.request.user
        )

        # Perform Gemini AI analysis.
        try:

            result = analyze_complaint(
                complaint.text
            )

            complaint.ai_category = result["category"]
            complaint.ai_urgency = result["urgency"]
            complaint.ai_department = result["department"]
            complaint.ai_summary = result["summary"]
            complaint.ai_explanation = result["explanation"]

            complaint.ai_analysis_status = "Completed"
            complaint.ai_analyzed_at = timezone.now()

            complaint.save()

        except Exception:

            logger.exception(
                "AI analysis failed for complaint %s",
                complaint.complaint_id
            )

            complaint.ai_analysis_status = "Failed"

            complaint.save(
                update_fields=["ai_analysis_status"]
            )


# ==========================================
# STAFF COMPLAINT MANAGEMENT
# ==========================================

class StaffComplaintViewSet(viewsets.ModelViewSet):

    serializer_class = StaffComplaintSerializer

    # Find complaints using their UUID.
    lookup_field = "complaint_id"

    permission_classes = [
        IsAuthenticated,
        IsStaffUser,
    ]

    # Staff can only view and update assigned complaints.
    http_method_names = [
        "get",
        "patch",
        "head",
        "options",
    ]

    def get_queryset(self):

        return Complaint.objects.filter(
            assigned_to=self.request.user
        ).order_by("-created_at")

    def perform_update(self, serializer):

        serializer.save()


# ==========================================
# ADMIN COMPLAINT ASSIGNMENT
# ==========================================

class AdminAssignComplaintView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsAdminUser,
    ]

    def post(self, request, complaint_id):

        staff_id = request.data.get("staff_id")

        if not staff_id:

            return Response(
                {"detail": "Staff ID is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find complaint.
        try:

            complaint = Complaint.objects.get(
                complaint_id=complaint_id
            )

        except Complaint.DoesNotExist:

            return Response(
                {"detail": "Complaint not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Find staff account.
        try:

            staff_user = User.objects.get(
                id=staff_id,
                is_active=True
            )

        except (User.DoesNotExist, ValueError, TypeError):

            return Response(
                {"detail": "Staff user not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Verify staff role.
        staff_profile = UserProfile.objects.filter(
            user=staff_user,
            role="staff"
        ).first()

        if staff_profile is None:

            return Response(
                {
                    "detail": "Selected user is not a staff member."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check department compatibility.
        complaint_department = (
            complaint.ai_department or ""
        ).strip().casefold()

        staff_department = (
            staff_profile.department or ""
        ).strip().casefold()

        if (
            complaint_department
            and staff_department != complaint_department
        ):

            return Response(
                {
                    "detail": (
                        "Staff department does not match "
                        "the complaint department."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Assign complaint.
        complaint.assigned_to = staff_user
        complaint.assigned_at = timezone.now()

        complaint.save(
            update_fields=[
                "assigned_to",
                "assigned_at",
            ]
        )

        return Response(
            {
                "message": "Complaint assigned successfully.",
                "complaint_id": str(complaint.complaint_id),
                "assigned_to": staff_user.username,
                "department": staff_profile.department,
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN COMPLAINT MANAGEMENT
# ==========================================

class AdminComplaintViewSet(viewsets.ReadOnlyModelViewSet):

    serializer_class = ComplaintSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdminUser,
    ]

    lookup_field = "complaint_id"

    def get_queryset(self):

        return Complaint.objects.select_related(
            "user",
            "assigned_to"
        ).all().order_by("-created_at")


# ==========================================
# ADMIN COMPLAINT STATUS UPDATE
# ==========================================

class AdminComplaintStatusUpdateView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsAdminUser,
    ]

    def patch(self, request, complaint_id):

        # Find complaint.
        try:

            complaint = Complaint.objects.get(
                complaint_id=complaint_id
            )

        except Complaint.DoesNotExist:

            return Response(
                {"detail": "Complaint not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Validate the new status.
        serializer = AdminComplaintStatusSerializer(
            complaint,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            updated_complaint = serializer.save()

            return Response(
                {
                    "message": (
                        "Complaint status updated successfully."
                    ),
                    "complaint": ComplaintSerializer(
                        updated_complaint
                    ).data,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==========================================
# ADMIN STAFF MANAGEMENT
# ==========================================

class AdminStaffListView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsAdminUser,
    ]

    def get(self, request):

        # By default, return only active staff.
        include_inactive = (
            request.query_params.get(
                "include_inactive",
                "false"
            ).lower() == "true"
        )

        staff_users = User.objects.filter(
            profile__role="staff"
        )

        if not include_inactive:

            staff_users = staff_users.filter(
                is_active=True
            )

        staff_users = staff_users.select_related(
            "profile"
        ).order_by("username")

        serializer = UserProfileSerializer(
            staff_users,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def post(self, request):

        serializer = AdminStaffCreateSerializer(
            data=request.data
        )

        if serializer.is_valid():

            user = serializer.save()

            return Response(
                {
                    "message": (
                        "Staff account created successfully."
                    ),
                    "staff": UserProfileSerializer(user).data,
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==========================================
# ADMIN STAFF DETAIL / UPDATE
# ==========================================

class AdminStaffDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsAdminUser,
    ]

    def patch(self, request, user_id):

        try:

            staff_user = User.objects.get(
                id=user_id,
                profile__role="staff"
            )

        except User.DoesNotExist:

            return Response(
                {"detail": "Staff account not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = AdminStaffUpdateSerializer(
            staff_user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            updated_user = serializer.save()

            return Response(
                {
                    "message": (
                        "Staff account updated successfully."
                    ),
                    "staff": UserProfileSerializer(
                        updated_user
                    ).data,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==========================================
# CITIZEN REGISTRATION
# ==========================================

class RegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = RegisterSerializer(
            data=request.data
        )

        if serializer.is_valid():

            user = serializer.save()

            return Response(
                {
                    "message": "Registration successful.",
                    "user": UserProfileSerializer(user).data,
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==========================================
# LOGIN
# ==========================================

class LoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:

            return Response(
                {
                    "detail": (
                        "Username and password are required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None and user.is_active:

            token, created = Token.objects.get_or_create(
                user=user
            )

            return Response(
                {
                    "message": "Login successful.",
                    "token": token.key,
                    "user": UserProfileSerializer(user).data,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            {
                "detail": "Invalid username or password."
            },
            status=status.HTTP_401_UNAUTHORIZED
        )


# ==========================================
# LOGOUT
# ==========================================

class LogoutView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        Token.objects.filter(
            user=request.user
        ).delete()

        return Response(
            {
                "message": "Logout successful."
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# USER PROFILE
# ==========================================

class ProfileView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        UserProfile.objects.get_or_create(
            user=request.user,
            defaults={"role": "citizen"}
        )

        serializer = UserProfileSerializer(
            request.user
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )
