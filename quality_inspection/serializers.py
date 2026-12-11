from rest_framework import serializers
from .models import Product, InspectionBatch, InspectionRecord


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'product_id', 'product_name', 'description', 'is_active', 'created_at']


class InspectionRecordSerializer(serializers.ModelSerializer):
    product_id_code = serializers.CharField(source='product.product_id', read_only=True)
    product_name = serializers.CharField(source='product.product_name', read_only=True)
    submitting_engineer_username = serializers.CharField(source='submitting_engineer.username', read_only=True)
    reviewer_username = serializers.CharField(source='reviewer.username', read_only=True, default=None)
    image_url = serializers.SerializerMethodField()
    confidence_percent = serializers.ReadOnlyField()
    defect_probability_percent = serializers.ReadOnlyField()
    final_class = serializers.ReadOnlyField()

    class Meta:
        model = InspectionRecord
        fields = [
            'id',
            'batch',
            'product',
            'product_id_code',
            'product_name',
            'image_url',
            'original_filename',
            'file_size_bytes',
            'image_width',
            'image_height',
            'original_predicted_class',
            'confidence_score',
            'confidence_percent',
            'defect_probability',
            'defect_probability_percent',
            'model_version',
            'inference_time_ms',
            'submitting_engineer_username',
            'submission_timestamp',
            'processing_status',
            'failure_reason',
            'reviewed_class',
            'reviewer_username',
            'review_timestamp',
            'review_comment',
            'review_status',
            'final_class',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'original_predicted_class',
            'confidence_score',
            'defect_probability',
            'model_version',
            'inference_time_ms',
            'submitting_engineer',
            'submission_timestamp',
            'processing_status',
            'failure_reason',
            'reviewed_class',
            'reviewer',
            'review_timestamp',
            'review_status',
            'created_at',
            'updated_at',
        ]

    def get_image_url(self, obj):
        if obj.image:
            try:
                return obj.image.url
            except Exception:
                return None
        return None


class InspectionBatchSerializer(serializers.ModelSerializer):
    product_id_code = serializers.CharField(source='product.product_id', read_only=True)
    product_name = serializers.CharField(source='product.product_name', read_only=True)
    submitting_engineer_username = serializers.CharField(source='submitting_engineer.username', read_only=True)
    records = InspectionRecordSerializer(many=True, read_only=True)
    completed_count = serializers.ReadOnlyField()
    failed_count = serializers.ReadOnlyField()
    processing_count = serializers.ReadOnlyField()
    is_finished = serializers.ReadOnlyField()

    class Meta:
        model = InspectionBatch
        fields = [
            'id',
            'product',
            'product_id_code',
            'product_name',
            'submitting_engineer_username',
            'total_items',
            'processing_duration_seconds',
            'created_at',
            'completed_count',
            'failed_count',
            'processing_count',
            'is_finished',
            'records',
        ]


class SupervisorReviewSerializer(serializers.Serializer):
    reviewed_class = serializers.ChoiceField(choices=['Normal', 'Defective'], required=True)
    review_comment = serializers.CharField(required=False, allow_blank=True, default='')
