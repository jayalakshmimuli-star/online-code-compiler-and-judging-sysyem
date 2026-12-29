from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.database import get_db
from app.models.models import (
    User, UserProfile, Problem, Submission, UserProblemProgress,
    UserActivity, Contest, DailyChallenge
)
from app.core.dependencies import get_current_user
from app.services.problem_service import get_recommendations_for_user

router = APIRouter()

@router.get("/stats")
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile

    # Count solved by difficulty
    solved_progress = db.query(UserProblemProgress).filter(
        UserProblemProgress.user_id == current_user.id,
        UserProblemProgress.status == "solved"
    ).all()
    solved_problem_ids = [p.problem_id for p in solved_progress]

    easy_solved = db.query(Problem).filter(Problem.id.in_(solved_problem_ids), Problem.difficulty == "easy").count() if solved_problem_ids else 0
    medium_solved = db.query(Problem).filter(Problem.id.in_(solved_problem_ids), Problem.difficulty == "medium").count() if solved_problem_ids else 0
    hard_solved = db.query(Problem).filter(Problem.id.in_(solved_problem_ids), Problem.difficulty == "hard").count() if solved_problem_ids else 0

    total_easy = db.query(Problem).filter(Problem.difficulty == "easy").count()
    total_medium = db.query(Problem).filter(Problem.difficulty == "medium").count()
    total_hard = db.query(Problem).filter(Problem.difficulty == "hard").count()

    # Total submissions and acceptance rate
    total_submissions = db.query(Submission).filter(Submission.user_id == current_user.id).count()
    accepted_submissions = db.query(Submission).filter(
        Submission.user_id == current_user.id,
        Submission.verdict == "Accepted"
    ).count()

    acc_rate = round((accepted_submissions / total_submissions * 100), 1) if total_submissions > 0 else 0.0

    # Global Rank (calculate position ordered by total_xp)
    current_xp = profile.total_xp if profile else 0
    global_rank = db.query(UserProfile).filter(UserProfile.total_xp > current_xp).count() + 1

    return {
        "username": current_user.username,
        "full_name": profile.full_name if profile else current_user.username,
        "avatar_url": profile.avatar_url if profile else None,
        "total_solved": len(solved_problem_ids),
        "easy_solved": easy_solved,
        "medium_solved": medium_solved,
        "hard_solved": hard_solved,
        "total_easy": total_easy,
        "total_medium": total_medium,
        "total_hard": total_hard,
        "total_submissions": total_submissions,
        "acceptance_rate": acc_rate,
        "current_streak": profile.current_streak if profile else 0,
        "max_streak": profile.max_streak if profile else 0,
        "total_xp": current_xp,
        "user_rank": profile.user_rank if profile else "Novice",
        "global_rank": global_rank
    }

@router.get("/activity")
def get_dashboard_activity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve activities for last 90 days for contribution heatmap
    activities = db.query(UserActivity).filter(
        UserActivity.user_id == current_user.id
    ).order_by(UserActivity.activity_date.asc()).all()

    heatmap_list = []
    for a in activities:
        # Determine intensity level 0 to 4
        level = min(4, max(1, a.submission_count)) if a.submission_count > 0 else 0
        heatmap_list.append({
            "date": a.activity_date,
            "count": a.submission_count,
            "solved": a.solved_count,
            "xp": a.xp_earned,
            "level": level
        })

    # Weekly chart data (last 7 days)
    today = datetime.now(timezone.utc).date()
    weekly_breakdown = []
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        d_str = d.strftime("%Y-%m-%d")
        day_name = days[d.weekday()]
        act = next((x for x in activities if x.activity_date == d_str), None)
        weekly_breakdown.append({
            "day": day_name,
            "date": d_str,
            "submissions": act.submission_count if act else 0,
            "solved": act.solved_count if act else 0
        })

    return {
        "heatmap": heatmap_list,
        "weekly_chart": weekly_breakdown
    }

@router.get("/recommendations")
def get_dashboard_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_recommendations_for_user(db, current_user.id, limit=4)

@router.get("/overview")
def get_dashboard_full_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    stats = get_dashboard_stats(current_user, db)
    activity = get_dashboard_activity(current_user, db)
    recs = get_dashboard_recommendations(current_user, db)

    # Recent submissions
    recent_subs = db.query(Submission).filter(
        Submission.user_id == current_user.id
    ).order_by(Submission.created_at.desc()).limit(5).all()

    recent_list = [
        {
            "id": s.id,
            "problem_id": s.problem_id,
            "problem_title": s.problem.title if s.problem else "Problem",
            "language": s.language,
            "verdict": s.verdict,
            "execution_time": s.execution_time,
            "created_at": s.created_at
        }
        for s in recent_subs
    ]

    # Upcoming contests
    now_aware = datetime.now(timezone.utc)
    now_naive = now_aware.replace(tzinfo=None)

    def ensure_naive(dt):
        if dt and hasattr(dt, "tzinfo") and dt.tzinfo is not None:
            return dt.replace(tzinfo=None)
        return dt

    upcoming_contests = db.query(Contest).filter(
        Contest.is_active == True,
        Contest.end_time > now_naive
    ).order_by(Contest.start_time.asc()).limit(3).all()

    contests_list = [
        {
            "id": c.id,
            "title": c.title,
            "slug": c.slug,
            "start_time": c.start_time,
            "end_time": c.end_time,
            "duration_minutes": c.duration_minutes,
            "status": "active" if (c.start_time and c.end_time and ensure_naive(c.start_time) <= now_naive <= ensure_naive(c.end_time)) else "upcoming"
        }
        for c in upcoming_contests
    ]

    return {
        "stats": stats,
        "activity": activity,
        "recommendations": recs,
        "recent_submissions": recent_list,
        "upcoming_contests": contests_list
    }
