import os
import io
import time
import numpy as np
import requests
from PIL import Image
from dotenv import load_dotenv

load_dotenv()

BASE_URL = os.getenv("VQ_BASE_URL", "http://127.0.0.1:8080")


def _get_password(role_key):
    val = os.getenv(f"VQ_{role_key}_PASSWORD") or os.getenv(f"SEED_{role_key}_PASSWORD")
    if not val:
        raise RuntimeError(
            f"Set VQ_{role_key}_PASSWORD or SEED_{role_key}_PASSWORD environment variable before running verification."
        )
    return val


def _login(session, username, password):
    session.get(f"{BASE_URL}/logout/")
    session.get(f"{BASE_URL}/login/")
    csrf_token = session.cookies.get("csrftoken")
    resp = session.post(
        f"{BASE_URL}/login/",
        data={
            "username": username,
            "password": password,
            "csrfmiddlewaretoken": csrf_token,
        },
        headers={"Referer": f"{BASE_URL}/login/"},
        allow_redirects=True,
    )
    assert resp.status_code == 200 and "/login/" not in resp.url, f"Login failed for {username}"
    return session.cookies.get("csrftoken")


def test_live_inspections_and_celery():
    eng_pass = _get_password("ENGINEER")
    sup_pass = _get_password("SUPERVISOR")

    session = requests.Session()

    print("\n--- Testing Single Image Inspection via API (Normal & Defective) ---")
    csrf_token = _login(session, "engineer", eng_pass)

    # 1a. Uniform plate image -> Normal prediction
    normal_buf = io.BytesIO()
    Image.new("RGB", (256, 256), color=(180, 180, 180)).save(normal_buf, format="PNG")
    normal_buf.seek(0)
    resp = session.post(
        f"{BASE_URL}/api/inspections/single/",
        files={"image": ("smoke_normal.png", normal_buf, "image/png")},
        headers={"X-CSRFToken": csrf_token},
    )
    assert resp.status_code == 201, f"Failed single inspection upload: {resp.text}"
    single_res = resp.json()
    assert single_res["original_predicted_class"] == "Normal", f"Expected Normal, got {single_res}"
    print("[OK] Single inspection (Normal) succeeded:")
    print(f"     ID: {single_res['id']}")
    print(f"     Predicted Class: {single_res['original_predicted_class']}")
    print(f"     Confidence: {single_res['confidence_percent']}% | Defect Prob: {single_res['defect_probability_percent']}%")
    print(f"     Inference Latency: {single_res['inference_time_ms']} ms")
    single_record_id = single_res["id"]

    # 1b. Scratched plate image -> Defective prediction
    arr = np.full((128, 128, 3), 180, dtype=np.uint8)
    arr[35:95, 62:65] = 20
    defect_buf = io.BytesIO()
    Image.fromarray(arr).save(defect_buf, format="PNG")
    defect_buf.seek(0)
    resp_def = session.post(
        f"{BASE_URL}/api/inspections/single/",
        files={"image": ("smoke_defect.png", defect_buf, "image/png")},
        headers={"X-CSRFToken": csrf_token},
    )
    assert resp_def.status_code == 201, f"Failed defective inspection upload: {resp_def.text}"
    def_res = resp_def.json()
    assert def_res["original_predicted_class"] == "Defective", f"Expected Defective, got {def_res}"
    print(f"[OK] Single inspection (Defective) succeeded: Confidence={def_res['confidence_percent']}%, Defect Prob={def_res['defect_probability_percent']}%")

    print("\n--- Testing Mixed Batch Upload (Valid + Corrupt Isolation) ---")
    valid_batch_1 = io.BytesIO()
    Image.new("RGB", (256, 256), color=(120, 120, 120)).save(valid_batch_1, format="PNG")
    valid_batch_1.seek(0)
    valid_batch_2 = io.BytesIO()
    Image.new("RGB", (256, 256), color=(150, 150, 150)).save(valid_batch_2, format="PNG")
    valid_batch_2.seek(0)
    with open("Validation/corrupt_image.png", "rb") as corrupt_image:
        files_to_send = [
            ("images", ("smoke_test_1.png", valid_batch_1, "image/png")),
            ("images", ("smoke_test_2.png", valid_batch_2, "image/png")),
            ("images", ("corrupt_image.png", corrupt_image, "image/png")),
        ]
        resp = session.post(
            f"{BASE_URL}/api/inspections/batch/",
            files=files_to_send,
            headers={"X-CSRFToken": csrf_token},
        )
    assert resp.status_code == 201, f"Failed batch upload: {resp.text}"
    batch_res = resp.json()
    batch_id = batch_res["id"]
    print(f"[OK] Batch created (ID: {batch_id}) with {batch_res['total_items']} items.")

    print("     Polling batch processing status...")
    batch_status = None
    for attempt in range(15):
        st_resp = session.get(f"{BASE_URL}/api/batches/{batch_id}/status/")
        assert st_resp.status_code == 200
        batch_status = st_resp.json()
        print(f"     [t={attempt}s] Completed: {batch_status['completed_count']} | Failed: {batch_status['failed_count']} | Processing: {batch_status['processing_count']}")
        if batch_status["is_finished"]:
            break
        time.sleep(1)

    assert batch_status and batch_status["is_finished"], "Batch did not finish within timeout"
    assert batch_status["completed_count"] == 2, f"Expected 2 completed, got {batch_status['completed_count']}"
    assert batch_status["failed_count"] == 1, f"Expected 1 failed (corrupt image), got {batch_status['failed_count']}"
    print("[OK] Batch processing completed cleanly (works with Celery/Redis or inline fallback)!")

    print("\n--- Testing Security: Engineer Review Denial (HTTP 403) ---")
    resp = session.post(
        f"{BASE_URL}/api/inspections/{single_record_id}/review/",
        json={"reviewed_class": "Defective", "review_comment": "Engineer illegal review"},
        headers={"X-CSRFToken": csrf_token},
    )
    assert resp.status_code == 403, f"Expected 403 Forbidden for Engineer, got {resp.status_code}"
    print(f"[OK] Engineer review attempt denied with HTTP {resp.status_code} Forbidden.")

    print("\n--- Testing Supervisor Review (Confirm + Correct & Immutable AI Check) ---")
    csrf_token = _login(session, "supervisor", sup_pass)

    # Confirm Normal prediction
    resp = session.post(
        f"{BASE_URL}/api/inspections/{single_record_id}/review/",
        json={"reviewed_class": "Normal", "review_comment": "Supervisor signoff: Confirmed clean surface."},
        headers={"X-CSRFToken": csrf_token},
    )
    assert resp.status_code == 200, f"Expected 200 OK for Supervisor, got {resp.status_code}"
    rev_data = resp.json()
    assert rev_data["review_status"] == "CONFIRMED"
    assert rev_data["reviewer_username"] == "supervisor"
    assert rev_data["original_predicted_class"] == "Normal"
    assert rev_data["confidence_score"] == single_res["confidence_score"]

    # Correct prediction while preserving original AI verdict
    resp_corr = session.post(
        f"{BASE_URL}/api/inspections/{single_record_id}/review/",
        json={"reviewed_class": "Defective", "review_comment": "Supervisor correction: edge micro-pit found."},
        headers={"X-CSRFToken": csrf_token},
    )
    assert resp_corr.status_code == 200
    corr_data = resp_corr.json()
    assert corr_data["review_status"] == "CORRECTED"
    assert corr_data["reviewed_class"] == "Defective"
    assert corr_data["original_predicted_class"] == "Normal"
    print("[OK] Supervisor confirm & correct verified; original AI prediction preserved unchanged.")

    # Check Inspection Detail View
    detail_resp = session.get(f"{BASE_URL}/inspections/{single_record_id}/")
    assert detail_resp.status_code == 200, f"Expected 200 OK for detail view, got {detail_resp.status_code}"
    assert "Original AI Model Prediction" in detail_resp.text
    print(f"[OK] Inspection Detail page verified for record {single_record_id}.")

    # Check CSV Export as Supervisor
    csv_resp = session.get(f"{BASE_URL}/history/export/csv/")
    assert csv_resp.status_code == 200, f"Expected 200 OK for CSV export, got {csv_resp.status_code}"
    assert "Inspection ID,Product ID" in csv_resp.text
    print("[OK] Standardized CSV inspection report successfully generated.")

    # Check Downloadable PDF Audit Report
    pdf_resp = session.get(f"{BASE_URL}/inspections/{single_record_id}/export/pdf/")
    assert pdf_resp.status_code == 200, f"Expected 200 OK for PDF export, got {pdf_resp.status_code}"
    assert pdf_resp.headers.get("Content-Type") == "application/pdf"
    assert pdf_resp.content.startswith(b"%PDF")
    print(f"[OK] Official PDF Audit Report generated and verified (Size: {len(pdf_resp.content)} bytes).")

    print("\n=============================================================")
    print("   END-TO-END DEMONSTRATION & PIPELINE VERIFIED!             ")
    print("=============================================================")


if __name__ == "__main__":
    test_live_inspections_and_celery()
