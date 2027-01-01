from app.routers.scanner import analyze_url


def test_safe_url():
    result = analyze_url("https://google.com")

    assert result["risk_level"] == "LOW"
    assert result["risk_score"] == 0


def test_non_https_url():
    result = analyze_url("http://example.com")

    assert result["risk_score"] == 20
    assert result["risk_level"] == "LOW"


def test_suspicious_url():
    result = analyze_url("http://fake-login.example.com")

    assert result["risk_score"] == 40
    assert result["risk_level"] == "MEDIUM"


def test_ip_address_url():
    result = analyze_url("http://192.168.1.1")

    assert result["risk_score"] == 50
    assert result["risk_level"] == "HIGH"