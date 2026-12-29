from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import User, UserProfile, UserAchievement, UserProblemProgress, Submission
from app.schemas.schemas import UserProfileUpdate
from app.core.dependencies import get_current_user

router = APIRouter()

@router.get("/profile/{username}")
def get_user_public_profile(username: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username, User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    profile = user.profile
    solved_problems = db.query(UserProblemProgress).filter(
        UserProblemProgress.user_id == user.id,
        UserProblemProgress.status == "solved"
    ).all()

    achievements = db.query(UserAchievement).filter(
        UserAchievement.user_id == user.id
    ).all()

    ach_list = [
        {
            "id": ua.achievement.id,
            "name": ua.achievement.name,
            "description": ua.achievement.description,
            "badge_icon": ua.achievement.badge_icon,
            "unlocked_at": ua.unlocked_at
        }
        for ua in achievements if ua.achievement
    ]

    return {
        "id": user.id,
        "username": user.username,
        "full_name": profile.full_name if profile else user.username,
        "bio": profile.bio if profile else "",
        "avatar_url": profile.avatar_url if profile else None,
        "github_url": profile.github_url if profile else "",
        "linkedin_url": profile.linkedin_url if profile else "",
        "total_xp": profile.total_xp if profile else 0,
        "user_rank": profile.user_rank if profile else "Novice",
        "current_streak": profile.current_streak if profile else 0,
        "max_streak": profile.max_streak if profile else 0,
        "created_at": user.created_at,
        "solved_count": len(solved_problems),
        "achievements": ach_list
    }

@router.put("/profile")
def update_profile(
    data: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = current_user.profile
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)

    if data.full_name is not None:
        profile.full_name = data.full_name
    if data.bio is not None:
        profile.bio = data.bio
    if data.github_url is not None:
        profile.github_url = data.github_url
    if data.linkedin_url is not None:
        profile.linkedin_url = data.linkedin_url

    db.commit()
    db.refresh(profile)

    return {
        "message": "Profile updated successfully",
        "profile": {
            "full_name": profile.full_name,
            "bio": profile.bio,
            "github_url": profile.github_url,
            "linkedin_url": profile.linkedin_url
        }
    }
