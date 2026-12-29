import re
import math
from urllib.parse import urlparse, parse_qsl

try:
    from backend.database import connect_db
except ImportError:
    from database import connect_db


def check_fraud(upi_id, amount, qr_data, expected_amount=None):

    risk_score = 0
    reasons = []

    # 1. Validate UPI ID format
    upi_pattern = r"^[a-zA-Z0-9][a-zA-Z0-9._-]{0,254}@[a-zA-Z0-9][a-zA-Z0-9.-]{0,62}$"

    if not upi_id:

        risk_score += 40
        reasons.append("UPI ID missing")

    elif not re.fullmatch(upi_pattern, upi_id):

        risk_score += 40
        reasons.append("Invalid UPI ID format")

    else:

        local_part, handle = upi_id.split("@", 1)

        if (
            local_part.endswith((".", "-", "_")) or
            ".." in local_part or
            handle.startswith(".") or
            handle.endswith(".") or
            ".." in handle
        ):
            risk_score += 20
            reasons.append("Unusual UPI ID pattern")

    # 2. Validate QR amount
    if amount is not None:

        if not math.isfinite(amount) or amount <= 0:

            risk_score += 40
            reasons.append("Invalid QR amount")

        elif amount > 100000:

            risk_score += 10
            reasons.append("Unusually high QR amount")

        elif round(amount, 2) != amount:

            risk_score += 10
            reasons.append("QR amount has unusual decimal precision")

    else:

        reasons.append("QR amount not specified")

    # 3. Compare expected amount
    if expected_amount is not None and amount is not None:

        if (
            not math.isfinite(amount) or
            abs(amount - expected_amount) > 0.01
        ):

            risk_score += 50
            reasons.append(
                "QR amount does not match expected amount"
            )

    # 4. Validate QR structure and parameters
    parsed_url = urlparse(qr_data or "")

    if (
        parsed_url.scheme != "upi" or
        parsed_url.netloc != "pay" or
        not parsed_url.query
    ):

        risk_score += 30
        reasons.append("Unusual or unsupported UPI QR format")

    else:

        params = parse_qsl(
            parsed_url.query,
            keep_blank_values=True
        )

        pa_values = [
            value for key, value in params if key == "pa"
        ]

        am_values = [
            value for key, value in params if key == "am"
        ]

        # Repeated important parameters
        if len(pa_values) > 1 or len(am_values) > 1:

            risk_score += 30
            reasons.append("Duplicate payment parameters detected")

        # Check whether extracted UPI ID matches QR data
        elif pa_values and pa_values[0] != upi_id:

            risk_score += 40
            reasons.append("UPI ID parameter mismatch")

        # Check whether QR amount matches extracted amount
        elif len(am_values) == 1:

            try:
                qr_parameter_amount = float(am_values[0])

                if (
                    amount is None or
                    not math.isfinite(qr_parameter_amount) or
                    abs(qr_parameter_amount - amount) > 0.01
                ):

                    risk_score += 30
                    reasons.append("QR amount parameter mismatch")

            except ValueError:

                risk_score += 40
                reasons.append("Invalid amount parameter in QR")

    # 5. Check previous suspicious QR
    conn = connect_db()

    try:

        cursor = conn.cursor()

        cursor.execute("""
            SELECT qr_data
            FROM suspicious_qr
        """)

        records = cursor.fetchall()

        duplicate_found = any(
            qr_data == old_qr[0]
            for old_qr in records
        )

        if duplicate_found:

            reasons.append(
                "QR found in previous scan history"
            )

        # 6. Limit risk score
        risk_score = min(risk_score, 100)

        # 7. Risk classification
        if risk_score >= 70:

            status = "HIGH RISK"

        elif risk_score >= 30:

            status = "SUSPICIOUS"

        else:

            status = "LOW RISK"

        # 8. Save suspicious QR only once
        if status != "LOW RISK" and not duplicate_found:

            cursor.execute("""
                INSERT INTO suspicious_qr
                (upi_id, amount, qr_data, risk_score, reason, status)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                upi_id,
                amount,
                qr_data,
                risk_score,
                ", ".join(reasons),
                status
            ))

            conn.commit()

        return {
            "risk_score": risk_score,
            "status": status,
            "reasons": reasons
        }

    finally:

        conn.close()