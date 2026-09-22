from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models.user import User
from app.schemas.user import TelegramAuthRequest, TokenResponse, UserResponse
from app.services.telegram_auth import verify_telegram_init_data
from app.dependencies.auth import create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])
settings = get_settings()


@router.post("/telegram", response_model=TokenResponse)
def authenticate_telegram(payload: TelegramAuthRequest, db: Session = Depends(get_db)):
    user_data = verify_telegram_init_data(payload.init_data)
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Telegram Web App data",
        )

    telegram_id = int(user_data["id"])
    username = user_data.get("username")
    first_name = user_data.get("first_name")
    last_name = user_data.get("last_name")
    photo_url = user_data.get("photo_url")

    # Determine role
    is_admin = telegram_id in settings.admin_ids or user_data.get("role") == "admin"
    role = "admin" if is_admin else "student"

    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        user = User(
            telegram_id=telegram_id,
            username=username,
            first_name=first_name,
            last_name=last_name,
            photo_url=photo_url,
            role=role,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        # Update profile attributes
        updated = False
        if username and user.username != username:
            user.username = username
            updated = True
        if first_name and user.first_name != first_name:
            user.first_name = first_name
            updated = True
        if last_name and user.last_name != last_name:
            user.last_name = last_name
            updated = True
        if photo_url and user.photo_url != photo_url:
            user.photo_url = photo_url
            updated = True
        if is_admin and user.role != "admin":
            user.role = "admin"
            updated = True

        if updated:
            db.commit()
            db.refresh(user)

    access_token = create_access_token(data={"sub": str(user.telegram_id), "role": user.role})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user),
    )
