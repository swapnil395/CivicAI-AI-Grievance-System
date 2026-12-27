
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
)

router = DefaultRouter()

router.register(
    r"complaints",
    ComplaintViewSet,
    basename="complaint"
)

router.register(
    r"staff/complaints",
    StaffComplaintViewSet,
    basename="staff-complaint"
)

router.register(
    r"admin/complaints",
    AdminComplaintViewSet,
    basename="admin-complaint"
)

urlpatterns = [
    # Authentication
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

    # Admin complaint assignment
    path(
        "admin/complaints/<uuid:complaint_id>/assign/",
        AdminAssignComplaintView.as_view(),
        name="admin-assign-complaint"
    ),

    # Admin staff management
    path(
        "admin/staff/",
        AdminStaffListView.as_view(),
        name="admin-staff-list"
    ),
    path(
        "admin/staff/<int:user_id>/",
        AdminStaffDetailView.as_view(),
        name="admin-staff-detail"
    ),
]

urlpatterns += router.urls
