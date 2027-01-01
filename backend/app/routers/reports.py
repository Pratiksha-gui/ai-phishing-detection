
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from ..models import Scan, User
from ..routers.users import get_current_user

router = APIRouter(prefix="/reports", tags=["Risk Reports"])


@router.get("/summary")
def get_report_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user_scans = db.query(Scan).filter(
        Scan.user_id == current_user.id
    )

    total_scans = user_scans.count()

    url_scans = user_scans.filter(
        Scan.scan_type == "URL"
    ).count()

    email_scans = user_scans.filter(
        Scan.scan_type == "EMAIL"
    ).count()

    high_risk = user_scans.filter(
        Scan.risk_level == "HIGH"
    ).count()

    medium_risk = user_scans.filter(
        Scan.risk_level == "MEDIUM"
    ).count()

    low_risk = user_scans.filter(
        Scan.risk_level == "LOW"
    ).count()

    recent_scans = user_scans.order_by(
        Scan.created_at.desc()
    ).limit(5).all()

    return {
        "total_scans": total_scans,
        "url_scans": url_scans,
        "email_scans": email_scans,
        "high_risk": high_risk,
        "medium_risk": medium_risk,
        "low_risk": low_risk,
        "recent_scans": [
            {
                "scan_id": scan.id,
                "scan_type": scan.scan_type,
                "risk_level": scan.risk_level,
                "status": scan.status,
                "created_at": scan.created_at
            }
            for scan in recent_scans
        ]
    }
