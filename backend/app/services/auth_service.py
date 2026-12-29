from datetime import datetime, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.models import User, UserProfile
from app.schemas.schemas import UserRegisterRequest, UserLoginRequest
from app.core.security import get_password_hash, verify_password, create_access_token

def register_user(db: Session, data: UserRegisterRequest) -> dict:
    # Check if username exists
    if db.query(User).filter(User.username == data.username).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username is already taken")
    # Check if email exists
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email is already registered")

    # First user or admin check
    existing_users_count = db.query(User).count()
    role = "admin" if existing_users_count == 0 else "user"

    new_user = User(
        username=data.username,
        email=data.email,
        hashed_password=get_password_hash(data.password),
        role=role,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create associated profile
    profile = UserProfile(
        user_id=new_user.id,
        full_name=data.full_name or data.username,
        total_xp=100,  # Welcome bonus!
        user_rank="Novice",
        current_streak=1,
        max_streak=1,
        last_activity_date=datetime.now(timezone.utc)
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)

    token = create_access_token({"sub": str(new_user.id), "username": new_user.username, "role": new_user.role})

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "username": new_user.username,
            "email": new_user.email,
            "role": new_user.role,
            "full_name": profile.full_name,
            "total_xp": profile.total_xp,
            "user_rank": profile.user_rank,
            "current_streak": profile.current_streak
        }
    }

def login_user(db: Session, data: UserLoginRequest) -> dict:
    user = db.query(User).filter(
        (User.username == data.email_or_username) | (User.email == data.email_or_username)
    ).first()

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password"
        )

    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")

    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()

    token = create_access_token({"sub": str(user.id), "username": user.username, "role": user.role})

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "full_name": profile.full_name if profile else user.username,
            "total_xp": profile.total_xp if profile else 0,
            "user_rank": profile.user_rank if profile else "Novice",
            "current_streak": profile.current_streak if profile else 0
        }
    }
