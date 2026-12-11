import uuid
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class UserProfile(models.Model):
    ROLE_CHOICES = (
        ('ADMIN', 'Administrator'),
        ('ENGINEER', 'Engineer'),
        ('SUPERVISOR', 'Supervisor'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='ENGINEER')
    employee_id = models.CharField(max_length=30, blank=True, null=True)

    def __str__(self):
        return f"{self.user.username} ({self.get_role_display()})"

    @property
    def is_admin(self):
        return self.role == 'ADMIN' or self.user.is_superuser

    @property
    def is_engineer(self):
        return self.role == 'ENGINEER'

    @property
    def is_supervisor(self):
        return self.role == 'SUPERVISOR'


class Product(models.Model):
    product_id = models.CharField(max_length=64, unique=True, help_text="Unique product identifier (e.g., P-PLATE01)")
    product_name = models.CharField(max_length=255, help_text="Formal product name")
    description = models.TextField(blank=True, help_text="Product description or defect criteria")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['product_id']

    def __str__(self):
        return f"{self.product_id} - {self.product_name}"


class InspectionBatch(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    submitting_engineer = models.ForeignKey(User, on_delete=models.PROTECT, related_name='inspection_batches')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='inspection_batches')
    total_items = models.IntegerField(default=0)
    processing_duration_seconds = models.FloatField(null=True, blank=True, help_text="Total batch background processing time in seconds")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Batch {str(self.id)[:8]} ({self.total_items} items) by {self.submitting_engineer.username}"

    @property
    def completed_count(self):
        return self.records.filter(processing_status='COMPLETED').count()

    @property
    def failed_count(self):
        return self.records.filter(processing_status='FAILED').count()

    @property
    def processing_count(self):
        return self.records.filter(processing_status__in=['QUEUED', 'PROCESSING']).count()

    @property
    def is_finished(self):
        return self.processing_count == 0


class InspectionRecord(models.Model):
    STATUS_CHOICES = (
        ('QUEUED', 'Queued'),
        ('PROCESSING', 'Processing'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
    )

    CLASS_CHOICES = (
        ('Normal', 'Normal'),
        ('Defective', 'Defective'),
    )

    REVIEW_STATUS_CHOICES = (
        ('PENDING', 'Pending Review'),
        ('CONFIRMED', 'Confirmed'),
        ('CORRECTED', 'Corrected'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    batch = models.ForeignKey(
        InspectionBatch, on_delete=models.SET_NULL, null=True, blank=True, related_name='records'
    )
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='inspections')
    image = models.ImageField(upload_to='inspections/%Y/%m/%d/', blank=True, null=True)
    original_filename = models.CharField(max_length=255)
    file_size_bytes = models.BigIntegerField(default=0)
    image_width = models.IntegerField(null=True, blank=True)
    image_height = models.IntegerField(null=True, blank=True)

    # Immutable AI model prediction results
    original_predicted_class = models.CharField(
        max_length=32, choices=CLASS_CHOICES, null=True, blank=True
    )
    confidence_score = models.FloatField(null=True, blank=True)
    defect_probability = models.FloatField(null=True, blank=True)
    model_version = models.CharField(max_length=64, default='BIT-PLATE-CV-1.0')
    inference_time_ms = models.FloatField(null=True, blank=True, help_text="Model inference duration in milliseconds")

    # Submission metadata
    submitting_engineer = models.ForeignKey(
        User, on_delete=models.PROTECT, related_name='submitted_inspections'
    )
    submission_timestamp = models.DateTimeField(auto_now_add=True)

    # Processing state
    processing_status = models.CharField(
        max_length=32, choices=STATUS_CHOICES, default='QUEUED', db_index=True
    )
    failure_reason = models.TextField(null=True, blank=True)

    # Supervisor Review (strictly isolated from AI outputs)
    reviewed_class = models.CharField(
        max_length=32, choices=CLASS_CHOICES, null=True, blank=True
    )
    reviewer = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_inspections'
    )
    review_timestamp = models.DateTimeField(null=True, blank=True)
    review_comment = models.TextField(null=True, blank=True)
    review_status = models.CharField(
        max_length=32, choices=REVIEW_STATUS_CHOICES, default='PENDING', db_index=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-submission_timestamp']
        indexes = [
            models.Index(fields=['product', 'processing_status']),
            models.Index(fields=['original_predicted_class', 'review_status']),
        ]

    def __str__(self):
        return f"Inspection {str(self.id)[:8]} - {self.original_filename} ({self.processing_status})"

    @property
    def confidence_percent(self):
        if self.confidence_score is not None:
            return round(self.confidence_score * 100, 2)
        return None

    @property
    def defect_probability_percent(self):
        if self.defect_probability is not None:
            return round(self.defect_probability * 100, 2)
        return None

    @property
    def final_class(self):
        """Returns the reviewed class if supervisor reviewed, otherwise original AI predicted class."""
        return self.reviewed_class if self.reviewed_class else self.original_predicted_class
