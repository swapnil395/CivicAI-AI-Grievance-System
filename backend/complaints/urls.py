
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ComplaintViewSet,
    RegisterView,
    LoginView,
    LogoutView,
    ProfileView,
    StaffComplaintViewSet,
    AdminAssignComplaintView,
    AdminComplaintViewSet,
    AdminStaffListView,
    AdminStaffDetailView,
    AdminComplaintStatusUpdateView,
)


# ==========================================
# ROUTER CONFIGURATION
# ==========================================

router = DefaultRouter()

# Citizen complaint APIs
router.register(
    r"complaints",
    ComplaintViewSet,
    basename="complaint"
)

# Staff complaint APIs
router.register(
    r"staff/complaints",
    StaffComplaintViewSet,
    basename="staff-complaint"
)

# Admin complaint listing APIs
router.register(
    r"admin/complaints",
    AdminComplaintViewSet,
    basename="admin-complaint"
)


# ==========================================
# URL PATTERNS
# ==========================================

urlpatterns = [

    # ======================================
    # AUTHENTICATION
    # ======================================

    path(
        "auth/register/",
        RegisterView.as_view(),
        name="register"
    ),

    path(
        "auth/login/",
        LoginView.as_view(),
        name="login"
    ),

    path(
        "auth/logout/",
        LogoutView.as_view(),
        name="logout"
    ),

    path(
        "auth/profile/",
        ProfileView.as_view(),
        name="profile"
    ),


    # ======================================
    # ADMIN COMPLAINT MANAGEMENT
    # ======================================

    # Assign complaint to staff
    path(
        "admin/complaints/<uuid:complaint_id>/assign/",
        AdminAssignComplaintView.as_view(),
        name="admin-assign-complaint"
    ),

    # Update complaint status
    path(
        "admin/complaints/<uuid:complaint_id>/status/",
        AdminComplaintStatusUpdateView.as_view(),
        name="admin-update-complaint-status"
    ),


    # ======================================
    # ADMIN STAFF MANAGEMENT
    # ======================================

    # List and create staff
    path(
        "admin/staff/",
        AdminStaffListView.as_view(),
        name="admin-staff-list"
    ),

    # Update staff details and account status
    path(
        "admin/staff/<int:user_id>/",
        AdminStaffDetailView.as_view(),
        name="admin-staff-detail"
    ),

]


# ==========================================
# REGISTER ROUTER URLS
# ==========================================

urlpatterns += router.urls
