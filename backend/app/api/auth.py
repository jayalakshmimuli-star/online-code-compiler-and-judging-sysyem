from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.schemas import UserRegisterRequest, UserLoginRequest, TokenResponse, UserResponse
from app.services.auth_service import register_user, login_user
from app.core.dependencies import get_current_user
from app.models.models import User

router = APIRouter()

@router.post("/register", response_model=TokenResponse)
def register(data: UserRegisterRequest, db: Session = Depends(get_db)):
    return register_user(db, data)

@router.post("/login", response_model=TokenResponse)
def login(data: UserLoginRequest, db: Session = Depends(get_db)):
    return login_user(db, data)

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "full_name": profile.full_name if profile else current_user.username,
        "bio": profile.bio if profile else "",
        "avatar_url": profile.avatar_url if profile else None,
        "github_url": profile.github_url if profile else "",
        "linkedin_url": profile.linkedin_url if profile else "",
        "total_xp": profile.total_xp if profile else 0,
        "user_rank": profile.user_rank if profile else "Novice",
        "current_streak": profile.current_streak if profile else 0,
        "max_streak": profile.max_streak if profile else 0,
        "created_at": current_user.created_at
    }

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    return {"message": "Logged out successfully"}
