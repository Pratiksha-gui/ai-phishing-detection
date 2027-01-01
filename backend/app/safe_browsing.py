
import httpx
from .config import GOOGLE_SAFE_BROWSING_API_KEY


def check_google_safe_browsing(url: str):

    if not GOOGLE_SAFE_BROWSING_API_KEY:
        return {
            "checked": False,
            "matches": [],
            "error": "API key not configured"
        }

    endpoint = (
        "https://safebrowsing.googleapis.com/v4/"
        "threatMatches:find"
    )

    payload = {
        "client": {
            "clientId": "ai-phishing-detection",
            "clientVersion": "1.0.0"
        },
        "threatInfo": {
            "threatTypes": [
                "MALWARE",
                "SOCIAL_ENGINEERING",
                "UNWANTED_SOFTWARE"
            ],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": url}]
        }
    }

    try:
        response = httpx.post(
            endpoint,
            params={"key": GOOGLE_SAFE_BROWSING_API_KEY},
            json=payload,
            timeout=10
        )

        response.raise_for_status()
        data = response.json()

        matches = data.get("matches", [])

        return {
            "checked": True,
            "matches": [
                match.get("threatType")
                for match in matches
            ]
        }

    except httpx.HTTPStatusError as error:
        return {
            "checked": False,
            "matches": [],
            "error": f"Google API returned HTTP {error.response.status_code}"
        }

    except httpx.RequestError:
        return {
            "checked": False,
            "matches": [],
            "error": "Google API connection failed"
        }
