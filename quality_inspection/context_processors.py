from django.conf import settings
from .models import Product, InspectionRecord


def system_info(request):
    """
    Context processor to inject user role, default product, system status,
    and defect alerts into all rendered templates.
    """
    role = None
    is_engineer_only = False
    if request.user.is_authenticated:
        if hasattr(request.user, 'profile'):
            role = request.user.profile.role
            is_engineer_only = request.user.profile.is_engineer and not request.user.is_superuser
        elif request.user.is_superuser:
            role = 'ADMIN'

    default_product = None
    pending_defects = 0
    pending_reviews_total = 0
    recent_defect_alerts = []

    try:
        active_products = Product.objects.filter(is_active=True)
        default_product = active_products.filter(product_id='P-PLATE01').first() or active_products.first()

        if request.user.is_authenticated:
            alert_qs = InspectionRecord.objects.filter(
                original_predicted_class='Defective',
                review_status='PENDING',
                processing_status='COMPLETED',
            )
            pending_qs = InspectionRecord.objects.filter(
                processing_status='COMPLETED',
                review_status='PENDING',
            )
            if is_engineer_only:
                alert_qs = alert_qs.filter(submitting_engineer=request.user)
                pending_qs = pending_qs.filter(submitting_engineer=request.user)

            pending_defects = alert_qs.count()
            pending_reviews_total = pending_qs.count()
            recent_defect_alerts = list(
                alert_qs.select_related('product', 'submitting_engineer')
                .order_by('-submission_timestamp')[:5]
            )
    except Exception:
        # Allow error/login pages to render cleanly before initial migrations
        pass

    return {
        'current_user_role': role,
        'default_product': default_product,
        'model_version': 'BIT-PLATE-CV-1.0',
        'allow_demo_switch': getattr(settings, 'ALLOW_DEMO_SWITCH', False),
        'pending_defect_alerts_count': pending_defects,
        'pending_reviews_total': pending_reviews_total,
        'recent_defect_alerts': recent_defect_alerts,
    }
