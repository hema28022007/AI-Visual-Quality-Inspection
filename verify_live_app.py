import os
import json
import re
import urllib.request
import urllib.parse
import http.cookiejar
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


def _login_user(opener, username, password):
    opener.open(f"{BASE_URL}/logout/") if False else None
    resp = opener.open(f"{BASE_URL}/login/")
    html = resp.read().decode("utf-8")
    csrf_match = re.search(r'name=["\']csrfmiddlewaretoken["\'] value=["\']([^"\']+)["\']', html)
    csrf_token = csrf_match.group(1) if csrf_match else ""

    login_data = urllib.parse.urlencode({
        "csrfmiddlewaretoken": csrf_token,
        "username": username,
        "password": password,
    }).encode("utf-8")

    req = urllib.request.Request(
        f"{BASE_URL}/login/",
        data=login_data,
        headers={"Referer": f"{BASE_URL}/login/"},
    )
    resp = opener.open(req)
    assert "/login/" not in resp.geturl(), f"Login failed for '{username}'. Check credentials."
    return resp


def run_verification():
    eng_pass = _get_password("ENGINEER")
    sup_pass = _get_password("SUPERVISOR")
    adm_pass = _get_password("ADMIN")

    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

    print("=============================================================")
    print("   AI VISUAL QUALITY INSPECTION - LIVE VERIFICATION SUITE   ")
    print("=============================================================")

    # 1 & 2. Login as Engineer
    resp = _login_user(opener, "engineer", eng_pass)
    print(f"[OK] Engineer logged in. Current URL: {resp.geturl()}")

    # 3. Check Dashboard
    resp = opener.open(f"{BASE_URL}/dashboard/")
    assert resp.status == 200
    print("[OK] Operational Dashboard verified (HTTP 200).")

    # 4. Check Single Inspection Page
    resp = opener.open(f"{BASE_URL}/inspect/single/")
    assert resp.status == 200
    print("[OK] Single inspection page accessible for Engineer.")

    # 5. Check Batch Inspection Page
    resp = opener.open(f"{BASE_URL}/inspect/batch/")
    assert resp.status == 200
    print("[OK] Batch inspection page accessible for Engineer.")

    # 6. Verify Engineer CANNOT access Supervisor Review page (HTTP 403)
    try:
        resp = opener.open(f"{BASE_URL}/reviews/")
        raise AssertionError(f"Engineer accessed supervisor reviews (status {resp.status})")
    except urllib.error.HTTPError as e:
        assert e.code == 403, f"Expected 403, got HTTP {e.code}"
        print("[OK] Engineer blocked from /reviews/ (HTTP 403 Forbidden).")

    # 7. Check Model Performance benchmark API
    resp = opener.open(f"{BASE_URL}/api/performance/")
    perf = json.loads(resp.read().decode("utf-8"))
    assert perf["available"] is False
    print(f"[OK] Performance API correctly reports benchmark state: {perf['message']}")

    # 8. Test Search, Filters and CSV Report Export
    resp = opener.open(f"{BASE_URL}/history/?q=inspection&prediction=ALL&review_status=ALL")
    assert resp.status == 200
    print("[OK] History search & filters accessible (HTTP 200).")

    resp = opener.open(f"{BASE_URL}/history/export/csv/")
    assert resp.status == 200
    content_type = resp.headers.get("Content-Type", "")
    assert "text/csv" in content_type, f"Expected text/csv, got {content_type}"
    csv_data = resp.read().decode("utf-8")
    assert "Inspection ID,Product ID,Product Name,Original Filename" in csv_data
    print("[OK] CSV report export verified (HTTP 200, valid industrial format).")

    # 9. Logout and Login as Supervisor
    opener.open(f"{BASE_URL}/logout/")
    _login_user(opener, "supervisor", sup_pass)
    resp = opener.open(f"{BASE_URL}/reviews/")
    assert resp.status == 200
    print("[OK] Supervisor logged in. Supervisor Review board accessible (HTTP 200).")

    # 10. Logout and Login as Administrator
    opener.open(f"{BASE_URL}/logout/")
    _login_user(opener, "admin", adm_pass)
    resp = opener.open(f"{BASE_URL}/products/")
    assert resp.status == 200
    print("[OK] Administrator logged in. Product & System administration accessible (HTTP 200).")

    print("\n=============================================================")
    print("   ALL LIVE APPLICATION VERIFICATION CHECKS PASSED!        ")
    print("=============================================================")


if __name__ == "__main__":
    run_verification()
