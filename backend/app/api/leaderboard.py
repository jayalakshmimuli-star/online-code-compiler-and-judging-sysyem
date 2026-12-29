from typing import List
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.database import get_db
from app.models.models import User, UserProfile, UserProblemProgress, UserAchievement, UserActivity
from app.schemas.schemas import LeaderboardEntry

router = APIRouter()

@router.get("/global", response_model=List[LeaderboardEntry])
def get_global_leaderboard(db: Session = Depends(get_db)):
    users = db.query(User).filter(User.is_active == True).join(User.profile).order_by(UserProfile.total_xp.desc()).limit(100).all()

    entries = []
    for rank, u in enumerate(users, 1):
        solved_count = db.query(UserProblemProgress).filter(
            UserProblemProgress.user_id == u.id,
            UserProblemProgress.status == "solved"
        ).count()

        entries.append({
            "rank": rank,
            "user_id": u.id,
            "username": u.username,
            "avatar_url": u.profile.avatar_url if u.profile else None,
            "full_name": u.profile.full_name if u.profile else u.username,
            "solved_count": solved_count,
            "total_xp": u.profile.total_xp if u.profile else 0,
            "user_rank": u.profile.user_rank if u.profile else "Novice",
            "streak": u.profile.current_streak if u.profile else 0
        })

    return entries

@router.get("/weekly", response_model=List[LeaderboardEntry])
def get_weekly_leaderboard(db: Session = Depends(get_db)):
    # Calculate XP earned in last 7 days
    week_ago_str = (datetime.now(timezone.utc) - timedelta(days=7)).strftime("%Y-%m-%d")

    weekly_xp_query = db.query(
        UserActivity.user_id,
        func.sum(UserActivity.xp_earned).label("weekly_xp"),
        func.sum(UserActivity.solved_count).label("weekly_solved")
    ).filter(
        UserActivity.activity_date >= week_ago_str
    ).group_by(UserActivity.user_id).order_by(func.sum(UserActivity.xp_earned).desc()).limit(50).all()

    entries = []
    for rank, row in enumerate(weekly_xp_query, 1):
        user = db.query(User).filter(User.id == row.user_id).first()
        if user and user.is_active:
            entries.append({
                "rank": rank,
                "user_id": user.id,
                "username": user.username,
                "avatar_url": user.profile.avatar_url if user.profile else None,
                "full_name": user.profile.full_name if user.profile else user.username,
                "solved_count": int(row.weekly_solved or 0),
                "total_xp": int(row.weekly_xp or 0),
                "user_rank": user.profile.user_rank if user.profile else "Novice",
                "streak": user.profile.current_streak if user.profile else 0
            })

    # If weekly activity is sparse, fallback to global list
    if not entries:
        return get_global_leaderboard(db)

    return entries

@router.get("/monthly", response_model=List[LeaderboardEntry])
def get_monthly_leaderboard(db: Session = Depends(get_db)):
    month_ago_str = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%d")

    monthly_xp_query = db.query(
        UserActivity.user_id,
        func.sum(UserActivity.xp_earned).label("monthly_xp"),
        func.sum(UserActivity.solved_count).label("monthly_solved")
    ).filter(
        UserActivity.activity_date >= month_ago_str
    ).group_by(UserActivity.user_id).order_by(func.sum(UserActivity.xp_earned).desc()).limit(50).all()

    entries = []
    for rank, row in enumerate(monthly_xp_query, 1):
        user = db.query(User).filter(User.id == row.user_id).first()
        if user and user.is_active:
            entries.append({
                "rank": rank,
                "user_id": user.id,
                "username": user.username,
                "avatar_url": user.profile.avatar_url if user.profile else None,
                "full_name": user.profile.full_name if user.profile else user.username,
                "solved_count": int(row.monthly_solved or 0),
                "total_xp": int(row.monthly_xp or 0),
                "user_rank": user.profile.user_rank if user.profile else "Novice",
                "streak": user.profile.current_streak if user.profile else 0
            })

    if not entries:
        return get_global_leaderboard(db)

    return entries
