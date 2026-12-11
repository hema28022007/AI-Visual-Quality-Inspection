import io
from pathlib import Path
from PIL import Image
from django.test import TestCase, Client
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from django.conf import settings

from .models import UserProfile, Product, InspectionBatch, InspectionRecord
from .validators import validate_image_file, ImageValidationError
from .metrics import get_benchmark_status


class QualityInspectionTests(TestCase):
    def setUp(self):
        # 1. Create Target Product P-PLATE01
        self.product = Product.objects.create(
            product_id='P-PLATE01',
            product_name='Demonstration metal plate',
            description='Synthetic centered plate with scratches or pits'
        )

        # 2. Create Users with RBAC profiles
        self.admin_user = User.objects.create_user(
            username='admin_test', password='password123', is_staff=True, is_superuser=True
        )
        UserProfile.objects.create(user=self.admin_user, role='ADMIN')

        self.engineer_user = User.objects.create_user(
            username='engineer_test', password='password123'
        )
        UserProfile.objects.create(user=self.engineer_user, role='ENGINEER')

        self.supervisor_user = User.objects.create_user(
            username='supervisor_test', password='password123'
        )
        UserProfile.objects.create(user=self.supervisor_user, role='SUPERVISOR')

        # Test clients
        self.client_eng = Client()
        self.client_eng.login(username='engineer_test', password='password123')

        self.client_sup = Client()
        self.client_sup.login(username='supervisor_test', password='password123')

        self.client_adm = Client()
        self.client_adm.login(username='admin_test', password='password123')

        # Validation test file paths
        self.val_dir = settings.BASE_DIR / 'Validation'

    def create_in_memory_image(self, width=128, height=128, format='PNG'):
        file_obj = io.BytesIO()
        img = Image.new('RGB', (width, height), color=(120, 120, 120))
        img.save(file_obj, format=format)
        file_obj.seek(0)
        return file_obj

    # --------------------------------------------------------------------------
    # 1. VALID IMAGE UPLOAD & SINGLE PREDICTION
    # --------------------------------------------------------------------------
    def test_valid_image_upload_and_single_prediction(self):
        img_data = self.create_in_memory_image(256, 256).getvalue()
        upload = SimpleUploadedFile("test_plate.png", img_data, content_type="image/png")

        response = self.client_eng.post(reverse('api_single_inspection'), {
            'product_id': self.product.id,
            'image': upload
        })

        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['processing_status'], 'COMPLETED')
        self.assertIn(data['original_predicted_class'], ['Normal', 'Defective'])
        self.assertIsNotNone(data['confidence_score'])
        self.assertIsNotNone(data['defect_probability'])
        self.assertEqual(data['model_version'], 'BIT-PLATE-CV-1.0')

        # Database persistence
        record = InspectionRecord.objects.get(id=data['id'])
        self.assertEqual(record.submitting_engineer, self.engineer_user)
        self.assertEqual(record.processing_status, 'COMPLETED')

    # --------------------------------------------------------------------------
    # 2. INVALID IMAGE REJECTION: FAKE EXTENSION / NOT AN IMAGE
    # --------------------------------------------------------------------------
    def test_invalid_image_rejection_fake_extension(self):
        fake_path = self.val_dir / 'not_an_image.jpg'
        if fake_path.exists():
            with open(fake_path, 'rb') as f:
                upload = SimpleUploadedFile("not_an_image.jpg", f.read(), content_type="image/jpeg")
        else:
            upload = SimpleUploadedFile("not_an_image.jpg", b"This is plain text with fake jpg extension", content_type="image/jpeg")

        response = self.client_eng.post(reverse('api_single_inspection'), {
            'product_id': self.product.id,
            'image': upload
        })

        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['processing_status'], 'FAILED')
        self.assertIn('Corrupted or invalid image', data['failure_reason'])
        self.assertIsNone(data['original_predicted_class'])

        # Database verification
        record = InspectionRecord.objects.get(id=data['id'])
        self.assertEqual(record.processing_status, 'FAILED')

    # --------------------------------------------------------------------------
    # 3. CORRUPTED IMAGE REJECTION
    # --------------------------------------------------------------------------
    def test_corrupted_image_rejection(self):
        corrupt_path = self.val_dir / 'corrupt_image.png'
        if corrupt_path.exists():
            with open(corrupt_path, 'rb') as f:
                upload = SimpleUploadedFile("corrupt_image.png", f.read(), content_type="image/png")
        else:
            upload = SimpleUploadedFile("corrupt_image.png", b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDRtruncated", content_type="image/png")

        response = self.client_eng.post(reverse('api_single_inspection'), {
            'product_id': self.product.id,
            'image': upload
        })

        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['processing_status'], 'FAILED')
        self.assertIn('Corrupted', data['failure_reason'])

    # --------------------------------------------------------------------------
    # 4. DIMENSION VALIDATION: TOO SMALL (< 64x64) AND TOO LARGE (> 4096)
    # --------------------------------------------------------------------------
    def test_dimension_validation_too_small(self):
        small_path = self.val_dir / 'too_small.png'
        if small_path.exists():
            with open(small_path, 'rb') as f:
                upload = SimpleUploadedFile("too_small.png", f.read(), content_type="image/png")
        else:
            img_data = self.create_in_memory_image(32, 32).getvalue()
            upload = SimpleUploadedFile("too_small.png", img_data, content_type="image/png")

        response = self.client_eng.post(reverse('api_single_inspection'), {
            'product_id': self.product.id,
            'image': upload
        })

        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['processing_status'], 'FAILED')
        self.assertIn('smaller than the minimum required 64x64', data['failure_reason'])

    def test_dimension_validation_too_large(self):
        img_data = self.create_in_memory_image(4097, 64).getvalue()
        upload = SimpleUploadedFile("too_wide.png", img_data, content_type="image/png")
        response = self.client_eng.post(reverse('api_single_inspection'), {
            'product_id': self.product.id,
            'image': upload
        })
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['processing_status'], 'FAILED')
        self.assertIn('exceed the maximum allowed', data['failure_reason'])

    # --------------------------------------------------------------------------
    # 5. FILE SIZE VALIDATION (> 5 MiB)
    # --------------------------------------------------------------------------
    def test_file_size_validation_rejected(self):
        # Create actual 5.1 MiB payload
        payload = b"\x89PNG\r\n\x1a\n" + b"\x00" * (5 * 1024 * 1024 + 100)
        oversized = SimpleUploadedFile("large_plate.png", payload, content_type="image/png")

        response = self.client_eng.post(reverse('api_single_inspection'), {
            'product_id': self.product.id,
            'image': oversized
        })

        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['processing_status'], 'FAILED')
        self.assertIn('exceeds the maximum allowed limit of 5.0 MiB', data['failure_reason'])

    # --------------------------------------------------------------------------
    # 6. BATCH SIZE VALIDATION: EMPTY AND OVERSIZED
    # --------------------------------------------------------------------------
    def test_empty_batch_rejected(self):
        response = self.client_eng.post(reverse('api_batch_inspection'), {
            'product_id': self.product.id
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn('Empty batch rejected', response.json()['error'])

    def test_oversized_batch_rejected(self):
        files = []
        for i in range(11):  # 11 files (> 10)
            img_data = self.create_in_memory_image(64, 64).getvalue()
            files.append(SimpleUploadedFile(f"plate_{i}.png", img_data, content_type="image/png"))

        response = self.client_eng.post(reverse('api_batch_inspection'), {
            'product_id': self.product.id,
            'images': files
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn('exceeds the maximum allowed limit of 10 images', response.json()['error'])

    # --------------------------------------------------------------------------
    # 7. MIXED VALID AND INVALID BATCH PROCESSING (FAILURE DOES NOT BLOCK OTHERS)
    # --------------------------------------------------------------------------
    def test_mixed_valid_and_invalid_batch_processing(self):
        # File 1: Valid in-memory test image
        valid_upload = SimpleUploadedFile(
            "test_plate.png",
            self.create_in_memory_image(128, 128).getvalue(),
            content_type="image/png",
        )

        # File 2: Invalid corrupt file
        corrupt_path = self.val_dir / 'corrupt_image.png'
        if corrupt_path.exists():
            with open(corrupt_path, 'rb') as f:
                corrupt_upload = SimpleUploadedFile("corrupt_image.png", f.read(), content_type="image/png")
        else:
            corrupt_upload = SimpleUploadedFile("corrupt_image.png", b"corrupted bytes", content_type="image/png")

        response = self.client_eng.post(reverse('api_batch_inspection'), {
            'product_id': self.product.id,
            'images': [valid_upload, corrupt_upload]
        })

        self.assertEqual(response.status_code, 201)
        batch_data = response.json()
        self.assertEqual(batch_data['total_items'], 2)

        # Check records
        records = batch_data['records']
        valid_rec = next(r for r in records if r['original_filename'] == 'test_plate.png')
        invalid_rec = next(r for r in records if r['original_filename'] == 'corrupt_image.png')

        # Corrupt file failed immediately without stopping valid file
        self.assertEqual(invalid_rec['processing_status'], 'FAILED')
        self.assertIsNotNone(invalid_rec['failure_reason'])

        # Valid file was processed or queued for worker
        self.assertIn(valid_rec['processing_status'], ['QUEUED', 'PROCESSING', 'COMPLETED'])

    # --------------------------------------------------------------------------
    # 8. BATCH STATUS UPDATES & RESULT PERSISTENCE ACROSS RELOAD
    # --------------------------------------------------------------------------
    def test_batch_status_persistence_after_reload(self):
        batch = InspectionBatch.objects.create(
            submitting_engineer=self.engineer_user,
            product=self.product,
            total_items=1
        )
        rec = InspectionRecord.objects.create(
            batch=batch,
            product=self.product,
            original_filename='test_plate.png',
            original_predicted_class='Normal',
            confidence_score=0.985,
            defect_probability=0.015,
            model_version='BIT-PLATE-CV-1.0',
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        # First request (initial load)
        res1 = self.client_eng.get(reverse('api_batch_status', kwargs={'batch_id': batch.id}))
        self.assertEqual(res1.status_code, 200)
        data1 = res1.json()
        self.assertEqual(data1['completed_count'], 1)
        self.assertEqual(data1['records'][0]['original_predicted_class'], 'Normal')

        # Second request (simulating page reload or later visit)
        res2 = self.client_eng.get(reverse('api_batch_status', kwargs={'batch_id': batch.id}))
        self.assertEqual(res2.status_code, 200)
        data2 = res2.json()
        self.assertEqual(data1, data2)  # Perfectly persisted!

    # --------------------------------------------------------------------------
    # 9. SUPERVISOR-ONLY REVIEW: SUCCESSFUL SUPERVISOR REVIEW
    # --------------------------------------------------------------------------
    def test_supervisor_review_confirmation_and_correction(self):
        rec = InspectionRecord.objects.create(
            product=self.product,
            original_filename='plate_review_test.png',
            original_predicted_class='Defective',
            confidence_score=0.991,
            defect_probability=0.991,
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        # Supervisor confirms prediction
        res = self.client_sup.post(
            reverse('api_supervisor_review', kwargs={'record_id': rec.id}),
            data={'reviewed_class': 'Defective', 'review_comment': 'Defect confirmed; mechanical pit visible.'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        rec.refresh_from_db()
        self.assertEqual(rec.review_status, 'CONFIRMED')
        self.assertEqual(rec.reviewer, self.supervisor_user)
        self.assertEqual(rec.review_comment, 'Defect confirmed; mechanical pit visible.')

        # Supervisor corrects prediction
        res_corr = self.client_sup.post(
            reverse('api_supervisor_review', kwargs={'record_id': rec.id}),
            data={'reviewed_class': 'Normal', 'review_comment': 'Correcting: reflection artifact, surface is smooth.'},
            content_type='application/json'
        )
        self.assertEqual(res_corr.status_code, 200)
        rec.refresh_from_db()
        self.assertEqual(rec.review_status, 'CORRECTED')
        self.assertEqual(rec.reviewed_class, 'Normal')

    # --------------------------------------------------------------------------
    # 10. ENGINEER REVIEW ATTEMPT DENIED BY BACKEND (HTTP 403)
    # --------------------------------------------------------------------------
    def test_engineer_review_attempt_denied_by_backend(self):
        rec = InspectionRecord.objects.create(
            product=self.product,
            original_filename='eng_attempt.png',
            original_predicted_class='Defective',
            confidence_score=0.95,
            defect_probability=0.95,
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        # Engineer attempts to call supervisor review API
        res = self.client_eng.post(
            reverse('api_supervisor_review', kwargs={'record_id': rec.id}),
            data={'reviewed_class': 'Normal', 'review_comment': 'Illegal engineer attempt'},
            content_type='application/json'
        )
        # MUST return 403 Forbidden
        self.assertEqual(res.status_code, 403)

        # Verify no review fields were modified
        rec.refresh_from_db()
        self.assertEqual(rec.review_status, 'PENDING')
        self.assertIsNone(rec.reviewed_class)
        self.assertIsNone(rec.reviewer)

    # --------------------------------------------------------------------------
    # 11. ORIGINAL AI PREDICTIONS REMAIN UNCHANGED AFTER SUPERVISOR REVIEW
    # --------------------------------------------------------------------------
    def test_original_predictions_immutable_after_review(self):
        orig_pred = 'Defective'
        orig_conf = 0.9782
        orig_prob = 0.9782
        orig_ver = 'BIT-PLATE-CV-1.0'

        rec = InspectionRecord.objects.create(
            product=self.product,
            original_filename='immutable_test.png',
            original_predicted_class=orig_pred,
            confidence_score=orig_conf,
            defect_probability=orig_prob,
            model_version=orig_ver,
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        # Supervisor corrects prediction to Normal
        self.client_sup.post(
            reverse('api_supervisor_review', kwargs={'record_id': rec.id}),
            data={'reviewed_class': 'Normal', 'review_comment': 'Correcting AI error'},
            content_type='application/json'
        )

        rec.refresh_from_db()
        # Original AI values must remain 100% identical
        self.assertEqual(rec.original_predicted_class, orig_pred)
        self.assertEqual(rec.confidence_score, orig_conf)
        self.assertEqual(rec.defect_probability, orig_prob)
        self.assertEqual(rec.model_version, orig_ver)

        # Reviewed fields are separate
        self.assertEqual(rec.reviewed_class, 'Normal')
        self.assertEqual(rec.review_status, 'CORRECTED')

    # --------------------------------------------------------------------------
    # 12. ROLE PAGE ACCESS CHECKS
    # --------------------------------------------------------------------------
    def test_engineer_cannot_access_supervisor_reviews_page(self):
        # Engineer visits /reviews/ URL
        response = self.client_eng.get(reverse('supervisor_reviews'))
        self.assertEqual(response.status_code, 403)

    def test_supervisor_can_access_reviews_page(self):
        response = self.client_sup.get(reverse('supervisor_reviews'))
        self.assertEqual(response.status_code, 200)

    # --------------------------------------------------------------------------
    # 13. MODEL PERFORMANCE METRICS COMPUTATION (60 SAMPLES)
    # --------------------------------------------------------------------------
    def test_benchmark_metrics_unavailable_without_real_dataset(self):
        metrics = get_benchmark_status()
        self.assertFalse(metrics['available'])
        self.assertEqual(metrics['total_samples'], 0)
        self.assertIn('labeled real-world evaluation dataset', metrics['message'])

        page_response = self.client_eng.get(reverse('model_performance'))
        self.assertEqual(page_response.status_code, 200)
        self.assertContains(page_response, 'Benchmark metrics are not available')
        self.assertNotContains(page_response, '100.0%')

        api_response = self.client_eng.get(reverse('api_model_performance'))
        self.assertEqual(api_response.status_code, 200)
        self.assertFalse(api_response.json()['available'])

    # --------------------------------------------------------------------------
    # 14. HISTORY SEARCH & FILTERS
    # --------------------------------------------------------------------------
    def test_history_search_and_filters(self):
        rec1 = InspectionRecord.objects.create(
            product=self.product,
            original_filename='alpha_plate.png',
            original_predicted_class='Normal',
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )
        rec2 = InspectionRecord.objects.create(
            product=self.product,
            original_filename='beta_plate.png',
            original_predicted_class='Defective',
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        # Search by filename
        res_search = self.client_eng.get(reverse('inspection_history') + '?q=alpha')
        self.assertEqual(res_search.status_code, 200)
        self.assertIn(rec1, res_search.context['records'])
        self.assertNotIn(rec2, res_search.context['records'])

        # Search by ID
        res_id_search = self.client_eng.get(reverse('inspection_history') + f'?q={rec2.id}')
        self.assertEqual(res_id_search.status_code, 200)
        self.assertIn(rec2, res_id_search.context['records'])
        self.assertNotIn(rec1, res_id_search.context['records'])

        # Filter by prediction
        res_filter = self.client_eng.get(reverse('inspection_history') + '?prediction=Defective')
        self.assertEqual(res_filter.status_code, 200)
        self.assertIn(rec2, res_filter.context['records'])
        self.assertNotIn(rec1, res_filter.context['records'])

    # --------------------------------------------------------------------------
    # 15. CSV REPORT EXPORT
    # --------------------------------------------------------------------------
    def test_csv_report_export(self):
        InspectionRecord.objects.create(
            product=self.product,
            original_filename='csv_test_plate.png',
            original_predicted_class='Normal',
            confidence_score=0.994,
            defect_probability=0.006,
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        res = self.client_eng.get(reverse('export_inspections_csv'))
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res['Content-Type'], 'text/csv; charset=utf-8')
        self.assertIn('attachment; filename="vq_inspection_report_', res['Content-Disposition'])

        content = res.content.decode('utf-8')
        self.assertIn('Inspection ID,Product ID,Product Name,Original Filename', content)
        self.assertIn('csv_test_plate.png', content)
        self.assertIn('P-PLATE01', content)

    # --------------------------------------------------------------------------
    # 16. INSPECTION DETAIL VIEW & ACCESS CONTROL
    # --------------------------------------------------------------------------
    def test_inspection_detail_view_permissions(self):
        other_eng = User.objects.create_user(username='other_eng', password='password123')
        UserProfile.objects.create(user=other_eng, role='ENGINEER')
        client_other = Client()
        client_other.login(username='other_eng', password='password123')

        rec = InspectionRecord.objects.create(
            product=self.product,
            original_filename='detail_test.png',
            original_predicted_class='Defective',
            confidence_score=0.98,
            defect_probability=0.98,
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        # Owner engineer can view
        res_owner = self.client_eng.get(reverse('inspection_detail', kwargs={'record_id': rec.id}))
        self.assertEqual(res_owner.status_code, 200)
        self.assertContains(res_owner, 'detail_test.png')

        # Supervisor can view
        res_sup = self.client_sup.get(reverse('inspection_detail', kwargs={'record_id': rec.id}))
        self.assertEqual(res_sup.status_code, 200)

        # Other engineer is denied
        res_other = client_other.get(reverse('inspection_detail', kwargs={'record_id': rec.id}))
        self.assertEqual(res_other.status_code, 403)

    # --------------------------------------------------------------------------
    # 17. PDF REPORT GENERATION & ACCESS PERMISSIONS
    # --------------------------------------------------------------------------
    def test_pdf_report_generation_and_access(self):
        rec = InspectionRecord.objects.create(
            product=self.product,
            original_filename='pdf_test.png',
            original_predicted_class='Defective',
            confidence_score=0.97,
            defect_probability=0.97,
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED',
            inference_time_ms=12.4
        )

        # Owner engineer can download PDF
        res_owner = self.client_eng.get(reverse('export_inspection_pdf', kwargs={'record_id': rec.id}))
        self.assertEqual(res_owner.status_code, 200)
        self.assertEqual(res_owner['Content-Type'], 'application/pdf')
        self.assertIn('attachment; filename="inspection_', res_owner['Content-Disposition'])
        self.assertTrue(res_owner.content.startswith(b'%PDF'))

        # Supervisor can download any record's PDF
        res_sup = self.client_sup.get(reverse('export_inspection_pdf', kwargs={'record_id': rec.id}))
        self.assertEqual(res_sup.status_code, 200)
        self.assertEqual(res_sup['Content-Type'], 'application/pdf')

        # Other engineer is denied
        other_eng = User.objects.create_user(username='other_eng_pdf', password='password123')
        UserProfile.objects.create(user=other_eng, role='ENGINEER')
        client_other = Client()
        client_other.login(username='other_eng_pdf', password='password123')
        res_other = client_other.get(reverse('export_inspection_pdf', kwargs={'record_id': rec.id}))
        self.assertEqual(res_other.status_code, 403)

    # --------------------------------------------------------------------------
    # 18. HISTORY DATE RANGE FILTERING
    # --------------------------------------------------------------------------
    def test_history_date_filtering(self):
        from django.utils import timezone
        from datetime import timedelta

        # Create record today
        today = timezone.now().date()
        rec_today = InspectionRecord.objects.create(
            product=self.product,
            original_filename='today_plate.png',
            original_predicted_class='Normal',
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )

        # Filter by today's date range
        res = self.client_eng.get(
            reverse('inspection_history') + f'?date_from={today}&date_to={today}'
        )
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, 'today_plate.png')

        # Filter by yesterday only (should exclude today's plate)
        yesterday = today - timedelta(days=1)
        res_past = self.client_eng.get(
            reverse('inspection_history') + f'?date_from={yesterday}&date_to={yesterday}'
        )
        self.assertEqual(res_past.status_code, 200)
        self.assertNotContains(res_past, 'today_plate.png')

    # --------------------------------------------------------------------------
    # 19. DASHBOARD ANALYTICS DEFECT AND NORMAL PERCENTAGES
    # --------------------------------------------------------------------------
    def test_dashboard_analytics_defect_and_normal_percentages(self):
        # Create 1 Normal and 3 Defective
        InspectionRecord.objects.create(
            product=self.product, original_filename='norm_1.png',
            original_predicted_class='Normal', submitting_engineer=self.engineer_user,
            processing_status='COMPLETED'
        )
        for i in range(3):
            InspectionRecord.objects.create(
                product=self.product, original_filename=f'def_{i}.png',
                original_predicted_class='Defective', submitting_engineer=self.engineer_user,
                processing_status='COMPLETED'
            )

        res = self.client_eng.get(reverse('dashboard'))
        self.assertEqual(res.status_code, 200)
        # Total completed = 4. Normal = 1 (25.0%), Defective = 3 (75.0%)
        self.assertEqual(res.context['defect_percentage'], 75.0)
        self.assertEqual(res.context['normal_percentage'], 25.0)
        self.assertEqual(res.context['defective_count'], 3)
        self.assertEqual(res.context['normal_count'], 1)
        self.assertIn('daily_labels', res.context)
        self.assertIn('weekly_labels', res.context)

    # --------------------------------------------------------------------------
    # 20. MODEL INFERENCE LATENCY TRACKING
    # --------------------------------------------------------------------------
    def test_model_inference_latency_tracking(self):
        uploaded_file = SimpleUploadedFile(
            name='latency_test.png',
            content=self.create_in_memory_image(256, 256).getvalue(),
            content_type='image/png',
        )

        res = self.client_eng.post(
            reverse('api_single_inspection'),
            {'image': uploaded_file, 'product_id': self.product.product_id},
            format='multipart'
        )
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertIn('inference_time_ms', data)
        self.assertGreater(data['inference_time_ms'], 0.0)

    # --------------------------------------------------------------------------
    # 21. API OWNERSHIP & DEMO SWITCH SECURITY ENFORCEMENT
    # --------------------------------------------------------------------------
    def test_api_detail_and_batch_ownership_enforced(self):
        other_eng = User.objects.create_user(username='other_eng_api', password='password123')
        UserProfile.objects.create(user=other_eng, role='ENGINEER')
        client_other = Client()
        client_other.login(username='other_eng_api', password='password123')

        batch = InspectionBatch.objects.create(
            submitting_engineer=self.engineer_user,
            product=self.product,
            total_items=1,
        )
        rec = InspectionRecord.objects.create(
            batch=batch,
            product=self.product,
            original_filename='private_plate.png',
            original_predicted_class='Normal',
            submitting_engineer=self.engineer_user,
            processing_status='COMPLETED',
        )

        # Other engineer denied from API record detail and API batch status
        self.assertEqual(client_other.get(reverse('api_inspection_detail', kwargs={'record_id': rec.id})).status_code, 403)
        self.assertEqual(client_other.get(reverse('api_batch_status', kwargs={'batch_id': batch.id})).status_code, 403)

        # Owner engineer and supervisor allowed
        self.assertEqual(self.client_eng.get(reverse('api_inspection_detail', kwargs={'record_id': rec.id})).status_code, 200)
        self.assertEqual(self.client_sup.get(reverse('api_inspection_detail', kwargs={'record_id': rec.id})).status_code, 200)
        self.assertEqual(self.client_sup.get(reverse('api_batch_status', kwargs={'batch_id': batch.id})).status_code, 200)

    def test_quick_switch_disabled_by_default(self):
        res = self.client_eng.get(reverse('quick_switch', kwargs={'username': 'admin'}))
        self.assertEqual(res.status_code, 403)

