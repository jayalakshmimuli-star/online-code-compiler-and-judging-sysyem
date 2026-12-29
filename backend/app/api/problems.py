from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import Problem, TestCase, Tag, DailyChallenge, User, UserProblemProgress
from app.schemas.schemas import ProblemDetailResponse, TestCaseSampleResponse, TagResponse
from app.services.problem_service import get_filtered_problems
from app.core.dependencies import get_optional_user

router = APIRouter()

@router.get("")
def list_problems(
    search: Optional[str] = None,
    difficulty: Optional[str] = None,
    topic: Optional[str] = None,
    tag: Optional[str] = None,
    sort_by: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    skip = (page - 1) * limit
    user_id = current_user.id if current_user else None
    result = get_filtered_problems(
        db, search=search, difficulty=difficulty, topic=topic, tag=tag,
        sort_by=sort_by, user_id=user_id, skip=skip, limit=limit
    )
    return {
        "page": page,
        "limit": limit,
        "total": result["total"],
        "problems": result["problems"]
    }

@router.get("/daily")
def get_daily_challenge(db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    daily = db.query(DailyChallenge).filter(DailyChallenge.challenge_date == today_str).first()
    
    if not daily:
        # Fallback to first problem marked is_daily or first problem in DB
        problem = db.query(Problem).filter(Problem.is_daily == True).first() or db.query(Problem).first()
        bonus_xp = 50
    else:
        problem = daily.problem
        bonus_xp = daily.bonus_xp

    if not problem:
        raise HTTPException(status_code=404, detail="No daily problem configured.")

    acc_rate = round((problem.accepted_submissions / problem.total_submissions * 100), 1) if problem.total_submissions > 0 else 0.0
    user_status = "unsolved"
    if current_user:
        progress = db.query(UserProblemProgress).filter(
            UserProblemProgress.user_id == current_user.id,
            UserProblemProgress.problem_id == problem.id
        ).first()
        if progress:
            user_status = progress.status

    return {
        "problem_id": problem.id,
        "title": problem.title,
        "slug": problem.slug,
        "difficulty": problem.difficulty,
        "topic": problem.topic,
        "bonus_xp": bonus_xp,
        "acceptance_rate": acc_rate,
        "user_status": user_status
    }

@router.get("/topics")
def get_problem_topics(db: Session = Depends(get_db)):
    topics = db.query(Problem.topic).distinct().all()
    return [t[0] for t in topics if t[0]]

@router.get("/{problem_id}")
def get_problem_detail(
    problem_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    problem = db.query(Problem).filter(Problem.id == problem_id, Problem.is_published == True).first()
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    # Strictly retrieve only SAMPLE test cases for public problem workspace view
    sample_test_cases = db.query(TestCase).filter(
        TestCase.problem_id == problem.id,
        TestCase.is_sample == True
    ).order_by(TestCase.order_num.asc()).all()

    acc_rate = round((problem.accepted_submissions / problem.total_submissions * 100), 1) if problem.total_submissions > 0 else 0.0

    user_status = "unsolved"
    if current_user:
        prog = db.query(UserProblemProgress).filter(
            UserProblemProgress.user_id == current_user.id,
            UserProblemProgress.problem_id == problem.id
        ).first()
        if prog:
            user_status = prog.status

    return {
        "id": problem.id,
        "title": problem.title,
        "slug": problem.slug,
        "description": problem.description,
        "difficulty": problem.difficulty,
        "topic": problem.topic,
        "input_format": problem.input_format,
        "output_format": problem.output_format,
        "constraints": problem.constraints,
        "sample_input": problem.sample_input,
        "sample_output": problem.sample_output,
        "sample_explanation": problem.sample_explanation,
        "time_limit": problem.time_limit,
        "memory_limit": problem.memory_limit,
        "total_submissions": problem.total_submissions,
        "accepted_submissions": problem.accepted_submissions,
        "acceptance_rate": acc_rate,
        "is_daily": problem.is_daily,
        "tags": [{"id": t.id, "name": t.name, "slug": t.slug} for t in problem.tags],
        "sample_test_cases": [
            {
                "id": tc.id,
                "input_data": tc.input_data,
                "expected_output": tc.expected_output,
                "is_sample": True,
                "explanation": tc.explanation,
                "order_num": tc.order_num
            }
            for tc in sample_test_cases
        ],
        "starter_codes": {
            "python": getattr(problem, "starter_code_python", None) or "",
            "cpp": getattr(problem, "starter_code_cpp", None) or "",
            "c": getattr(problem, "starter_code_c", None) or "",
            "java": getattr(problem, "starter_code_java", None) or ""
        },
        "user_status": user_status
    }
