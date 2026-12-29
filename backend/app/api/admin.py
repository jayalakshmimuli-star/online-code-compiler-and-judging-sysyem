import re
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import (
    Problem, TestCase, Tag, User, UserProfile, Submission, Contest, ContestProblem
)
from app.schemas.schemas import ProblemCreateRequest, ProblemUpdateRequest, TestCaseAdminCreate
from app.core.dependencies import get_admin_user

router = APIRouter()

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    return re.sub(r"[\s_-]+", "-", text)

@router.get("/analytics")
def get_platform_analytics(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    total_users = db.query(User).count()
    total_problems = db.query(Problem).count()
    total_submissions = db.query(Submission).count()
    total_contests = db.query(Contest).count()

    accepted_submissions = db.query(Submission).filter(Submission.verdict == "Accepted").count()
    wrong_answers = db.query(Submission).filter(Submission.verdict == "Wrong Answer").count()
    compilation_errors = db.query(Submission).filter(Submission.verdict == "Compilation Error").count()
    runtime_errors = db.query(Submission).filter(Submission.verdict == "Runtime Error").count()
    time_limit_exceeded = db.query(Submission).filter(Submission.verdict == "Time Limit Exceeded").count()

    return {
        "total_users": total_users,
        "total_problems": total_problems,
        "total_submissions": total_submissions,
        "total_contests": total_contests,
        "verdict_distribution": {
            "Accepted": accepted_submissions,
            "Wrong Answer": wrong_answers,
            "Compilation Error": compilation_errors,
            "Runtime Error": runtime_errors,
            "Time Limit Exceeded": time_limit_exceeded
        }
    }

# Problem Management
@router.post("/problems")
def create_problem(
    data: ProblemCreateRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    base_slug = slugify(data.title)
    slug = base_slug
    counter = 1
    while db.query(Problem).filter(Problem.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    problem = Problem(
        title=data.title,
        slug=slug,
        description=data.description,
        difficulty=data.difficulty.lower(),
        topic=data.topic,
        input_format=data.input_format,
        output_format=data.output_format,
        constraints=data.constraints,
        sample_input=data.sample_input,
        sample_output=data.sample_output,
        sample_explanation=data.sample_explanation,
        time_limit=data.time_limit,
        memory_limit=data.memory_limit,
        is_daily=data.is_daily,
        is_published=True
    )
    db.add(problem)
    db.commit()
    db.refresh(problem)

    # Add tags
    for tag_name in data.tags:
        t_slug = slugify(tag_name)
        tag = db.query(Tag).filter(Tag.slug == t_slug).first()
        if not tag:
            tag = Tag(name=tag_name, slug=t_slug)
            db.add(tag)
            db.commit()
            db.refresh(tag)
        problem.tags.append(tag)

    # Add initial test cases
    for idx, tc in enumerate(data.test_cases, 1):
        test_case = TestCase(
            problem_id=problem.id,
            input_data=tc.input_data,
            expected_output=tc.expected_output,
            is_sample=tc.is_sample,
            explanation=tc.explanation,
            order_num=idx
        )
        db.add(test_case)

    db.commit()
    return {"message": "Problem created successfully", "problem_id": problem.id, "slug": problem.slug}

@router.put("/problems/{problem_id}")
def update_problem(
    problem_id: int,
    data: ProblemUpdateRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    if data.title is not None:
        problem.title = data.title
    if data.description is not None:
        problem.description = data.description
    if data.difficulty is not None:
        problem.difficulty = data.difficulty.lower()
    if data.topic is not None:
        problem.topic = data.topic
    if data.input_format is not None:
        problem.input_format = data.input_format
    if data.output_format is not None:
        problem.output_format = data.output_format
    if data.constraints is not None:
        problem.constraints = data.constraints
    if data.sample_input is not None:
        problem.sample_input = data.sample_input
    if data.sample_output is not None:
        problem.sample_output = data.sample_output
    if data.sample_explanation is not None:
        problem.sample_explanation = data.sample_explanation
    if data.time_limit is not None:
        problem.time_limit = data.time_limit
    if data.memory_limit is not None:
        problem.memory_limit = data.memory_limit
    if data.is_daily is not None:
        problem.is_daily = data.is_daily

    db.commit()
    return {"message": "Problem updated successfully"}

@router.delete("/problems/{problem_id}")
def delete_problem(
    problem_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    db.delete(problem)
    db.commit()
    return {"message": "Problem deleted successfully"}

# Test Case Management
@router.post("/problems/{problem_id}/test-cases")
def add_test_case(
    problem_id: int,
    data: TestCaseAdminCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    tc_count = db.query(TestCase).filter(TestCase.problem_id == problem_id).count()

    tc = TestCase(
        problem_id=problem.id,
        input_data=data.input_data,
        expected_output=data.expected_output,
        is_sample=data.is_sample,
        explanation=data.explanation,
        order_num=tc_count + 1
    )
    db.add(tc)
    db.commit()
    db.refresh(tc)

    return {"message": "Test case added successfully", "id": tc.id, "is_sample": tc.is_sample}

@router.get("/problems/{problem_id}/test-cases")
def get_all_test_cases(
    problem_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    # Admin can view all test cases including hidden ones
    cases = db.query(TestCase).filter(TestCase.problem_id == problem_id).order_by(TestCase.order_num.asc()).all()
    return [
        {
            "id": c.id,
            "input_data": c.input_data,
            "expected_output": c.expected_output,
            "is_sample": c.is_sample,
            "explanation": c.explanation,
            "order_num": c.order_num
        }
        for c in cases
    ]

# User Management
@router.get("/users")
def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    total = db.query(User).count()
    users = db.query(User).offset((page - 1) * limit).limit(limit).all()

    return {
        "page": page,
        "limit": limit,
        "total": total,
        "users": [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "role": u.role,
                "is_active": u.is_active,
                "total_xp": u.profile.total_xp if u.profile else 0,
                "created_at": u.created_at
            }
            for u in users
        ]
    }

@router.put("/users/{user_id}/status")
def toggle_user_status(
    user_id: int,
    is_active: bool,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate own admin account")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_active = is_active
    db.commit()
    return {"message": f"User status set to {'active' if is_active else 'inactive'}"}
