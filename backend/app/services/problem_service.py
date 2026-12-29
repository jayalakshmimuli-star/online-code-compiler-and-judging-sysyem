import re
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_
from app.models.models import Problem, Tag, UserProblemProgress, Submission

def normalize_topic_term(topic_str: str) -> str:
    """Normalizes plural and variation forms of DSA topics (e.g. arrays -> array, mathematics -> math)"""
    t = topic_str.lower().strip()
    if t.startswith("math"):
        return "math"
    if t.endswith("ies"):
        return t[:-3] + "y"
    if t.endswith("es") and not t.endswith("trees"):
        return t[:-2]
    if t.endswith("s") and not t.endswith("ss"):
        return t[:-1]
    return t

def build_search_filter(search_str: str):
    """
    Builds a flexible LeetCode-style search filter that matches:
    - Pure numeric ID (e.g. '1', '#1')
    - Problem ID prefix with title (e.g. '1. Two Sum', 'problem 1')
    - Title phrase or individual keywords
    - Slug
    - Topic
    - Associated Tags
    """
    cleaned = search_str.strip()
    if not cleaned:
        return None

    # 1. Pure numeric ID or #ID (e.g. "1", "#1", "25", "#25")
    if re.match(r"^#?\d+$", cleaned):
        try:
            prob_id = int(cleaned.lstrip("#"))
            return or_(
                Problem.id == prob_id,
                Problem.title.ilike(f"%{cleaned}%")
            )
        except ValueError:
            pass

    conditions = []

    # 2. Number prefix with title (e.g. "1. Two Sum", "problem 1 Two Sum")
    id_match = re.match(r"^(?:#|problem\s*)?(\d+)(?:\.|\s|$)", cleaned, re.IGNORECASE)
    if id_match:
        try:
            prob_id = int(id_match.group(1))
            conditions.append(Problem.id == prob_id)
        except ValueError:
            pass

    # 3. Match across title, slug, topic, and tags
    phrase_condition = or_(
        Problem.title.ilike(f"%{cleaned}%"),
        Problem.slug.ilike(f"%{cleaned.replace(' ', '-')}%"),
        Problem.topic.ilike(f"%{cleaned}%"),
        Problem.tags.any(or_(
            Tag.name.ilike(f"%{cleaned}%"),
            Tag.slug.ilike(f"%{cleaned.replace(' ', '-')}%")
        ))
    )
    conditions.append(phrase_condition)

    # 4. For multi-word queries (e.g. 'reverse string', 'binary search', 'coin change')
    words = [w for w in re.split(r"[\s,\.-]+", cleaned) if len(w) > 1 and not w.isdigit()]
    if len(words) > 1:
        word_conditions = []
        for word in words:
            w_norm = normalize_topic_term(word)
            word_condition = or_(
                Problem.title.ilike(f"%{word}%"),
                Problem.slug.ilike(f"%{word}%"),
                Problem.topic.ilike(f"%{word}%"),
                Problem.topic.ilike(f"%{w_norm}%"),
                Problem.tags.any(or_(
                    Tag.name.ilike(f"%{word}%"),
                    Tag.name.ilike(f"%{w_norm}%"),
                    Tag.slug.ilike(f"%{word}%")
                ))
            )
            word_conditions.append(word_condition)
        conditions.append(and_(*word_conditions))

    return or_(*conditions)

def get_filtered_problems(
    db: Session,
    search: Optional[str] = None,
    difficulty: Optional[str] = None,
    topic: Optional[str] = None,
    tag: Optional[str] = None,
    sort_by: Optional[str] = None,
    user_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 50
) -> Dict[str, Any]:
    query = db.query(Problem).filter(Problem.is_published == True)

    # 1. Search Query
    if search and search.strip():
        search_filter = build_search_filter(search)
        if search_filter is not None:
            query = query.filter(search_filter)

    # 2. Difficulty Filter
    if difficulty and difficulty.lower() != "all":
        query = query.filter(func.lower(Problem.difficulty) == difficulty.lower().strip())

    # 3. Topic Filter (Matches Topic or Tag with plural/singular normalization)
    if topic and topic.lower() != "all":
        norm_t = normalize_topic_term(topic)
        topic_cond = or_(
            Problem.topic.ilike(f"%{topic}%"),
            Problem.topic.ilike(f"%{norm_t}%"),
            Problem.tags.any(or_(
                Tag.name.ilike(f"%{topic}%"),
                Tag.name.ilike(f"%{norm_t}%"),
                Tag.slug.ilike(f"%{topic.replace(' ', '-')}%"),
                Tag.slug.ilike(f"%{norm_t.replace(' ', '-')}%")
            ))
        )
        query = query.filter(topic_cond)

    # 4. Specific Tag Filter
    if tag and tag.lower() != "all":
        query = query.filter(Problem.tags.any(or_(
            Tag.slug == tag.lower().strip(),
            Tag.name.ilike(f"%{tag.strip()}%")
        )))

    # 5. Sorting
    if sort_by == "acceptance_asc":
        query = query.order_by((Problem.accepted_submissions * 1.0 / func.nullif(Problem.total_submissions, 0)).asc())
    elif sort_by == "acceptance_desc":
        query = query.order_by((Problem.accepted_submissions * 1.0 / func.nullif(Problem.total_submissions, 0)).desc())
    elif sort_by == "submissions_desc":
        query = query.order_by(Problem.total_submissions.desc())
    else:
        query = query.order_by(Problem.id.asc())

    total = query.count()
    problems = query.offset(skip).limit(limit).all()

    # User progress status mapping
    user_status_map = {}
    if user_id:
        progresses = db.query(UserProblemProgress).filter(UserProblemProgress.user_id == user_id).all()
        user_status_map = {p.problem_id: p.status for p in progresses}

    problem_list = []
    for p in problems:
        acc_rate = round((p.accepted_submissions / p.total_submissions * 100), 1) if p.total_submissions > 0 else 0.0
        problem_list.append({
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "difficulty": p.difficulty,
            "topic": p.topic,
            "total_submissions": p.total_submissions,
            "accepted_submissions": p.accepted_submissions,
            "acceptance_rate": acc_rate,
            "is_daily": p.is_daily,
            "tags": [{"id": t.id, "name": t.name, "slug": t.slug} for t in p.tags],
            "user_status": user_status_map.get(p.id, "unsolved")
        })

    return {"total": total, "problems": problem_list}

def get_recommendations_for_user(db: Session, user_id: int, limit: int = 5) -> List[Dict[str, Any]]:
    """Smart roadmap recommendations based on topics attempted vs solved"""
    solved_problem_ids = {
        p.problem_id for p in db.query(UserProblemProgress).filter(
            UserProblemProgress.user_id == user_id,
            UserProblemProgress.status == "solved"
        ).all()
    }

    attempted_problem_ids = {
        p.problem_id for p in db.query(UserProblemProgress).filter(
            UserProblemProgress.user_id == user_id,
            UserProblemProgress.status == "attempted"
        ).all()
    }

    recommendations = []

    # Priority 1: Unsolved attempted problems (areas to conquer)
    if attempted_problem_ids:
        attempted_problems = db.query(Problem).filter(Problem.id.in_(attempted_problem_ids)).limit(2).all()
        for p in attempted_problems:
            acc_rate = round((p.accepted_submissions / p.total_submissions * 100), 1) if p.total_submissions > 0 else 0.0
            recommendations.append({
                "problem": {
                    "id": p.id,
                    "title": p.title,
                    "slug": p.slug,
                    "difficulty": p.difficulty,
                    "topic": p.topic,
                    "total_submissions": p.total_submissions,
                    "accepted_submissions": p.accepted_submissions,
                    "acceptance_rate": acc_rate,
                    "is_daily": p.is_daily,
                    "tags": [{"id": t.id, "name": t.name, "slug": t.slug} for t in p.tags],
                    "user_status": "attempted"
                },
                "reason": f"Retry: You previously attempted this {p.difficulty} problem in {p.topic}!"
            })

    # Priority 2: Unsolved problems in foundational topics
    remaining_count = limit - len(recommendations)
    if remaining_count > 0:
        unsolved_problems = db.query(Problem).filter(
            ~Problem.id.in_(solved_problem_ids.union(attempted_problem_ids))
        ).order_by(Problem.difficulty.asc(), Problem.total_submissions.desc()).limit(remaining_count).all()

        for p in unsolved_problems:
            acc_rate = round((p.accepted_submissions / p.total_submissions * 100), 1) if p.total_submissions > 0 else 0.0
            recommendations.append({
                "problem": {
                    "id": p.id,
                    "title": p.title,
                    "slug": p.slug,
                    "difficulty": p.difficulty,
                    "topic": p.topic,
                    "total_submissions": p.total_submissions,
                    "accepted_submissions": p.accepted_submissions,
                    "acceptance_rate": acc_rate,
                    "is_daily": p.is_daily,
                    "tags": [{"id": t.id, "name": t.name, "slug": t.slug} for t in p.tags],
                    "user_status": "unsolved"
                },
                "reason": f"Roadmap next step: Expand your mastery in {p.topic} ({p.difficulty.capitalize()})."
            })

    return recommendations
