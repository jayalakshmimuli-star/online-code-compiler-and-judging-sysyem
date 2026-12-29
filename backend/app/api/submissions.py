from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import Problem, TestCase, Submission, SubmissionResult, User
from app.schemas.schemas import CodeRunRequest, CodeRunResponse, SubmissionSubmitRequest, SubmissionResponse
from app.services.judge_service import run_custom_code, evaluate_test_cases
from app.services.gamification_service import handle_submission_gamification
from app.core.dependencies import get_current_user, get_optional_user

router = APIRouter()

@router.post("/run", response_model=CodeRunResponse)
def run_code(
    data: CodeRunRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    """
    Executes code against custom input, or if problem_id is provided without custom input,
    runs against sample test cases.
    """
    timeout = 3.0
    memory_limit = 256

    if data.problem_id:
        problem = db.query(Problem).filter(Problem.id == data.problem_id).first()
        if problem:
            timeout = problem.time_limit
            memory_limit = problem.memory_limit

    # If custom input is explicitly provided or no problem is associated, run single execution
    if data.custom_input is not None and (len(data.custom_input.strip()) > 0 or not data.problem_id):
        res = run_custom_code(
            language=data.language,
            source_code=data.source_code,
            custom_input=data.custom_input,
            timeout=timeout,
            memory_limit_mb=memory_limit
        )
        return {
            "verdict": res.get("verdict", "Success"),
            "stdout": res.get("stdout", ""),
            "stderr": res.get("stderr", ""),
            "execution_time": res.get("execution_time", 0.0),
            "memory_usage": res.get("memory_usage", 0.0),
            "test_case_results": None
        }

    # Otherwise run against sample test cases of the problem
    sample_cases = db.query(TestCase).filter(
        TestCase.problem_id == data.problem_id,
        TestCase.is_sample == True
    ).order_by(TestCase.order_num.asc()).all()

    if not sample_cases:
        # Fallback to single execution with empty input
        res = run_custom_code(
            language=data.language,
            source_code=data.source_code,
            custom_input="",
            timeout=timeout,
            memory_limit_mb=memory_limit
        )
        return {
            "verdict": res.get("verdict", "Success"),
            "stdout": res.get("stdout", ""),
            "stderr": res.get("stderr", ""),
            "execution_time": res.get("execution_time", 0.0),
            "memory_usage": res.get("memory_usage", 0.0),
            "test_case_results": None
        }

    tc_dicts = [
        {
            "id": tc.id,
            "input_data": tc.input_data,
            "expected_output": tc.expected_output,
            "is_sample": True
        }
        for tc in sample_cases
    ]

    eval_result = evaluate_test_cases(
        language=data.language,
        source_code=data.source_code,
        test_cases=tc_dicts,
        timeout=timeout,
        memory_limit_mb=memory_limit
    )

    first_res = eval_result["results"][0] if eval_result["results"] else {}
    return {
        "verdict": eval_result["verdict"],
        "stdout": first_res.get("actual_output", ""),
        "stderr": eval_result.get("error_message") or first_res.get("error_output", ""),
        "execution_time": eval_result["execution_time"],
        "memory_usage": eval_result["memory_usage"],
        "test_case_results": eval_result["results"]
    }

@router.post("/submit", response_model=SubmissionResponse)
def submit_solution(
    data: SubmissionSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submits code for automatic judging against all problem test cases (sample & hidden).
    """
    problem = db.query(Problem).filter(Problem.id == data.problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    # Fetch ALL test cases for the problem in order
    all_test_cases = db.query(TestCase).filter(
        TestCase.problem_id == problem.id
    ).order_by(TestCase.order_num.asc()).all()

    if not all_test_cases:
        raise HTTPException(status_code=400, detail="Problem has no test cases configured")

    tc_dicts = [
        {
            "id": tc.id,
            "input_data": tc.input_data,
            "expected_output": tc.expected_output,
            "is_sample": tc.is_sample
        }
        for tc in all_test_cases
    ]

    # Automatic evaluation
    eval_result = evaluate_test_cases(
        language=data.language,
        source_code=data.source_code,
        test_cases=tc_dicts,
        timeout=problem.time_limit,
        memory_limit_mb=problem.memory_limit
    )

    verdict = eval_result["verdict"]

    # Update problem submission counts
    problem.total_submissions += 1
    if verdict == "Accepted":
        problem.accepted_submissions += 1

    # Record submission in database
    submission = Submission(
        user_id=current_user.id,
        problem_id=problem.id,
        contest_id=data.contest_id,
        language=data.language,
        source_code=data.source_code,
        verdict=verdict,
        execution_time=eval_result["execution_time"],
        memory_usage=eval_result["memory_usage"],
        test_cases_passed=eval_result["test_cases_passed"],
        total_test_cases=eval_result["total_test_cases"],
        error_message=eval_result.get("error_message")
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    # Save detailed per-testcase results
    for r in eval_result["results"]:
        tc_id = r.get("test_case_id")
        if tc_id:
            sub_res = SubmissionResult(
                submission_id=submission.id,
                test_case_id=tc_id,
                verdict=r.get("verdict", "Wrong Answer"),
                execution_time=r.get("execution_time", 0.0),
                memory_usage=r.get("memory_usage", 0.0),
                actual_output=r.get("actual_output") if r.get("is_sample") else None,
                error_output=r.get("error_output")
            )
            db.add(sub_res)
    db.commit()

    # Award XP, update streaks, progress and achievements
    xp_awarded = handle_submission_gamification(
        db=db,
        user_id=current_user.id,
        problem_id=problem.id,
        verdict=verdict,
        contest_id=data.contest_id
    )
    submission.score_awarded = xp_awarded
    db.commit()

    return {
        "id": submission.id,
        "problem_id": problem.id,
        "problem_title": problem.title,
        "language": submission.language,
        "verdict": submission.verdict,
        "execution_time": submission.execution_time,
        "memory_usage": submission.memory_usage,
        "test_cases_passed": submission.test_cases_passed,
        "total_test_cases": submission.total_test_cases,
        "error_message": submission.error_message,
        "score_awarded": xp_awarded,
        "created_at": submission.created_at,
        "test_case_results": eval_result["results"]
    }

@router.get("")
def list_submissions(
    problem_id: Optional[int] = None,
    language: Optional[str] = None,
    verdict: Optional[str] = None,
    user_id: Optional[int] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    query = db.query(Submission)

    # Default to current user's submissions if logged in and user_id not specified
    target_user_id = user_id or (current_user.id if current_user else None)
    if target_user_id:
        query = query.filter(Submission.user_id == target_user_id)

    if problem_id:
        query = query.filter(Submission.problem_id == problem_id)
    if language:
        query = query.filter(Submission.language == language)
    if verdict:
        query = query.filter(Submission.verdict == verdict)

    total = query.count()
    submissions = query.order_by(Submission.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    items = []
    for s in submissions:
        items.append({
            "id": s.id,
            "problem_id": s.problem_id,
            "problem_title": s.problem.title if s.problem else "Problem",
            "language": s.language,
            "verdict": s.verdict,
            "execution_time": s.execution_time,
            "memory_usage": s.memory_usage,
            "test_cases_passed": s.test_cases_passed,
            "total_test_cases": s.total_test_cases,
            "error_message": s.error_message,
            "score_awarded": s.score_awarded,
            "created_at": s.created_at,
            "username": s.user.username if s.user else "User"
        })

    return {
        "page": page,
        "limit": limit,
        "total": total,
        "submissions": items
    }

@router.get("/{submission_id}")
def get_submission_detail(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    sub = db.query(Submission).filter(Submission.id == submission_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")

    # Only owner or admin can view source code
    can_view_code = current_user and (current_user.id == sub.user_id or current_user.role == "admin")

    results = []
    for idx, r in enumerate(sub.results, 1):
        is_sample = r.test_case.is_sample if r.test_case else False
        res_item = {
            "test_case_num": idx,
            "is_sample": is_sample,
            "verdict": r.verdict,
            "execution_time": r.execution_time,
            "memory_usage": r.memory_usage,
        }
        if is_sample and r.test_case:
            res_item["sample_input"] = r.test_case.input_data
            res_item["expected_output"] = r.test_case.expected_output
            res_item["actual_output"] = r.actual_output
            res_item["error_output"] = r.error_output
        else:
            res_item["sample_input"] = "[Hidden Test Case]"
            res_item["expected_output"] = "[Hidden Test Case]"
            res_item["actual_output"] = "[Hidden Output]"
            res_item["error_output"] = r.error_output if r.verdict == "Runtime Error" else None
        results.append(res_item)

    return {
        "id": sub.id,
        "problem_id": sub.problem_id,
        "problem_title": sub.problem.title if sub.problem else "",
        "language": sub.language,
        "source_code": sub.source_code if can_view_code else "[Private Source Code]",
        "verdict": sub.verdict,
        "execution_time": sub.execution_time,
        "memory_usage": sub.memory_usage,
        "test_cases_passed": sub.test_cases_passed,
        "total_test_cases": sub.total_test_cases,
        "error_message": sub.error_message,
        "score_awarded": sub.score_awarded,
        "created_at": sub.created_at,
        "username": sub.user.username if sub.user else "",
        "test_case_results": results
    }
