from datetime import datetime
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, EmailStr, Field

# ----------------- User & Auth Schemas -----------------
class UserRegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)
    full_name: Optional[str] = None

class UserLoginRequest(BaseModel):
    email_or_username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None

class UserProfileResponse(BaseModel):
    id: int
    user_id: int
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    total_xp: int = 0
    user_rank: str = "Novice"
    current_streak: int = 0
    max_streak: int = 0
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    profile: Optional[UserProfileResponse] = None

    class Config:
        from_attributes = True

# ----------------- Problem & Test Case Schemas -----------------
class TagResponse(BaseModel):
    id: int
    name: str
    slug: str
    
    class Config:
        from_attributes = True

class TestCaseSampleResponse(BaseModel):
    id: int
    input_data: str
    expected_output: str
    is_sample: bool
    explanation: Optional[str] = None
    order_num: int

    class Config:
        from_attributes = True

class TestCaseAdminCreate(BaseModel):
    input_data: str
    expected_output: str
    is_sample: bool = False
    explanation: Optional[str] = None
    order_num: int = 1

class ProblemListResponse(BaseModel):
    id: int
    title: str
    slug: str
    difficulty: str
    topic: str
    total_submissions: int
    accepted_submissions: int
    acceptance_rate: float
    is_daily: bool
    tags: List[TagResponse] = []
    user_status: Optional[str] = None  # 'solved', 'attempted', 'unsolved'

    class Config:
        from_attributes = True

class ProblemDetailResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: str
    difficulty: str
    topic: str
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    constraints: Optional[str] = None
    sample_input: Optional[str] = None
    sample_output: Optional[str] = None
    sample_explanation: Optional[str] = None
    time_limit: float
    memory_limit: int
    total_submissions: int
    accepted_submissions: int
    acceptance_rate: float
    is_daily: bool
    tags: List[TagResponse] = []
    sample_test_cases: List[TestCaseSampleResponse] = []
    starter_codes: Optional[Dict[str, str]] = None
    user_status: Optional[str] = None

    class Config:
        from_attributes = True

class ProblemCreateRequest(BaseModel):
    title: str
    description: str
    difficulty: str
    topic: str
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    constraints: Optional[str] = None
    sample_input: Optional[str] = None
    sample_output: Optional[str] = None
    sample_explanation: Optional[str] = None
    time_limit: float = 2.0
    memory_limit: int = 256
    is_daily: bool = False
    tags: List[str] = []
    test_cases: List[TestCaseAdminCreate] = []

class ProblemUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    difficulty: Optional[str] = None
    topic: Optional[str] = None
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    constraints: Optional[str] = None
    sample_input: Optional[str] = None
    sample_output: Optional[str] = None
    sample_explanation: Optional[str] = None
    time_limit: Optional[float] = None
    memory_limit: Optional[int] = None
    is_daily: Optional[bool] = None

# ----------------- Submission & Execution Schemas -----------------
class CodeRunRequest(BaseModel):
    problem_id: Optional[int] = None
    language: str  # 'python', 'cpp', 'c', 'java'
    source_code: str
    custom_input: Optional[str] = ""

class CodeRunResponse(BaseModel):
    verdict: str  # 'Accepted', 'Wrong Answer', 'Compilation Error', 'Runtime Error', 'Time Limit Exceeded', etc.
    stdout: str = ""
    stderr: str = ""
    execution_time: float = 0.0
    memory_usage: float = 0.0
    test_case_results: Optional[List[Dict[str, Any]]] = None

class SubmissionSubmitRequest(BaseModel):
    problem_id: int
    language: str
    source_code: str
    contest_id: Optional[int] = None

class SubmissionResultItem(BaseModel):
    test_case_num: int
    is_sample: bool
    verdict: str
    execution_time: float
    memory_usage: float
    sample_input: Optional[str] = None
    expected_output: Optional[str] = None
    actual_output: Optional[str] = None
    error_output: Optional[str] = None

class SubmissionResponse(BaseModel):
    id: int
    problem_id: int
    problem_title: str
    language: str
    verdict: str
    execution_time: float
    memory_usage: float
    test_cases_passed: int
    total_test_cases: int
    error_message: Optional[str] = None
    score_awarded: int
    created_at: datetime
    test_case_results: Optional[List[SubmissionResultItem]] = None

    class Config:
        from_attributes = True

# ----------------- Dashboard & Analytics Schemas -----------------
class DashboardStatsResponse(BaseModel):
    total_solved: int
    easy_solved: int
    medium_solved: int
    hard_solved: int
    total_easy: int
    total_medium: int
    total_hard: int
    total_submissions: int
    acceptance_rate: float
    current_streak: int
    total_xp: int
    user_rank: str
    global_rank: Optional[int] = None

class ActivityItem(BaseModel):
    date: str
    count: int
    level: int  # 0 to 4 for heatmap intensity

class DashboardActivityResponse(BaseModel):
    activities: List[ActivityItem]
    weekly_breakdown: List[Dict[str, Any]]

class RecommendationItem(BaseModel):
    problem: ProblemListResponse
    reason: str

# ----------------- AI Assistant Schemas -----------------
class AIExplainRequest(BaseModel):
    problem_id: Optional[int] = None
    language: str
    source_code: str

class AIDebugRequest(BaseModel):
    problem_id: Optional[int] = None
    language: str
    source_code: str
    error_message: Optional[str] = None
    failed_input: Optional[str] = None
    actual_output: Optional[str] = None
    expected_output: Optional[str] = None

class AIOptimizeRequest(BaseModel):
    problem_id: Optional[int] = None
    language: str
    source_code: str

class AIHintRequest(BaseModel):
    problem_id: int
    current_code: Optional[str] = None
    hint_level: int = 1  # 1: subtle concept, 2: algorithm direction, 3: detailed pseudo-code

class AIComplexityRequest(BaseModel):
    language: str
    source_code: str

class AIResponse(BaseModel):
    status: str = "success"
    content: str
    model_used: str

# ----------------- Leaderboard Schemas -----------------
class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    username: str
    avatar_url: Optional[str] = None
    full_name: Optional[str] = None
    solved_count: int
    total_xp: int
    user_rank: str
    streak: int

# ----------------- Contest Schemas -----------------
class ContestListItem(BaseModel):
    id: int
    title: str
    slug: str
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime
    duration_minutes: int
    is_active: bool
    status: str  # 'upcoming', 'active', 'ended'
    participant_count: int
    is_registered: bool = False

    class Config:
        from_attributes = True

class ContestDetailResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime
    duration_minutes: int
    status: str
    problems: List[Dict[str, Any]] = []
    is_registered: bool = False

    class Config:
        from_attributes = True
