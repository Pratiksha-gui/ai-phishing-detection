
import re
from urllib.parse import urlparse


def analyze_email(email_content: str):
    risk_score = 0
    reasons = []

    content = email_content.lower()

    # Suspicious and urgent keywords
    suspicious_keywords = {
        "urgent": 10,
        "immediately": 10,
        "verify your account": 20,
        "account suspended": 20,
        "password": 10,
        "bank account": 15,
        "click here": 15,
        "limited time": 10,
        "unauthorized login": 20,
        "confirm your identity": 20
    }

    for keyword, score in suspicious_keywords.items():
        if keyword in content:
            risk_score += score
            reasons.append(
                f"Suspicious phrase detected: {keyword}"
            )

    # Extract URLs
    urls = re.findall(
        r'https?://[^\s<>"\']+',
        email_content
    )

    for url in urls:
        parsed_url = urlparse(url)

        if parsed_url.scheme != "https":
            risk_score += 15
            reasons.append(
                f"Email contains a non-HTTPS link: {url}"
            )

        if len(url) > 75:
            risk_score += 10
            reasons.append(
                "Email contains an unusually long URL"
            )

    # Check common phishing patterns
    if re.search(r'\b(password|otp|pin)\b', content) and re.search(
        r'\b(send|share|provide|submit)\b', content
    ):
        risk_score += 25
        reasons.append(
            "Email requests sensitive information"
        )

    risk_score = min(risk_score, 100)

    if risk_score >= 50:
        risk_level = "HIGH"
        status = "Potential Phishing"
    elif risk_score >= 25:
        risk_level = "MEDIUM"
        status = "Suspicious"
    else:
        risk_level = "LOW"
        status = "Likely Safe"

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "status": status,
        "reasons": reasons,
        "extracted_urls": urls
    }
