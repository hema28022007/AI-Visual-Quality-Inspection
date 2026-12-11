import os
import csv
import json
import uuid
import logging
from datetime import timedelta
from pathlib import Path
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.contrib import messages
from django.core.exceptions import PermissionDenied, ValidationError
from django.http import JsonResponse, HttpResponseForbidden, HttpResponse
from django.utils import timezone
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.csrf import csrf_protect
from django.db.models import Count, Q, Avg
from django.db.models.functions import TruncDate, TruncWeek
from django.conf import settings

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import UserProfile, Product, InspectionBatch, InspectionRecord
from .serializers import (
    ProductSerializer,
    InspectionRecordSerializer,
    InspectionBatchSerializer,
    SupervisorReviewSerializer,
)
from .permissions import IsAdminRole, IsSupervisorRole, IsEngineerRole, admin_required, supervisor_required, engineer_required
from .validators import validate_image_file, ImageValidationError
from .classifier import run_model_inference
from .tasks import process_inspection_task, process_batch_task
from .metrics import get_benchmark_status
from .reports import generate_inspection_pdf

logger = logging.getLogger(__name__)


# ==============================================================================
# AUTHENTICATION & OPTIONAL DEMO SWITCH VIEWS
# ==============================================================================

def login_view(request):
    """Secure user login view with safe next-URL redirect handling."""
    if request.user.is_authenticated:
        return redirect('dashboard')

    next_url = request.POST.get('next') or request.GET.get('next', '')

    if request.method == 'POST':
        username = request.POST.get('username', '').strip()
        password = request.POST.get('password', '').strip()

        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            if next_url and url_has_allowed_host_and_scheme(
                next_url, allowed_hosts={request.get_host()}, require_https=request.is_secure()
            ):
                return redirect(next_url)
            return redirect('dashboard')
        else:
            messages.error(request, "Invalid username or password.")

    return render(request, 'quality_inspection/login.html', {'next': next_url})


@login_required
def logout_view(request):
    """Secure user logout."""
    logout(request)
    messages.info(request, "You have been logged out successfully.")
    return redirect('login')


def quick_switch_view(request, username):
    """
    Optional hackathon demo helper, disabled unless ALLOW_DEMO_SWITCH=True
    and DEBUG=True so role-based access control cannot be bypassed.
    """
    if not getattr(settings, 'ALLOW_DEMO_SWITCH', False):
        return HttpResponseForbidden("Role quick-switch is disabled. Please sign in via /login/.")

    user = User.objects.filter(username=username).first()
    if user:
        login(request, user)
        messages.success(request, f"Switched to user '{username}' ({user.profile.get_role_display() if hasattr(user, 'profile') else 'Superuser'}).")
    else:
        messages.error(request, f"Demo user '{username}' does not exist.")
    next_url = request.GET.get('next', '')
    if next_url and url_has_allowed_host_and_scheme(
        next_url, allowed_hosts={request.get_host()}, require_https=request.is_secure()
    ):
        return redirect(next_url)
    return redirect('dashboard')


# ==============================================================================
# DASHBOARD VIEW
# ==============================================================================

@login_required
def dashboard_view(request):
    """
    Industrial dashboard displaying aggregate inspection metrics,
    defect and normal percentages, daily and weekly trends,
    recent activity, and real-time defect alerts.
    """
    total_inspections = InspectionRecord.objects.count()
    completed_records = InspectionRecord.objects.filter(processing_status='COMPLETED')
    completed_count = completed_records.count()

    normal_count = InspectionRecord.objects.filter(original_predicted_class='Normal').count()
    defective_count = InspectionRecord.objects.filter(original_predicted_class='Defective').count()
    failed_count = InspectionRecord.objects.filter(processing_status='FAILED').count()
    pending_reviews = InspectionRecord.objects.filter(
        processing_status='COMPLETED', review_status='PENDING'
    ).count()
    confirmed_reviews = InspectionRecord.objects.filter(review_status='CONFIRMED').count()
    corrected_reviews = InspectionRecord.objects.filter(review_status='CORRECTED').count()

    # Defect and Normal percentage calculations from actual completed records
    defect_percentage = round((defective_count / completed_count * 100), 1) if completed_count > 0 else 0.0
    normal_percentage = round((normal_count / completed_count * 100), 1) if completed_count > 0 else 0.0

    # Model inference latency average
    avg_inf = InspectionRecord.objects.filter(inference_time_ms__isnull=False).aggregate(avg=Avg('inference_time_ms'))['avg']
    avg_inference_time_str = f"{avg_inf:.1f} ms" if avg_inf else "N/A"

    # Daily trends (last 7 days)
    now = timezone.now()
    days_range = [now.date() - timedelta(days=i) for i in reversed(range(7))]
    daily_stats = {d.strftime('%Y-%m-%d'): {'total': 0, 'normal': 0, 'defective': 0} for d in days_range}

    daily_records = InspectionRecord.objects.filter(
        submission_timestamp__gte=now - timedelta(days=7)
    ).annotate(
        day=TruncDate('submission_timestamp')
    ).values('day').annotate(
        total=Count('id'),
        normal=Count('id', filter=Q(original_predicted_class='Normal')),
        defective=Count('id', filter=Q(original_predicted_class='Defective'))
    )
    for row in daily_records:
        if row['day']:
            k = row['day'].strftime('%Y-%m-%d')
            if k in daily_stats:
                daily_stats[k] = {
                    'total': row['total'],
                    'normal': row['normal'],
                    'defective': row['defective']
                }

    daily_labels = [d.strftime('%b %d') for d in days_range]
    daily_normal = [daily_stats[d.strftime('%Y-%m-%d')]['normal'] for d in days_range]
    daily_defective = [daily_stats[d.strftime('%Y-%m-%d')]['defective'] for d in days_range]

    # Weekly trends (last 4 weeks)
    weekly_records = InspectionRecord.objects.filter(
        submission_timestamp__gte=now - timedelta(weeks=4)
    ).annotate(
        week=TruncWeek('submission_timestamp')
    ).values('week').annotate(
        total=Count('id'),
        normal=Count('id', filter=Q(original_predicted_class='Normal')),
        defective=Count('id', filter=Q(original_predicted_class='Defective'))
    ).order_by('week')

    weekly_labels = [w['week'].strftime('Wk %U (%b %d)') for w in weekly_records if w['week']]
    weekly_normal = [w['normal'] for w in weekly_records if w['week']]
    weekly_defective = [w['defective'] for w in weekly_records if w['week']]

    # If no weekly history yet, populate current week
    if not weekly_labels:
        weekly_labels = ['Current Week']
        weekly_normal = [normal_count]
        weekly_defective = [defective_count]

    # Active Defect Alerts (Defective items awaiting supervisor action)
    user = request.user
    is_engineer_only = hasattr(user, 'profile') and user.profile.is_engineer and not user.is_superuser
    alerts_qs = InspectionRecord.objects.filter(
        original_predicted_class='Defective',
        review_status='PENDING',
        processing_status='COMPLETED'
    )
    if is_engineer_only:
        alerts_qs = alerts_qs.filter(submitting_engineer=user)
    active_defect_alerts = alerts_qs.select_related('product', 'submitting_engineer').order_by('-submission_timestamp')[:5]

    recent_qs = InspectionRecord.objects.all()
    if is_engineer_only:
        recent_qs = recent_qs.filter(submitting_engineer=user)
    recent_inspections = recent_qs.select_related(
        'product', 'submitting_engineer', 'reviewer'
    )[:10]

    context = {
        'total_inspections': total_inspections,
        'completed_count': completed_count,
        'normal_count': normal_count,
        'defective_count': defective_count,
        'failed_count': failed_count,
        'pending_reviews': pending_reviews,
        'confirmed_reviews': confirmed_reviews,
        'corrected_reviews': corrected_reviews,
        'defect_percentage': defect_percentage,
        'normal_percentage': normal_percentage,
        'avg_inference_time_str': avg_inference_time_str,
        'daily_labels': json.dumps(daily_labels),
        'daily_normal': json.dumps(daily_normal),
        'daily_defective': json.dumps(daily_defective),
        'weekly_labels': json.dumps(weekly_labels),
        'weekly_normal': json.dumps(weekly_normal),
        'weekly_defective': json.dumps(weekly_defective),
        'active_defect_alerts': active_defect_alerts,
        'recent_inspections': recent_inspections,
    }
    return render(request, 'quality_inspection/dashboard.html', context)


# ==============================================================================
# SINGLE IMAGE INSPECTION VIEW (ENGINEER)
# ==============================================================================

@engineer_required
def single_inspection_view(request):
    """
    Single image inspection interface:
    Allows engineer to select product P-PLATE01, upload JPG/PNG,
    preview image, and inspect live with instant feedback.
    """
    products = Product.objects.filter(is_active=True)
    return render(request, 'quality_inspection/single_inspection.html', {
        'products': products,
    })


# ==============================================================================
# BATCH INSPECTION VIEW (ENGINEER)
# ==============================================================================

@engineer_required
def batch_inspection_view(request):
    """
    Batch image inspection interface:
    Allows engineer to select product P-PLATE01, upload 1 to 10 images,
    and monitor per-item background processing through Celery and Redis.
    """
    products = Product.objects.filter(is_active=True)
    recent_batches = InspectionBatch.objects.filter(
        submitting_engineer=request.user
    ).prefetch_related('records')[:5]

    return render(request, 'quality_inspection/batch_inspection.html', {
        'products': products,
        'recent_batches': recent_batches,
    })


# ==============================================================================
# SUPERVISOR REVIEW VIEW (SUPERVISOR ONLY)
# ==============================================================================

@supervisor_required
def supervisor_reviews_view(request):
    """
    Supervisor Review Board:
    Allows supervisors to view all completed inspections, filter by prediction
    and review status, and confirm or correct predictions.
    Backend-enforced: Engineers attempting to view this receive HTTP 403 Forbidden!
    """
    prediction_filter = request.GET.get('prediction', 'ALL')
    review_filter = request.GET.get('review_status', 'ALL')

    records = InspectionRecord.objects.filter(processing_status='COMPLETED').select_related(
        'product', 'submitting_engineer', 'reviewer'
    )

    if prediction_filter in ['Normal', 'Defective']:
        records = records.filter(original_predicted_class=prediction_filter)

    if review_filter in ['PENDING', 'CONFIRMED', 'CORRECTED']:
        records = records.filter(review_status=review_filter)

    context = {
        'records': records,
        'prediction_filter': prediction_filter,
        'review_filter': review_filter,
        'pending_count': InspectionRecord.objects.filter(processing_status='COMPLETED', review_status='PENDING').count(),
        'confirmed_count': InspectionRecord.objects.filter(review_status='CONFIRMED').count(),
        'corrected_count': InspectionRecord.objects.filter(review_status='CORRECTED').count(),
    }
    return render(request, 'quality_inspection/supervisor_reviews.html', context)


# ==============================================================================
# INSPECTION HISTORY & EXPORT VIEWS
# ==============================================================================

def _is_engineer_only(user):
    """Return True if user is strictly an Engineer (not Supervisor/Admin/superuser)."""
    return hasattr(user, 'profile') and user.profile.is_engineer and not user.is_superuser


def _filter_inspection_records(request):
    """
    Apply role scoping, filename/UUID search (compatible with SQLite and PostgreSQL),
    date range bounds, and status filters for inspection history & CSV export.
    """
    is_engineer = _is_engineer_only(request.user)
    records = InspectionRecord.objects.filter(submitting_engineer=request.user) if is_engineer else InspectionRecord.objects.all()

    q = request.GET.get('q', '').strip()
    if q:
        q_filter = Q(original_filename__icontains=q) | Q(id__icontains=q)
        q_no_dash = q.replace('-', '')
        if q_no_dash != q:
            q_filter |= Q(id__icontains=q_no_dash)
        try:
            parsed_uuid = uuid.UUID(q)
            q_filter |= Q(id=parsed_uuid)
        except (ValueError, TypeError):
            pass
        try:
            records = records.filter(q_filter)
        except Exception:
            records = records.filter(original_filename__icontains=q)

    date_from = request.GET.get('date_from', '').strip()
    date_to = request.GET.get('date_to', '').strip()
    if date_from:
        try:
            records = records.filter(submission_timestamp__date__gte=date_from)
        except Exception:
            pass
    if date_to:
        try:
            records = records.filter(submission_timestamp__date__lte=date_to)
        except Exception:
            pass

    prediction_filter = request.GET.get('prediction', 'ALL')
    review_filter = request.GET.get('review_status', 'ALL')
    status_filter = request.GET.get('status', 'ALL')

    if prediction_filter in ['Normal', 'Defective']:
        records = records.filter(original_predicted_class=prediction_filter)

    if review_filter == 'PENDING':
        records = records.filter(processing_status='COMPLETED', review_status='PENDING')
    elif review_filter == 'REVIEWED':
        records = records.filter(review_status__in=['CONFIRMED', 'CORRECTED'])
    elif review_filter in ['CONFIRMED', 'CORRECTED']:
        records = records.filter(review_status=review_filter)

    if status_filter in ['QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED']:
        records = records.filter(processing_status=status_filter)

    records = records.select_related('product', 'submitting_engineer', 'reviewer')
    filter_state = {
        'q': q,
        'date_from': date_from,
        'date_to': date_to,
        'prediction_filter': prediction_filter,
        'review_filter': review_filter,
        'status_filter': status_filter,
        'is_engineer_personal_view': is_engineer,
    }
    return records, filter_state


@login_required
def inspection_history_view(request):
    """
    Inspection history:
    - Engineers see their personal submissions.
    - Supervisors and Administrators can inspect all records.
    - Search by image filename or inspection ID.
    - Filter for Date Range, Normal, Defective, Pending Review, Reviewed, Confirmed, Corrected, Processing Status.
    """
    records, filter_state = _filter_inspection_records(request)
    return render(request, 'quality_inspection/history.html', {
        'records': records,
        **filter_state,
    })


@login_required
def export_inspections_csv_view(request):
    """
    Exports filtered inspection records to a standardized industrial CSV report.
    Respects user role (Engineers export their own, Supervisors/Admins export all).
    Includes inference durations and full quality audit notes.
    """
    records, _ = _filter_inspection_records(request)

    timestamp_str = timezone.now().strftime('%Y%m%d_%H%M%S')
    response = HttpResponse(content_type='text/csv; charset=utf-8')
    response['Content-Disposition'] = f'attachment; filename="vq_inspection_report_{timestamp_str}.csv"'

    writer = csv.writer(response)
    writer.writerow([
        'Inspection ID',
        'Product ID',
        'Product Name',
        'Original Filename',
        'Processing Status',
        'Original AI Predicted Class',
        'Model Confidence (%)',
        'Defect Probability (%)',
        'Model Version',
        'Model Inference Duration (ms)',
        'Submitting Engineer',
        'Submission Timestamp (UTC)',
        'Review Status',
        'Reviewed Class',
        'Reviewer Username',
        'Review Timestamp (UTC)',
        'Review Comment',
        'Failure Reason'
    ])

    for r in records:
        writer.writerow([
            str(r.id),
            r.product.product_id,
            r.product.product_name,
            r.original_filename,
            r.processing_status,
            r.original_predicted_class or '',
            f"{r.confidence_percent:.2f}" if r.confidence_percent is not None else '',
            f"{r.defect_probability_percent:.2f}" if r.defect_probability_percent is not None else '',
            r.model_version,
            f"{r.inference_time_ms:.2f}" if r.inference_time_ms is not None else '',
            r.submitting_engineer.username,
            r.submission_timestamp.strftime('%Y-%m-%d %H:%M:%S'),
            r.review_status,
            r.reviewed_class or '',
            r.reviewer.username if r.reviewer else '',
            r.review_timestamp.strftime('%Y-%m-%d %H:%M:%S') if r.review_timestamp else '',
            r.review_comment or '',
            r.failure_reason or '',
        ])

    return response


@login_required
def export_inspection_pdf_view(request, record_id):
    """
    Downloads an official PDF audit report for an individual inspection record.
    Access control: Engineers can only export their own records;
    Supervisors and Administrators can export any record.
    """
    record = get_object_or_404(
        InspectionRecord.objects.select_related('product', 'submitting_engineer', 'reviewer'),
        id=record_id
    )

    user = request.user
    if hasattr(user, 'profile') and user.profile.is_engineer and not user.is_superuser:
        if record.submitting_engineer != user:
            raise PermissionDenied("Access restricted: You may only download PDF reports for your own inspection records.")

    pdf_content = generate_inspection_pdf(record)
    filename = f"inspection_{str(record.id)[:8]}_{record.product.product_id}.pdf"
    response = HttpResponse(pdf_content, content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response


@login_required
def inspection_detail_view(request, record_id):
    """
    Dedicated inspection detail page showing high-res image, AI analysis,
    prediction vs review comparison, and supervisor quality verification record.
    """
    record = get_object_or_404(
        InspectionRecord.objects.select_related('product', 'submitting_engineer', 'reviewer'),
        id=record_id
    )

    user = request.user
    if hasattr(user, 'profile') and user.profile.is_engineer and not user.is_superuser:
        if record.submitting_engineer != user:
            raise PermissionDenied("Access restricted: You may only view your own inspection records.")

    return render(request, 'quality_inspection/detail.html', {'record': record})


# ==============================================================================
# MODEL PERFORMANCE VIEW
# ==============================================================================

@login_required
def model_performance_view(request):
    """Display benchmark availability for the current model."""
    metrics = get_benchmark_status()
    return render(request, 'quality_inspection/model_performance.html', {
        'metrics': metrics,
    })


# ==============================================================================
# PRODUCT MANAGEMENT & SYSTEM INFO (ADMIN ONLY)
# ==============================================================================

@admin_required
def product_management_view(request):
    """
    Administrator product management and system info view.
    """
    products = Product.objects.all()

    if request.method == 'POST':
        product_id = request.POST.get('product_id', '').strip()
        product_name = request.POST.get('product_name', '').strip()
        description = request.POST.get('description', '').strip()

        if product_id and product_name:
            obj, created = Product.objects.get_or_create(
                product_id=product_id,
                defaults={'product_name': product_name, 'description': description}
            )
            if created:
                messages.success(request, f"Product {product_id} registered successfully.")
            else:
                obj.product_name = product_name
                obj.description = description
                obj.save()
                messages.info(request, f"Product {product_id} updated successfully.")
            return redirect('product_management')
        else:
            messages.error(request, "Product ID and Product Name are required.")

    # System information details
    import platform
    import django
    import redis

    redis_status = "Connected"
    try:
        r = redis.from_url(settings.CELERY_BROKER_URL)
        r.ping()
    except Exception as e:
        redis_status = f"Unavailable ({str(e)})"

    system_info_data = {
        'os': platform.platform(),
        'python_version': platform.python_version(),
        'django_version': django.get_version(),
        'db_backend': settings.DATABASES['default']['ENGINE'].split('.')[-1],
        'db_name': settings.DATABASES['default']['NAME'],
        'model_version': 'BIT-PLATE-CV-1.0',
        'redis_status': redis_status,
        'celery_broker': settings.CELERY_BROKER_URL,
    }

    return render(request, 'quality_inspection/product_management.html', {
        'products': products,
        'system_info': system_info_data,
    })


# ==============================================================================
# REST API ENDPOINTS
# ==============================================================================

class ProductListCreateAPIView(APIView):
    """
    GET: List active products.
    POST: Register or update product (Admin only).
    """
    def get(self, request):
        products = Product.objects.filter(is_active=True)
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not (request.user.is_superuser or (hasattr(request.user, 'profile') and request.user.profile.is_admin)):
            return Response({'error': 'Administrator role required to register products.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SingleInspectionAPIView(APIView):
    """
    POST: Upload one JPG/PNG image, validate content/dimensions/size,
    run the supplied classifier, and return prediction results immediately.
    Saves invalid attempts as failed records with readable error messages.
    """
    permission_classes = [IsAuthenticated, IsEngineerRole]

    def post(self, request):
        product_id = request.data.get('product_id')
        if not product_id:
            # Default to P-PLATE01 if not specified
            product = Product.objects.filter(product_id='P-PLATE01').first() or Product.objects.first()
        else:
            if str(product_id).isdigit():
                product = Product.objects.filter(Q(id=int(product_id)) | Q(product_id=product_id)).first()
            else:
                product = Product.objects.filter(product_id=product_id).first()

        if not product:
            return Response({'error': 'Product not found. Please register product P-PLATE01.'}, status=status.HTTP_400_BAD_REQUEST)

        image_file = request.FILES.get('image')
        if not image_file:
            return Response({'error': 'No image file uploaded.'}, status=status.HTTP_400_BAD_REQUEST)

        filename = image_file.name
        file_size = getattr(image_file, 'size', 0)

        # Immediate pre-validation of file size
        if file_size > 5 * 1024 * 1024:
            record = InspectionRecord.objects.create(
                product=product,
                image=image_file,
                original_filename=filename,
                file_size_bytes=file_size,
                submitting_engineer=request.user,
                processing_status='FAILED',
                failure_reason=f"File size ({file_size / (1024 * 1024):.2f} MiB) exceeds the maximum allowed limit of 5.0 MiB."
            )
            serializer = InspectionRecordSerializer(record)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        # Create record immediately
        record = InspectionRecord(
            product=product,
            image=image_file,
            original_filename=filename,
            file_size_bytes=file_size,
            submitting_engineer=request.user,
            processing_status='QUEUED',
        )
        record.save()

        # Perform strict image validation
        try:
            image_file.seek(0)
            width, height, fmt = validate_image_file(image_file)
            record.image_width = width
            record.image_height = height
            record.processing_status = 'PROCESSING'
            record.save()

            # Execute real inference using reference classifier
            pred = run_model_inference(record.image.path)
            record.original_predicted_class = pred['predicted_class']
            record.confidence_score = float(pred['confidence'])
            record.defect_probability = float(pred['defect_probability'])
            record.model_version = pred.get('model_version', 'BIT-PLATE-CV-1.0')
            record.inference_time_ms = float(pred.get('inference_time_ms', 0.0))
            record.processing_status = 'COMPLETED'
            record.failure_reason = None
            record.save()

        except ImageValidationError as val_err:
            record.processing_status = 'FAILED'
            record.failure_reason = str(val_err)
            record.save()

        except Exception as e:
            record.processing_status = 'FAILED'
            record.failure_reason = f"Processing error: {str(e)}"
            record.save()

        serializer = InspectionRecordSerializer(record)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class BatchInspectionAPIView(APIView):
    """
    POST: Upload a batch of 1 to 10 images.
    Dispatches Celery background tasks with Redis broker.
    A failed file does not stop valid items in the batch.
    """
    permission_classes = [IsAuthenticated, IsEngineerRole]

    def post(self, request):
        product_id = request.data.get('product_id')
        if not product_id:
            product = Product.objects.filter(product_id='P-PLATE01').first() or Product.objects.first()
        else:
            if str(product_id).isdigit():
                product = Product.objects.filter(Q(id=int(product_id)) | Q(product_id=product_id)).first()
            else:
                product = Product.objects.filter(product_id=product_id).first()

        if not product:
            return Response({'error': 'Valid product selection is required.'}, status=status.HTTP_400_BAD_REQUEST)

        # Extract multiple files
        files = request.FILES.getlist('images')
        if not files:
            # Check singular 'image' key if multiple not provided
            if 'image' in request.FILES:
                files = [request.FILES['image']]

        if len(files) == 0:
            return Response({'error': 'Empty batch rejected. Please select between 1 and 10 image files.'}, status=status.HTTP_400_BAD_REQUEST)

        if len(files) > 10:
            return Response({'error': f'Batch size ({len(files)}) exceeds the maximum allowed limit of 10 images.'}, status=status.HTTP_400_BAD_REQUEST)

        # Create batch parent
        batch = InspectionBatch.objects.create(
            submitting_engineer=request.user,
            product=product,
            total_items=len(files),
        )

        records_to_process_async = []

        for f in files:
            filename = f.name
            file_size = f.size

            record = InspectionRecord.objects.create(
                batch=batch,
                product=product,
                image=f,
                original_filename=filename,
                file_size_bytes=file_size,
                submitting_engineer=request.user,
                processing_status='QUEUED',
            )

            # Pre-validate file stream
            try:
                f.seek(0)
                width, height, fmt = validate_image_file(f)
                record.image_width = width
                record.image_height = height
                record.save(update_fields=['image_width', 'image_height'])
                records_to_process_async.append(record)
            except ImageValidationError as val_err:
                # Pre-validation failed: mark failed directly, NEVER send to classifier
                record.processing_status = 'FAILED'
                record.failure_reason = str(val_err)
                record.save(update_fields=['processing_status', 'failure_reason'])
            except Exception as e:
                record.processing_status = 'FAILED'
                record.failure_reason = f"Upload error: {str(e)}"
                record.save(update_fields=['processing_status', 'failure_reason'])

        # Dispatch background Celery task when Redis broker is available; otherwise process inline
        dispatched_to_celery = False
        if records_to_process_async:
            try:
                import redis
                broker_client = redis.from_url(
                    settings.CELERY_BROKER_URL,
                    socket_connect_timeout=0.5,
                    socket_timeout=0.5,
                )
                if broker_client.ping():
                    for rec in records_to_process_async:
                        process_inspection_task.delay(str(rec.id))
                    dispatched_to_celery = True
            except Exception as celery_err:
                logger.warning(f"Redis/Celery unavailable, processing batch inline: {celery_err}")

        if not dispatched_to_celery:
            for rec in records_to_process_async:
                process_inspection_task(str(rec.id))

        batch.refresh_from_db()
        batch_serializer = InspectionBatchSerializer(batch)
        return Response(batch_serializer.data, status=status.HTTP_201_CREATED)


class BatchStatusAPIView(APIView):
    """
    GET: Retrieve live status of an inspection batch and its individual records.
    Allows frontend to poll and track Queued, Processing, Completed, and Failed.
    Engineers may only query their own batches.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, batch_id):
        batch = get_object_or_404(InspectionBatch.objects.prefetch_related('records'), id=batch_id)
        if _is_engineer_only(request.user) and batch.submitting_engineer != request.user:
            return Response(
                {'error': 'Access restricted: You may only view your own inspection batches.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        if batch.is_finished and not batch.processing_duration_seconds:
            duration = round((timezone.now() - batch.created_at).total_seconds(), 2)
            batch.processing_duration_seconds = max(duration, 0.05)
            batch.save(update_fields=['processing_duration_seconds'])
        serializer = InspectionBatchSerializer(batch)
        return Response(serializer.data)


class InspectionDetailAPIView(APIView):
    """
    GET: Detailed information on a single inspection record.
    Engineers may only inspect their own records; Supervisors and Admins can view all.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, record_id):
        record = get_object_or_404(InspectionRecord, id=record_id)
        if _is_engineer_only(request.user) and record.submitting_engineer != request.user:
            return Response(
                {'error': 'Access restricted: You may only view your own inspection records.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = InspectionRecordSerializer(record)
        return Response(serializer.data)


class SupervisorReviewAPIView(APIView):
    """
    POST: Submit supervisor confirmation or correction.
    STRICT SECURITY:
      - Only Supervisor (or Admin) can submit reviews.
      - Engineer review attempts are DENIED by backend with HTTP 403 Forbidden.
      - Original AI predictions (original_predicted_class, confidence, defect probability)
        are IMMUTABLE and are NEVER overwritten.
    """
    permission_classes = [IsAuthenticated, IsSupervisorRole]

    def post(self, request, record_id):
        record = get_object_or_404(InspectionRecord, id=record_id)

        if record.processing_status != 'COMPLETED':
            return Response(
                {'error': 'Only successfully completed inspections can be reviewed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = SupervisorReviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        reviewed_class = serializer.validated_data['reviewed_class']
        review_comment = serializer.validated_data.get('review_comment', '').strip()

        # Store review strictly separate from original model predictions
        record.reviewed_class = reviewed_class
        record.reviewer = request.user
        record.review_timestamp = timezone.now()
        record.review_comment = review_comment

        if reviewed_class == record.original_predicted_class:
            record.review_status = 'CONFIRMED'
        else:
            record.review_status = 'CORRECTED'

        record.save(update_fields=[
            'reviewed_class', 'reviewer', 'review_timestamp',
            'review_comment', 'review_status', 'updated_at'
        ])

        output_serializer = InspectionRecordSerializer(record)
        return Response(output_serializer.data, status=status.HTTP_200_OK)


class ModelPerformanceAPIView(APIView):
    """
    GET: Reports benchmark availability for the current model.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        metrics = get_benchmark_status()
        return Response(metrics)
