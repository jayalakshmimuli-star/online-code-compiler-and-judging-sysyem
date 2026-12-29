from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import Contest, ContestProblem, ContestParticipant, User
from app.schemas.schemas import ContestDetailResponse
from app.core.dependencies import get_current_user, get_optional_user

router = APIRouter()

def ensure_naive(dt):
    if dt and hasattr(dt, "tzinfo") and dt.tzinfo is not None:
        return dt.replace(tzinfo=None)
    return dt

@router.get("")
def list_contests(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    contests = db.query(Contest).order_by(Contest.start_time.desc()).all()
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    items = []
    for c in contests:
        c_start = ensure_naive(c.start_time)
        c_end = ensure_naive(c.end_time)
        # Determine status
        if c_start and now < c_start:
            c_status = "upcoming"
        elif c_end and now > c_end:
            c_status = "ended"
        else:
            c_status = "active"

        participant_count = db.query(ContestParticipant).filter(ContestParticipant.contest_id == c.id).count()
        is_registered = False
        if current_user:
            is_registered = db.query(ContestParticipant).filter(
                ContestParticipant.contest_id == c.id,
                ContestParticipant.user_id == current_user.id
            ).first() is not None

        items.append({
            "id": c.id,
            "title": c.title,
            "slug": c.slug,
            "description": c.description,
            "start_time": c.start_time,
            "end_time": c.end_time,
            "duration_minutes": c.duration_minutes,
            "is_active": c.is_active,
            "status": c_status,
            "participant_count": participant_count,
            "is_registered": is_registered
        })

    return items

@router.get("/{contest_id}")
def get_contest_detail(
    contest_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    contest = db.query(Contest).filter(Contest.id == contest_id).first()
    if not contest:
        raise HTTPException(status_code=404, detail="Contest not found")

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    c_start = ensure_naive(contest.start_time)
    c_end = ensure_naive(contest.end_time)
    if c_start and now < c_start:
        c_status = "upcoming"
    elif c_end and now > c_end:
        c_status = "ended"
    else:
        c_status = "active"

    is_registered = False
    if current_user:
        is_registered = db.query(ContestParticipant).filter(
            ContestParticipant.contest_id == contest.id,
            ContestParticipant.user_id == current_user.id
        ).first() is not None

    # Only show problems if contest has started or user is admin
    problems_data = []
    if c_status in ["active", "ended"] or (current_user and current_user.role == "admin"):
        contest_problems = db.query(ContestProblem).filter(
            ContestProblem.contest_id == contest.id
        ).order_by(ContestProblem.order_num.asc()).all()

        for cp in contest_problems:
            p = cp.problem
            if p:
                problems_data.append({
                    "id": p.id,
                    "title": p.title,
                    "slug": p.slug,
                    "difficulty": p.difficulty,
                    "points": cp.points,
                    "order_num": cp.order_num
                })

    return {
        "id": contest.id,
        "title": contest.title,
        "slug": contest.slug,
        "description": contest.description,
        "start_time": contest.start_time,
        "end_time": contest.end_time,
        "duration_minutes": contest.duration_minutes,
        "status": c_status,
        "is_registered": is_registered,
        "problems": problems_data
    }

@router.post("/{contest_id}/register")
def register_for_contest(
    contest_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    contest = db.query(Contest).filter(Contest.id == contest_id).first()
    if not contest:
        raise HTTPException(status_code=404, detail="Contest not found")

    existing = db.query(ContestParticipant).filter(
        ContestParticipant.contest_id == contest.id,
        ContestParticipant.user_id == current_user.id
    ).first()

    if existing:
        return {"message": "Already registered", "registered_at": existing.registered_at}

    participant = ContestParticipant(
        contest_id=contest.id,
        user_id=current_user.id,
        registered_at=datetime.now(timezone.utc),
        score=0,
        penalty_time=0
    )
    db.add(participant)
    db.commit()

    return {"message": "Successfully registered for contest", "contest_id": contest.id}

@router.get("/{contest_id}/leaderboard")
def get_contest_leaderboard(contest_id: int, db: Session = Depends(get_db)):
    participants = db.query(ContestParticipant).filter(
        ContestParticipant.contest_id == contest_id
    ).order_by(ContestParticipant.score.desc(), ContestParticipant.penalty_time.asc()).all()

    leaderboard = []
    for rank, p in enumerate(participants, 1):
        leaderboard.append({
            "rank": rank,
            "user_id": p.user_id,
            "username": p.user.username if p.user else "User",
            "avatar_url": p.user.profile.avatar_url if p.user and p.user.profile else None,
            "score": p.score,
            "penalty_time": p.penalty_time
        })

    return leaderboard
