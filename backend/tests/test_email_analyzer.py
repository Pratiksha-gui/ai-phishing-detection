from app.email_analyzer import analyze_email


def test_safe_email():
    result = analyze_email(
        "Hello, your meeting is scheduled for tomorrow."
    )

    assert result["risk_level"] == "LOW"
    assert result["risk_score"] == 0


def test_suspicious_email():
    result = analyze_email(
        "URGENT! Your account has been suspended. "
        "Verify your account immediately. "
        "http://fake-login.example.com "
        "Confirm your password."
    )

    assert result["risk_level"] == "HIGH"
    assert result["risk_score"] >= 50


def test_non_https_link():
    result = analyze_email(
        "Please visit http://example.com for information."
    )

    assert result["risk_score"] >= 15
    assert result["risk_level"] == "LOW"