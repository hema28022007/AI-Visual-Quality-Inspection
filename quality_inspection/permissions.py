from functools import wraps
from django.core.exceptions import PermissionDenied
from django.contrib.auth.decorators import login_required
from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    """Allows access only to users with the Administrator role."""
    message = "Administrator role required for this action."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_superuser:
            return True
        return hasattr(request.user, 'profile') and request.user.profile.is_admin


class IsSupervisorRole(permissions.BasePermission):
    """Allows access only to users with the Supervisor role."""
    message = "Supervisor role required to review or modify inspections."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_superuser:
            return True
        return hasattr(request.user, 'profile') and request.user.profile.is_supervisor


class IsEngineerRole(permissions.BasePermission):
    """Allows access to users with the Engineer role (or Admin)."""
    message = "Engineer role required to submit inspections."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_superuser:
            return True
        return hasattr(request.user, 'profile') and (request.user.profile.is_engineer or request.user.profile.is_admin)


def admin_required(view_func):
    @login_required
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        if request.user.is_superuser or (hasattr(request.user, 'profile') and request.user.profile.is_admin):
            return view_func(request, *args, **kwargs)
        raise PermissionDenied("Access restricted: Administrator role required.")
    return _wrapped_view


def supervisor_required(view_func):
    @login_required
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        if request.user.is_superuser or (hasattr(request.user, 'profile') and request.user.profile.is_supervisor):
            return view_func(request, *args, **kwargs)
        raise PermissionDenied("Access restricted: Supervisor role required.")
    return _wrapped_view


def engineer_required(view_func):
    @login_required
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        if request.user.is_superuser or (hasattr(request.user, 'profile') and (request.user.profile.is_engineer or request.user.profile.is_admin)):
            return view_func(request, *args, **kwargs)
        raise PermissionDenied("Access restricted: Engineer role required.")
    return _wrapped_view
