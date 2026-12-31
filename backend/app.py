import os
import sys
import uuid
import tempfile
import traceback

from flask import Flask, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
from urllib.parse import urlparse, parse_qs

# Allow Python to find backend files
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BACKEND_DIR)

sys.path.insert(0, BACKEND_DIR)

from qr_detector import detect_qr
from fraud_checker import check_fraud
from database import connect_db, create_table
from message_checker import check_message

FRONTEND_DIR = os.path.join(PROJECT_DIR, "frontend")

UPLOAD_FOLDER = os.path.join(
    tempfile.gettempdir(),
    "upi_shield_uploads"
)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(FRONTEND_DIR, exist_ok=True)

# Create database tables
create_table()

app = Flask(
    __name__,
    static_folder=FRONTEND_DIR,
    static_url_path=""
)


# HOME PAGE
@app.route("/", methods=["GET"])
def home():
    return send_from_directory(FRONTEND_DIR, "index.html")


# QR SCAN
@app.route("/scan", methods=["POST"])
def scan_qr():

    image_path = None

    try:
        if "qr_image" not in request.files:
            return jsonify({"error": "QR image is missing"}), 400

        image = request.files["qr_image"]

        if not image.filename:
            return jsonify({"error": "Please select a QR image"}), 400

        expected_text = request.form.get("expected_amount", "").strip()
        expected_amount = None

        if expected_text:
            try:
                expected_amount = float(expected_text)

                if expected_amount <= 0:
                    return jsonify({"error": "Expected amount must be greater than zero"}), 400

            except ValueError:
                return jsonify({"error": "Enter a valid expected amount"}), 400

        filename = secure_filename(image.filename)

        if not filename:
            return jsonify({"error": "Invalid image filename"}), 400

        image_path = os.path.join(
            UPLOAD_FOLDER,
            str(uuid.uuid4()) + "_" + filename
        )

        image.save(image_path)

        # Decode QR
        qr_data = detect_qr(image_path)

        if not qr_data:
            return jsonify({"error": "QR code could not be detected"}), 400

        # Extract UPI details
        parsed_url = urlparse(qr_data)
        params = parse_qs(parsed_url.query)

        upi_id = params.get("pa", [None])[0]
        qr_amount_text = params.get("am", [None])[0]

        amount = None

        if qr_amount_text is not None:
            try:
                amount = float(qr_amount_text)
            except ValueError:
                return jsonify({"error": "QR contains an invalid amount"}), 400

        # Fraud checking
        fraud_result = check_fraud(
            upi_id,
            amount,
            qr_data,
            expected_amount
        )

        # Save every successful scan
        conn = connect_db()

        try:
            cursor = conn.cursor()

            cursor.execute("""
                INSERT INTO scan_history
                (upi_id, amount, risk_score, status)
                VALUES (?, ?, ?, ?)
            """, (
                upi_id,
                amount,
                fraud_result["risk_score"],
                fraud_result["status"]
            ))

            conn.commit()

        finally:
            conn.close()

        return jsonify({
            "message": "QR scanned successfully",
            "qr_data": qr_data,
            "upi_id": upi_id,
            "qr_amount": amount,
            "expected_amount": expected_amount,
            "fraud_result": fraud_result
        })

    except Exception as error:
        print("SCAN ERROR:")
        traceback.print_exc()

        return jsonify({"error": str(error)}), 500

    finally:
        if image_path and os.path.exists(image_path):
            os.remove(image_path)
# =====================================
# MESSAGE SCAM DETECTION API
# =====================================

@app.route("/scan-message", methods=["POST"])
def scan_message():

    conn = None

    try:
        data = request.get_json(silent=True) or {}

        message = data.get("message", "")

        if not isinstance(message, str) or not message.strip():
            return jsonify({
                "error": "Please enter a message to analyse"
            }), 400

        if len(message) > 10000:
            return jsonify({
                "error": "Message is too long. Maximum 10000 characters allowed."
            }), 400

        result = check_message(message.strip())

        conn = connect_db()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO message_scan_history
            (message, risk_score, status, reasons)
            VALUES (?, ?, ?, ?)
        """, (
            message.strip(),
            result["risk_score"],
            result["status"],
            ", ".join(result["reasons"])
        ))

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Message analysed successfully",
            "analysis": result
        })

    except Exception:
        print("MESSAGE SCAN ERROR:")
        traceback.print_exc()

        return jsonify({
            "error": "Unable to analyse the message"
        }), 500

    finally:
        if conn:
            conn.close()
# HISTORY API
@app.route("/history", methods=["GET"])
def get_history():

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT id, upi_id, amount, risk_score, status, scanned_at
            FROM scan_history
            ORDER BY id DESC
        """)

        records = cursor.fetchall()

        history = []

        for record in records:
            history.append({
                "id": record[0],
                "upi_id": record[1],
                "amount": record[2],
                "risk_score": record[3],
                "status": record[4],
                "scanned_at": record[5]
            })

        return jsonify(history)

    except Exception as error:
        traceback.print_exc()
        return jsonify({"error": str(error)}), 500

    finally:
        conn.close()


# DASHBOARD API
@app.route("/dashboard", methods=["GET"])
def dashboard():

    conn = connect_db()

    try:
        cursor = conn.cursor()

        # QR scan statistics
        cursor.execute("""
            SELECT
                COUNT(*),
                SUM(CASE WHEN status = 'LOW RISK' THEN 1 ELSE 0 END),
                SUM(CASE WHEN status = 'SUSPICIOUS' THEN 1 ELSE 0 END),
                SUM(CASE WHEN status = 'HIGH RISK' THEN 1 ELSE 0 END)
            FROM scan_history
        """)

        qr_result = cursor.fetchone()

        # Message scan statistics
        cursor.execute("""
            SELECT
                COUNT(*),
                SUM(CASE WHEN status = 'LOW RISK' THEN 1 ELSE 0 END),
                SUM(CASE WHEN status = 'SUSPICIOUS' THEN 1 ELSE 0 END),
                SUM(CASE WHEN status = 'HIGH RISK' THEN 1 ELSE 0 END)
            FROM message_scan_history
        """)

        message_result = cursor.fetchone()

        return jsonify({

            # QR statistics
            "total_scans": qr_result[0] or 0,
            "low_risk": qr_result[1] or 0,
            "suspicious": qr_result[2] or 0,
            "high_risk": qr_result[3] or 0,

            # Message statistics
            "total_message_scans": message_result[0] or 0,
            "message_low_risk": message_result[1] or 0,
            "message_suspicious": message_result[2] or 0,
            "message_high_risk": message_result[3] or 0

        })

    except Exception as error:
        traceback.print_exc()
        return jsonify({"error": str(error)}), 500

    finally:
        conn.close()

# CHECK REGISTERED ROUTES
print("\n========== REGISTERED ROUTES ==========")

for route in app.url_map.iter_rules():
    print(route)

print("=======================================\n")


# START SERVER
if __name__ == "__main__":

    print("UPI Shield AI Started")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True,
        use_reloader=False
    )