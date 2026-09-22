import hashlib
import hmac
import json
import time
import urllib.parse
from typing import Dict, Any, Optional
from app.config import get_settings

settings = get_settings()


def verify_telegram_init_data(init_data: str, bot_token: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """
    Validates Telegram WebApp initData string using HMAC-SHA256 algorithm.
    Returns user dictionary if valid, None otherwise.
    """
    if not init_data:
        return None

    token = bot_token or settings.BOT_TOKEN

    # Support Dev/Mock auth for local testing when explicitly prefixed
    if init_data.startswith("dev:") or init_data.startswith("mock:"):
        parts = init_data.split(":", 2)
        role_or_id = parts[1] if len(parts) > 1 else "student"
        
        if role_or_id == "admin":
            return {
                "id": 999999999,
                "first_name": "Admin",
                "last_name": "User",
                "username": "studyteach_admin",
                "role": "admin"
            }
        else:
            return {
                "id": 111111111,
                "first_name": "Student",
                "last_name": "Demo",
                "username": "student_demo",
                "role": "student"
            }

    if not token:
        # If no bot token configured in development environment, allow structured test payload
        if settings.ENVIRONMENT == "development":
            try:
                parsed = dict(urllib.parse.parse_qsl(init_data, keep_blank_values=True))
                if "user" in parsed:
                    return json.loads(parsed["user"])
            except Exception:
                pass
        return None

    try:
        # Parse query string
        parsed_data = dict(urllib.parse.parse_qsl(init_data, keep_blank_values=True))
        received_hash = parsed_data.pop("hash", None)

        if not received_hash:
            return None

        # Build data-check-string
        data_check_arr = [f"{k}={v}" for k, v in sorted(parsed_data.items())]
        data_check_string = "\n".join(data_check_arr)

        # Telegram algorithm:
        # secret_key = HMAC_SHA256(b"WebAppData", bot_token)
        # calculated_hash = HMAC_SHA256(secret_key, data_check_string).hexdigest()
        secret_key = hmac.new(b"WebAppData", token.encode(), hashlib.sha256).digest()
        calculated_hash = hmac.new(secret_key, data_check_string.encode(), hashlib.sha256).hexdigest()

        if not hmac.compare_digest(calculated_hash, received_hash):
            return None

        # Check auth_date expiration (allow within 24 hours)
        auth_date = int(parsed_data.get("auth_date", 0))
        current_time = int(time.time())
        if current_time - auth_date > 86400:
            # Expired initData
            return None

        user_data = parsed_data.get("user")
        if user_data:
            return json.loads(user_data)
        return parsed_data

    except Exception:
        return None


def generate_test_init_data(user_dict: Dict[str, Any], bot_token: str, auth_date: Optional[int] = None) -> str:
    """
    Helper to generate valid cryptographically signed initData for testing.
    """
    if auth_date is None:
        auth_date = int(time.time())

    params = {
        "auth_date": str(auth_date),
        "query_id": "AAHdF6IQAAAAAN0XohD7V_1f",
        "user": json.dumps(user_dict, separators=(',', ':'))
    }

    data_check_arr = [f"{k}={v}" for k, v in sorted(params.items())]
    data_check_string = "\n".join(data_check_arr)

    secret_key = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    sig = hmac.new(secret_key, data_check_string.encode(), hashlib.sha256).hexdigest()
    params["hash"] = sig

    return urllib.parse.urlencode(params)
