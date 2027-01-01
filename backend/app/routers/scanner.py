

from ..email_analyzer import analyze_email
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, HttpUrl
from urllib.parse import urlparse
from ..safe_browsing import check_google_safe_browsing

from ..database import get_db
from ..models import Scan
from ..routers.users import get_current_user
from ..models import User

router = APIRouter(prefix="/scanner", tags=["Phishing Scanner"])


class URLRequest(BaseModel):
    url: HttpUrl


def analyze_url(url: str):
    parsed_url = urlparse(str(url))
    hostname = parsed_url.hostname or ""

    suspicious_keywords = [
        "login", "verify", "update", "secure",
        "account", "banking", "password", "confirm"
    ]

    risk_score = 0
    reasons = []

    if parsed_url.scheme != "https":
        risk_score += 20
        reasons.append("Website does not use HTTPS")

    if len(url) > 75:
        risk_score += 15
        reasons.append("Unusually long URL")

    if "@" in url:
        risk_score += 30
        reasons.append("URL contains suspicious @ symbol")

    if hostname.count("-") >= 2:
        risk_score += 15
        reasons.append("Multiple hyphens in domain")

    if any(keyword in hostname.lower() for keyword in suspicious_keywords):
        risk_score += 20
        reasons.append("Suspicious keyword in domain")

    if hostname.replace(".", "").isdigit():
        risk_score += 30
        reasons.append("URL uses an IP address instead of a domain")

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
        "risk_score": min(risk_score, 100),
        "risk_level": risk_level,
        "status": status,
        "reasons": reasons
    }


@router.post("/scan-url")
def scan_url(
    request: URLRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    url = str(request.url)

    result = analyze_url(url)
    google_result = check_google_safe_browsing(url)

    result["google_safe_browsing"] = google_result

    if google_result["checked"] and google_result["matches"]:
        result["risk_score"] = 100
        result["risk_level"] = "HIGH"
        result["status"] = "Confirmed Threat Match"

        result["reasons"].append(
        "Google Safe Browsing detected: "
        + ", ".join(google_result["matches"])
    )

    scan = Scan(
        user_id=current_user.id,
        scan_type="URL",
        input_data=url,
        risk_level=result["risk_level"],
        status=result["status"]
    )

    db.add(scan)
    db.commit()
    db.refresh(scan)

    return {
        "scan_id": scan.id,
        "url": url,
        **result
    }


@router.get("/history")
def scan_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    scans = db.query(Scan).filter(
        Scan.user_id == current_user.id
    ).order_by(Scan.created_at.desc()).all()

    return scans


class EmailRequest(BaseModel):
    email_content: str


@router.post("/scan-email")
def scan_email(
    request: EmailRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    email_content = request.email_content.strip()

    if not email_content:
        raise HTTPException(
            status_code=400,
            detail="Email content cannot be empty"
        )

    result = analyze_email(email_content)

    scan = Scan(
        user_id=current_user.id,
        scan_type="EMAIL",
        input_data=email_content,
        risk_level=result["risk_level"],
        status=result["status"]
    )

    db.add(scan)
    db.commit()
    db.refresh(scan)

    return {
        "scan_id": scan.id,
        **result
    }
