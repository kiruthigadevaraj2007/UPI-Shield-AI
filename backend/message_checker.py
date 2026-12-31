import re
from urllib.parse import urlparse


def check_message(message):

    risk_score = 0
    reasons = []
    message_lower = message.lower()

    # 1. Urgency and threats
    urgency_words = [
        "account will be blocked",
        "account blocked",
        "blocked today",
        "immediately",
        "urgent",
        "act now",
        "account suspended",
        "suspended today"
    ]

    for word in urgency_words:
        if word in message_lower:
            risk_score += 20
            reasons.append("Urgent or threatening language detected")
            break

    # 2. OTP and PIN requests
    sensitive_words = [
        "share otp",
        "enter otp",
        "send otp",
        "upi pin",
        "share pin",
        "password",
        "verification code"
    ]

    for word in sensitive_words:
        if word in message_lower:
            risk_score += 35
            reasons.append("Sensitive information request detected")
            break

    # 3. Fake rewards and cashback
    reward_words = [
        "cashback",
        "free gift",
        "claim your reward",
        "lottery",
        "prize",
        "won",
        "winner",
        "free money"
    ]

    for word in reward_words:
        if word in message_lower:
            risk_score += 20
            reasons.append("Unexpected reward or cashback offer detected")
            break

    # 4. Link detection
    urls = re.findall(
        r"https?://[^\s]+|www\.[^\s]+",
        message,
        re.IGNORECASE
    )

    if urls:
        risk_score += 25

        reasons.append(
            "Message contains a link that needs verification"
        )

        for url in urls:

            if url.lower().startswith("www."):
                url = "https://" + url

            try:
                domain = urlparse(url).hostname or ""

                suspicious_extensions = (
                    ".xyz", ".top", ".click", ".work"
                )

                if domain.lower().endswith(suspicious_extensions):
                    risk_score += 15
                    reasons.append(
                        "Unusual website domain detected"
                    )
                    break

            except ValueError:
                pass

    # 5. Risk score limit
    risk_score = min(risk_score, 100)

    # 6. Risk classification
    if risk_score >= 70:
        status = "HIGH RISK"

    elif risk_score >= 30:
        status = "SUSPICIOUS"

    else:
        status = "LOW RISK"

    if not reasons:
        reasons.append(
            "No known suspicious message indicators detected"
        )

    # 7. Safety advice
    if status == "HIGH RISK":
        advice = (
            "Do not click links or share OTP, UPI PIN or passwords. "
            "Verify through your official bank app."
        )

    elif status == "SUSPICIOUS":
        advice = (
            "Be careful. Verify the sender and message "
            "before taking action."
        )

    else:
        advice = (
            "No known scam indicators detected. "
            "Still verify unexpected payment requests."
        )

    return {
        "risk_score": risk_score,
        "status": status,
        "reasons": reasons,
        "advice": advice
    }