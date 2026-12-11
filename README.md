# AI Visual Quality Inspection System

A production-grade Python Full Stack web application engineered for the **Round 2 Hackathon Challenge**. This application enables manufacturing engineers to screen metal plate components for surface defects (scratches and pits) using computer vision, processes high-throughput image batches in the background, and provides supervisors with a dedicated quality review board.

---

## 1. System Overview & Product Details

- **Target Product SKU**: `P-PLATE01`
- **Product Name**: Demonstration Metal Plate
- **Description**: Synthetic centered plate with scratches or pits
- **Classes**: `Normal` (Class 0) and `Defective` (Class 1)
- **Model Version**: `BIT-PLATE-CV-1.0`
- **Decision Rule**: Defective when defect probability $\ge 0.50$; otherwise Normal
- **Model Architecture**: Standardized 17-dimensional image features with frozen logistic regression weights (`Model/classifier.npz`, executed via `Model/inference.py`)

---

## 2. Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Bootstrap 5.3, Bootstrap Icons, Chart.js
- **Backend**: Python 3.12, Django 6.1.2, Django REST Framework 3.18.3
- **Database**: PostgreSQL 17/18 (automatic fallback to SQLite `db.sqlite3` if PostgreSQL is not running)
- **Background Tasks (Optional)**: Celery 5.6.3 with Redis 8.1.0 broker (automatic inline fallback if Redis is not running)
- **Computer Vision / AI**: NumPy 2.3.5, Pillow 12.3.0 (Zero external/paid APIs)

---

## 3. Role-Based Access Control (RBAC)

The application enforces strict backend role verification across both Django views and REST API endpoints. No passwords are hardcoded in the source code — passwords are generated cleanly (or read from `.env` overrides) when running `python manage.py seed_data`:

| Role | Username | Password Source | Key Permissions & Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | Printed by `seed_data` or `SEED_ADMIN_PASSWORD` in `.env` | Full system oversight; register/manage products; inspect architecture diagnostics; view all records. |
| **Engineer** | `engineer` | Printed by `seed_data` or `SEED_ENGINEER_PASSWORD` in `.env` | Select `P-PLATE01`; run single image inspections; dispatch 1–10 batch uploads; view personal history. **Strictly denied from reviewing or altering predictions.** |
| **Supervisor** | `supervisor` | Printed by `seed_data` or `SEED_SUPERVISOR_PASSWORD` in `.env` | View all inspections; filter by prediction and review status; confirm or correct completed predictions; record review comments. **Original AI outputs remain permanently immutable.** |

> **Security Note**: Role quick-switching (`/switch/...`) is disabled by default (`ALLOW_DEMO_SWITCH=False`). Always sign in with proper role credentials via `/login/`.

---

## 4. Key Functional Modules

### A. Strict Image Validation Pipeline
Uploads undergo multi-stage integrity and security verification before touching the model:
1. **File Size**: Rejects files exceeding 5.0 MiB ($5 \times 1024 \times 1024$ bytes).
2. **File Extension**: Accepts `.jpg`, `.jpeg`, and `.png` only.
3. **Decoded Content Verification**: Validates actual image bitstream with Pillow. Detects and rejects fake extensions (e.g., text files disguised as `.jpg`) and truncated/corrupted image streams (`Validation/not_an_image.jpg`, `Validation/corrupt_image.png`).
4. **Dimension Bounds**: Validates that image dimensions fall between $64 \times 64$ and $4096 \times 4096$ pixels inclusive (`Validation/too_small.png` 32×32 is rejected).
5. **Failure Isolation**: Invalid files are persisted to the audit log as `FAILED` records with human-readable error messages. An invalid file in a batch never blocks valid items.

### B. Single Image Inspection
- Live client-side preview with drag-and-drop support.
- Real-time classification verdict (`Normal` vs `Defective`).
- Animated visual progress meters for **Model Confidence** and **Defect Probability**.
- Permanent database persistence with submission timestamp, engineer username, and unique UUID.

### C. Background Batch Inspection (Celery + Redis)
- Accepts 1 to 10 images per batch (empty batches and batches > 10 files rejected).
- Dispatches asynchronous Celery worker tasks via Redis queue.
- Live client polling displays individual item states: `Queued`, `Processing`, `Completed`, `Failed`.
- **Reload Persistence**: Active batch state is preserved in URL parameters and local storage; refreshing the page re-renders all completed/failed items without losing state.

### D. Supervisor Quality Review Board
- Protected by backend permissions (`IsSupervisorRole` / `@supervisor_required`). Engineer review attempts receive **HTTP 403 Forbidden**.
- Filter records by AI prediction (`All`, `Normal`, `Defective`) and review status (`All`, `Pending`, `Confirmed`, `Corrected`).
- Review modal provides confirmation or correction actions with optional notes.
- **AI Immutability Guarantee**: Original predicted class, confidence score, defect probability, and model version are strictly read-only and permanently preserved.

### E. Model Performance & Benchmark (`/performance/`)
No benchmark scores are displayed because a representative, labeled real-world evaluation dataset has not been supplied. Add verified ground-truth labels before calculating recall, accuracy, or a confusion matrix. The bundled reference model is educational and is not validated for production inspection.

### F. Inspection History, Search & Industrial CSV Export (`/history/`)
- Filter by date range (`date_from` and `date_to`), prediction (`Normal`, `Defective`), review status (`Pending`, `Reviewed`, `Confirmed`, `Corrected`), or operational status (`Queued`, `Processing`, `Completed`, `Failed`).
- Instant live search by original filename or inspection UUID.
- Role-scoped: Engineers view their personal inspection records; Supervisors and Administrators inspect all records across the facility.
- **Export to CSV**: Generates a standardized, auditable industrial CSV report (`/history/export/csv/`) with full AI analysis, inference latency (ms), and supervisor quality timestamps.

### G. Inspection Audit Detail Page & Side-by-Side Review Comparison (`/inspections/<uuid>/`)
- High-resolution visual inspection viewer with file dimensions and byte counts.
- **Prediction Review Comparison**: Side-by-side display comparing the immutable original AI prediction directly against supervisor review actions, prominently highlighting whether the prediction was **Confirmed** or **Corrected**.
- **Defect Alert Callout**: Prominently highlights detected anomalies requiring supervisory signoff.
- **Defect Localization Technical Callout**: Clearly documents that the procedural feature pipeline performs image-level classification, avoiding fabricated bounding boxes or fake spatial coordinates.
- Inline review decision form for supervisors with instant signoff submission.
- Access protected: Engineers can only view their own submitted inspection records.

### H. Downloadable PDF Audit Reports (`/inspections/<uuid>/export/pdf/`)
- Professional, publication-ready PDF inspection reports built with **ReportLab**.
- Formatted with industrial metadata: Inspection ID, submission timestamp, submitting engineer, target product SKU (`P-PLATE01`), and model version (`BIT-PLATE-CV-1.0`).
- Embeds the uploaded metal plate specimen alongside classification verdict, confidence percentage, defect probability, and inference execution latency (ms).
- Includes the complete supervisor audit trail (reviewer identity, timestamp, review status, and engineering signoff comments) and formal regulatory compliance disclaimers.

### I. Factory Inspection Analytics & Defect Alerts (`/dashboard/`)
- **Inspection Analytics**: Real-time aggregation of total inspections, Defect Rate (%) and Normal Rate (%) computed from actual database records.
- **Trend Visualizations**: Daily 7-day trend line chart and 4-week inspection volume bar chart powered by Chart.js.
- **Latency Monitoring**: Average model inference latency tracked across all factory evaluations.
- **Defect Alert System**: Topbar notification bell displaying unreviewed defect counts and recent alerts with client-side deduplication (`localStorage`), alongside real-time alert banners across single inspection and detail views.

---

## 5. Step-by-Step Setup & Running in VS Code (Windows)

### Prerequisites
- Windows 10/11 with **VS Code**
- Python 3.12+
- **Optional:** PostgreSQL 17/18 on port 5432 (if unavailable, Django automatically falls back to `db.sqlite3`)
- **Optional:** Redis Server & Celery Worker (if unavailable, batches automatically run inline without blocking)

### Step 1: Open Project in VS Code Terminal
1. Open the folder `c:\Users\DSBA\Desktop\VQ Inspection` in VS Code.
2. Open a PowerShell terminal (`Ctrl + `` `). VS Code is preconfigured via `.vscode/settings.json` to select `.\venv\Scripts\python.exe`.

```powershell
cd "c:\Users\DSBA\Desktop\VQ Inspection"
```

### Step 2: Activate Virtual Environment & Verify Dependencies
```powershell
.\venv\Scripts\Activate.ps1
# If installing fresh or verifying packages:
pip install -r requirements.txt
```

### Step 3: Environment File (`.env`)
Copy `.env.example` to `.env` if `.env` is missing, and configure your own secret key / DB password if using PostgreSQL:
```powershell
Copy-Item .env.example .env
```

### Step 4: Database Migrations & Seeding Roles
```powershell
# Apply database migrations (PostgreSQL if running, else automatic SQLite fallback)
python manage.py migrate

# Seed product P-PLATE01 and create Admin / Engineer / Supervisor accounts
# Passwords are generated randomly and printed once (or read from SEED_*_PASSWORD in .env)
python manage.py seed_data
```
*(Write down the passwords printed in the terminal for `admin`, `engineer`, and `supervisor`, or run `python manage.py seed_data --reset-passwords` anytime to regenerate them.)*

### Step 5: Run the Web Application (Quickest Mode — No Redis Needed)
```powershell
.\venv\Scripts\Activate.ps1
python manage.py runserver 127.0.0.1:8080
```
*(Or double-click [run_application.bat](run_application.bat) or press `F5` in VS Code using `.vscode/launch.json`.)*

Open in your browser:
```text
http://127.0.0.1:8080/
```

---

### Optional: Installing & Running Redis + Celery for Asynchronous Background Batches
By default, if Redis is not running, batch uploads automatically execute inline so the application always works. To enable true background queue workers with Redis + Celery on Windows:

1. **Install Redis for Windows** (one-time setup):
   ```powershell
   winget install taizod1024.redis-windows-fork
   ```
2. **Terminal 1 — Start Redis Server**:
   ```powershell
   .\start_redis.bat
   ```
3. **Terminal 2 — Start Celery Worker**:
   ```powershell
   cd "c:\Users\DSBA\Desktop\VQ Inspection"
   .\venv\Scripts\Activate.ps1
   celery -A vq_project worker -l info -P solo
   ```
   *(Or run `.\start_celery.bat`)*
4. **Terminal 3 — Start Django Web Server**:
   ```powershell
   cd "c:\Users\DSBA\Desktop\VQ Inspection"
   .\venv\Scripts\Activate.ps1
   python manage.py runserver 127.0.0.1:8080
   ```

---

## 6. Running the Automated Test Suite

A complete test suite covering all 25 verification scenarios is included in `quality_inspection/tests.py`:

```powershell
# Run all tests
python manage.py test quality_inspection --noinput -v 2

# Or use the one-click batch script
.\run_tests.bat
```

### Verified Test Cases:
1. `test_valid_image_upload_and_single_prediction` — Validates image and verifies prediction output.
2. `test_invalid_image_rejection_fake_extension` — Verifies rejection of non-image files with fake extensions (`not_an_image.jpg`).
3. `test_corrupted_image_rejection` — Verifies rejection of truncated PNG images (`corrupt_image.png`).
4. `test_dimension_validation_too_small` — Verifies rejection of images $< 64\times 64$ pixels (`too_small.png`).
5. `test_dimension_validation_too_large` — Verifies rejection of images $> 4096\times 4096$ pixels.
6. `test_file_size_validation_rejected` — Verifies rejection of files $> 5.0\text{ MiB}$.
7. `test_empty_batch_rejected` — Verifies rejection of 0-file submissions.
8. `test_oversized_batch_rejected` — Verifies rejection of batches with $> 10$ files.
9. `test_mixed_valid_and_invalid_batch_processing` — Verifies failure isolation (invalid files fail without blocking valid items).
10. `test_batch_status_persistence_after_reload` — Verifies batch state persistence across page reloads.
11. `test_supervisor_review_confirmation_and_correction` — Verifies supervisor ability to confirm and correct predictions.
12. `test_engineer_review_attempt_denied_by_backend` — Verifies backend denial (**HTTP 403 Forbidden**) when an engineer attempts a review.
13. `test_original_predictions_immutable_after_review` — Verifies original AI predictions remain 100% unchanged after supervisor review.
14. `test_engineer_cannot_access_supervisor_reviews_page` — Verifies page-level access control on `/reviews/`.
15. `test_supervisor_can_access_reviews_page` — Verifies supervisor access to review board.
16. `test_benchmark_metrics_unavailable_without_real_dataset` — Verifies that metrics are withheld when no labeled evaluation dataset is available.
17. `test_history_search_and_filters` — Verifies filename and ID searching plus filter toggles.
18. `test_csv_report_export` — Verifies CSV generation with standard headers and valid formatting.
19. `test_inspection_detail_view_permissions` — Verifies owner engineer and supervisor access while blocking unauthorized engineers.
20. `test_pdf_report_generation_and_access` — Verifies PDF report generation, header formatting, and role access controls.
21. `test_history_date_filtering` — Verifies inspection filtering across start and end date boundaries (`date_from`, `date_to`).
22. `test_dashboard_analytics_defect_and_normal_percentages` — Verifies real-time defect % and normal % calculation from database records.
23. `test_model_inference_latency_tracking` — Verifies actual model inference execution latency measurement in milliseconds.
24. `test_api_detail_and_batch_ownership_enforced` — Verifies Engineers cannot inspect other Engineers' records or batches via REST APIs.
25. `test_quick_switch_disabled_by_default` — Verifies passwordless demo role switching is blocked (`HTTP 403`) by default.

---

## 7. Hackathon Live Demonstration Checklist

1. **Product Administration**: Sign in as `admin`, navigate to **Product & System**, verify `P-PLATE01` registration and active Celery/Redis status.
2. **Single Image Inspection**: Sign in as `engineer`, upload an authorized product image, click **Run AI Quality Inspection**, and review the returned prediction, confidence, latency, and defect alert.
3. **Visual Defect Highlighting Explanation**: Note the Defect Localization callout explaining image-level classification without fabricated bounding boxes. Click **Download PDF Report** to view the formatted report.
4. **Mixed Batch Upload**: In **Batch Inspection**, select multiple authorized product images and an invalid file. Click **Start Background Batch Inspection**, watch Celery process items in real time, and confirm the invalid file fails without halting valid items. Refresh the browser to demonstrate state persistence.
5. **Supervisor Review & Comparison**: Sign out and sign in as `supervisor`, open **Supervisor Reviews**, click **Review** on an inspection, change verdict to `Normal`, add a comment, and save. Open the inspection detail view to inspect the **Prediction Review Comparison** card displaying side-by-side original AI vs corrected review with confirmed/corrected highlight badges while the original AI output remains untouched.
6. **Security Enforcement**: Sign out and sign in as `engineer`, attempt to access `/reviews/` directly in the URL bar, and observe the backend return **HTTP 403 Forbidden**.
7. **Model Benchmark**: Navigate to **Model Performance** and confirm benchmark metrics remain unavailable until representative real images with verified ground-truth labels are provided.
8. **Date Filtering & CSV Export**: In **Inspection History**, search for a specific filename or UUID, filter by date range, and click **Export CSV Report** to download an auditable sheet with latency metrics.
9. **Dashboard Analytics & Defect Alerts**: Visit the **Dashboard** to see the total inspection counter, defect rate %, normal rate %, 7-day daily trend chart, 4-week bar chart, and topbar defect alert notification bell.
