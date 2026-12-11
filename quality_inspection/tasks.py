import logging
from celery import shared_task
from django.utils import timezone
from .models import InspectionRecord
from .classifier import run_model_inference
from .validators import validate_image_file, ImageValidationError

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=1)
def process_inspection_task(self, record_id):
    """
    Background worker task to process a single inspection record.
    1. Validates the saved image file.
    2. If invalid: marks record FAILED with human-readable error reason. Never calls classifier.
    3. If valid: runs reference classifier.npz via inference.py.
    4. Records original prediction, confidence, and defect probability.
    5. Sets processing_status to COMPLETED.
    """
    try:
        record = InspectionRecord.objects.get(id=record_id)
    except InspectionRecord.DoesNotExist:
        logger.error(f"InspectionRecord {record_id} not found.")
        return False

    # If already completed or explicitly marked failed prior to celery
    if record.processing_status in ('COMPLETED', 'FAILED'):
        return True

    record.processing_status = 'PROCESSING'
    record.save(update_fields=['processing_status', 'updated_at'])

    try:
        if not record.image:
            record.processing_status = 'FAILED'
            record.failure_reason = "No image file attached to this inspection record."
            record.save(update_fields=['processing_status', 'failure_reason', 'updated_at'])
            return False

        # Validate file
        image_path = record.image.path
        with open(image_path, 'rb') as f:
            width, height, fmt = validate_image_file(f)

        record.image_width = width
        record.image_height = height

        # Run inference using supplied classifier
        prediction = run_model_inference(image_path)

        # Save AI predictions (strictly immutable original values)
        record.original_predicted_class = prediction['predicted_class']
        record.confidence_score = float(prediction['confidence'])
        record.defect_probability = float(prediction['defect_probability'])
        record.model_version = prediction.get('model_version', 'BIT-PLATE-CV-1.0')
        record.inference_time_ms = float(prediction.get('inference_time_ms', 0.0))
        record.processing_status = 'COMPLETED'
        record.failure_reason = None
        record.save(update_fields=[
            'image_width', 'image_height', 'original_predicted_class',
            'confidence_score', 'defect_probability', 'model_version',
            'inference_time_ms', 'processing_status', 'failure_reason', 'updated_at'
        ])
        logger.info(f"Inspection {record_id} successfully completed: {prediction['predicted_class']} ({record.inference_time_ms}ms)")

        # Update batch completion duration if applicable
        if record.batch and record.batch.is_finished:
            duration = round((timezone.now() - record.batch.created_at).total_seconds(), 2)
            record.batch.processing_duration_seconds = max(duration, 0.05)
            record.batch.save(update_fields=['processing_duration_seconds'])

        return True

    except ImageValidationError as val_err:
        record.processing_status = 'FAILED'
        record.failure_reason = str(val_err)
        record.save(update_fields=['processing_status', 'failure_reason', 'updated_at'])
        logger.warning(f"Inspection {record_id} rejected during validation: {val_err}")
        if record.batch and record.batch.is_finished:
            duration = round((timezone.now() - record.batch.created_at).total_seconds(), 2)
            record.batch.processing_duration_seconds = max(duration, 0.05)
            record.batch.save(update_fields=['processing_duration_seconds'])
        return False

    except Exception as exc:
        record.processing_status = 'FAILED'
        record.failure_reason = f"Inference processing error: {str(exc)}"
        record.save(update_fields=['processing_status', 'failure_reason', 'updated_at'])
        logger.exception(f"Unexpected error processing inspection {record_id}: {exc}")
        if record.batch and record.batch.is_finished:
            duration = round((timezone.now() - record.batch.created_at).total_seconds(), 2)
            record.batch.processing_duration_seconds = max(duration, 0.05)
            record.batch.save(update_fields=['processing_duration_seconds'])
        return False


@shared_task
def process_batch_task(batch_id):
    """
    Dispatches task for every record in a batch.
    Ensures a failure on one item does not block others.
    """
    records = InspectionRecord.objects.filter(batch_id=batch_id, processing_status='QUEUED')
    for rec in records:
        process_inspection_task.delay(str(rec.id))
    return True
