from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.models import (
    User, UserProfile, Problem, Submission, UserAchievement, Achievement,
    UserActivity, UserProblemProgress, DailyChallenge
)

XP_MAP = {
    "easy": 100,
    "medium": 200,
    "hard": 300
}

def calculate_rank(total_xp: int) -> str:
    if total_xp >= 7500:
        return "Grandmaster"
    elif total_xp >= 3500:
        return "Master"
    elif total_xp >= 1500:
        return "Coder"
    elif total_xp >= 500:
        return "Apprentice"
    return "Novice"

def record_user_activity(db: Session, user_id: int, solved: bool = False, xp_earned: int = 0):
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    activity = db.query(UserActivity).filter(
        UserActivity.user_id == user_id,
        UserActivity.activity_date == today_str
    ).first()

    if not activity:
        activity = UserActivity(
            user_id=user_id,
            activity_date=today_str,
            submission_count=1,
            solved_count=1 if solved else 0,
            xp_earned=xp_earned
        )
        db.add(activity)
    else:
        activity.submission_count += 1
        if solved:
            activity.solved_count += 1
        activity.xp_earned += xp_earned
    
    db.commit()

def update_streak(db: Session, profile: UserProfile):
    now = datetime.now(timezone.utc)
    if not profile.last_activity_date:
        profile.current_streak = 1
        profile.max_streak = max(profile.max_streak, 1)
        profile.last_activity_date = now
        db.commit()
        return

    # Check difference in days
    last_date = profile.last_activity_date.date()
    today_date = now.date()
    diff_days = (today_date - last_date).days

    if diff_days == 1:
        # Consecutive day!
        profile.current_streak += 1
        profile.max_streak = max(profile.max_streak, profile.current_streak)
    elif diff_days > 1:
        # Streak broken
        profile.current_streak = 1
    elif profile.current_streak == 0:
        profile.current_streak = 1
        profile.max_streak = max(profile.max_streak, 1)

    profile.last_activity_date = now
    db.commit()

def check_and_award_achievements(db: Session, user_id: int) -> List[str]:
    """Checks and unlocks newly earned achievements, returning list of new achievement names"""
    unlocked_names = []
    
    # Get all already unlocked achievement IDs
    already_unlocked = {
        ua.achievement_id for ua in db.query(UserAchievement).filter(UserAchievement.user_id == user_id).all()
    }

    # Total problems solved
    solved_count = db.query(UserProblemProgress).filter(
        UserProblemProgress.user_id == user_id,
        UserProblemProgress.status == "solved"
    ).count()

    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    current_streak = profile.current_streak if profile else 0

    achievements = db.query(Achievement).all()
    for ach in achievements:
        if ach.id in already_unlocked:
            continue

        unlocked = False
        if ach.slug == "first-blood" and solved_count >= 1:
            unlocked = True
        elif ach.slug == "problem-solver" and solved_count >= 5:
            unlocked = True
        elif ach.slug == "algorithm-master" and solved_count >= 15:
            unlocked = True
        elif ach.slug == "7-day-streak" and current_streak >= 7:
            unlocked = True
        elif ach.slug == "debugging-master":
            # Check if user had a failed submission on a problem before solving it
            had_failed_then_solved = db.query(UserProblemProgress).filter(
                UserProblemProgress.user_id == user_id,
                UserProblemProgress.status == "solved",
                UserProblemProgress.attempts_count > 1
            ).first()
            if had_failed_then_solved:
                unlocked = True

        if unlocked:
            ua = UserAchievement(
                user_id=user_id,
                achievement_id=ach.id,
                unlocked_at=datetime.now(timezone.utc)
            )
            db.add(ua)
            if profile:
                profile.total_xp += ach.xp_reward
                profile.user_rank = calculate_rank(profile.total_xp)
            unlocked_names.append(ach.name)

    if unlocked_names:
        db.commit()

    return unlocked_names

def handle_submission_gamification(
    db: Session,
    user_id: int,
    problem_id: int,
    verdict: str,
    contest_id: Optional[int] = None
) -> int:
    """
    Handles XP award, streak updating, progress status, and achievements.
    Returns the XP awarded for this submission.
    """
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    problem = db.query(Problem).filter(Problem.id == problem_id).first()

    progress = db.query(UserProblemProgress).filter(
        UserProblemProgress.user_id == user_id,
        UserProblemProgress.problem_id == problem_id
    ).first()

    if not progress:
        progress = UserProblemProgress(
            user_id=user_id,
            problem_id=problem_id,
            status="unsolved",
            attempts_count=0
        )
        db.add(progress)

    progress.attempts_count += 1
    xp_awarded = 0

    if verdict == "Accepted":
        # Only award XP if this problem was not previously solved by this user!
        if progress.status != "solved":
            progress.status = "solved"
            progress.solved_at = datetime.now(timezone.utc)

            base_xp = XP_MAP.get(problem.difficulty.lower(), 100) if problem else 100
            xp_awarded += base_xp

            # Daily challenge bonus
            today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            daily = db.query(DailyChallenge).filter(
                DailyChallenge.challenge_date == today_str,
                DailyChallenge.problem_id == problem_id
            ).first()
            if daily:
                xp_awarded += daily.bonus_xp

            if profile:
                profile.total_xp += xp_awarded
                profile.user_rank = calculate_rank(profile.total_xp)
    else:
        if progress.status != "solved":
            progress.status = "attempted"

    if profile:
        update_streak(db, profile)

    record_user_activity(db, user_id, solved=(verdict == "Accepted" and progress.status == "solved"), xp_earned=xp_awarded)
    check_and_award_achievements(db, user_id)
    db.commit()

    return xp_awarded
