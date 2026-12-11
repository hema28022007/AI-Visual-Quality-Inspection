from django.contrib import admin
from .models import UserProfile, Product, InspectionBatch, InspectionRecord


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'employee_id')
    list_filter = ('role',)
    search_fields = ('user__username', 'user__email', 'employee_id')


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('product_id', 'product_name', 'is_active', 'created_at')
    search_fields = ('product_id', 'product_name')
    list_filter = ('is_active',)


@admin.register(InspectionBatch)
class InspectionBatchAdmin(admin.ModelAdmin):
    list_display = ('id', 'product', 'submitting_engineer', 'total_items', 'created_at')
    list_filter = ('product', 'created_at')
    search_fields = ('id', 'submitting_engineer__username')


@admin.register(InspectionRecord)
class InspectionRecordAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'original_filename', 'product', 'processing_status',
        'original_predicted_class', 'confidence_percent',
        'review_status', 'reviewed_class', 'submitting_engineer', 'submission_timestamp'
    )
    list_filter = ('processing_status', 'original_predicted_class', 'review_status', 'product')
    search_fields = ('id', 'original_filename', 'submitting_engineer__username', 'reviewer__username')
    readonly_fields = (
        'original_predicted_class', 'confidence_score', 'defect_probability',
        'model_version', 'submission_timestamp', 'created_at', 'updated_at'
    )
