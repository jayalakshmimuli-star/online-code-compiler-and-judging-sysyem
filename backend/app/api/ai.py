from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import Problem, User
from app.schemas.schemas import (
    AIExplainRequest, AIDebugRequest, AIOptimizeRequest, AIHintRequest,
    AIComplexityRequest, AIResponse
)
from app.services.ai_service import (
    explain_code, debug_code, optimize_code, get_hint, analyze_complexity
)
from app.core.dependencies import get_current_user

router = APIRouter()

@router.post("/explain", response_model=AIResponse)
def api_explain_code(
    data: AIExplainRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    problem_title = None
    if data.problem_id:
        prob = db.query(Problem).filter(Problem.id == data.problem_id).first()
        if prob:
            problem_title = prob.title

    res = explain_code(data.source_code, data.language, problem_title=problem_title)
    return res

@router.post("/debug", response_model=AIResponse)
def api_debug_code(
    data: AIDebugRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = debug_code(
        source_code=data.source_code,
        language=data.language,
        error_msg=data.error_message,
        failed_input=data.failed_input,
        expected=data.expected_output,
        actual=data.actual_output
    )
    return res

@router.post("/optimize", response_model=AIResponse)
def api_optimize_code(
    data: AIOptimizeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = optimize_code(data.source_code, data.language)
    return res

@router.post("/hint", response_model=AIResponse)
def api_get_hint(
    data: AIHintRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    prob = db.query(Problem).filter(Problem.id == data.problem_id).first()
    if not prob:
        raise HTTPException(status_code=404, detail="Problem not found")

    res = get_hint(prob.title, hint_level=data.hint_level, current_code=data.current_code)
    return res

@router.post("/complexity", response_model=AIResponse)
def api_analyze_complexity(
    data: AIComplexityRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = analyze_complexity(data.source_code, data.language)
    return res
