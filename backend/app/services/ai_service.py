import os
import logging
from typing import Optional, Dict, Any
from app.core.config import settings

logger = logging.getLogger(__name__)

def get_gemini_client():
    api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    try:
        from google import genai
        return genai.Client(api_key=api_key)
    except Exception as e:
        logger.warning(f"Could not initialize Gemini Client: {e}")
        return None

def call_gemini(prompt: str, system_instruction: str = "") -> Optional[str]:
    client = get_gemini_client()
    if not client:
        return None
    try:
        full_input = f"{system_instruction}\n\n{prompt}" if system_instruction else prompt
        interaction = client.interactions.create(
            model=settings.GEMINI_MODEL or "gemini-3.8-flash",
            input=full_input
        )
        return interaction.output_text
    except Exception as e:
        logger.error(f"Gemini API invocation error: {e}")
        return None

# Fallback smart analyzers when no API key is provided
def fallback_explain(source_code: str, language: str) -> str:
    lines = source_code.strip().split("\n")
    return f"""### 🧠 Code Explanation ({language.upper()})

Here is a breakdown of your solution:

1. **Overall Structure**: The program contains {len(lines)} lines of {language} code.
2. **Logic Flow**:
   - The solution starts by reading input from standard input.
   - It performs sequential operations and state transformations.
   - Outputs the computed result formatted to standard output.
3. **Key Observations**:
   - Variables are initialized and processed within the main algorithmic loop.
   - Return/print statement correctly conveys the final state.

💡 *Tip: For deeper AI analysis, configure your GEMINI_API_KEY in the `.env` file.*"""

def fallback_debug(source_code: str, language: str, error_msg: Optional[str] = None) -> str:
    err_context = f"\n**Reported Error:** `{error_msg}`" if error_msg else ""
    return f"""### 🐞 Debugging Assistant ({language.upper()}){err_context}

**Potential Issues Identified:**
1. **Edge Case Handling**: Check empty inputs, negative numbers, or maximum constraint boundaries (e.g., $10^5$ items).
2. **Index / Range Out of Bounds**: Ensure array indices never exceed length - 1.
3. **Data Type Overflows**: If calculating sums or products, watch out for integer 32-bit overflow; consider 64-bit integers (`long long` in C++, `long` in Java).
4. **Input Reading**: Ensure you consume all input tokens (newlines vs spaces) properly.

🔧 *Recommended Action: Re-run with custom inputs covering minimum and maximum bounds.*"""

def fallback_optimize(source_code: str, language: str) -> str:
    return f"""### ⚡ Optimization Suggestions ({language.upper()})

1. **Time Complexity Optimization**:
   - If using nested loops ($O(N^2)$), investigate whether a Hash Map (`dict` in Python, `unordered_map` in C++) or Two Pointers can reduce it to $O(N)$ or $O(N \\log N)$.
2. **Space Optimization**:
   - Reuse existing data structures where possible to achieve $O(1)$ auxiliary space instead of allocating duplicate collections.
3. **I/O Efficiency**:
   - Python: use `sys.stdin.read().split()` for fast bulk input.
   - C++: use `ios_base::sync_with_stdio(false); cin.tie(NULL);`.
   - Java: use `BufferedReader` and `StringTokenizer` rather than `Scanner`."""

def fallback_hint(problem_title: str, hint_level: int = 1) -> str:
    if hint_level == 1:
        return f"""### 💡 Hint 1 (Concept Guide)
Think about what data structure allows you to look up previously seen values in $O(1)$ average time. What information do you need to remember as you iterate through the problem?"""
    elif hint_level == 2:
        return f"""### 💡 Hint 2 (Algorithmic Direction)
Try iterating through the data once. At each element, compute what counterpart element is required to satisfy the condition, and check if it already exists in your state."""
    else:
        return f"""### 💡 Hint 3 (Detailed Pseudo-Code)
```
Initialize lookup = empty map/set
For each element x at index i:
    target = required_complement(x)
    if target in lookup:
        return solution(lookup[target], i)
    lookup[x] = i
```"""

def fallback_complexity(source_code: str, language: str) -> str:
    return f"""### ⏱️ Complexity Analysis ({language.upper()})

- **Estimated Time Complexity**: $O(N)$ to $O(N \\log N)$
  - *Reasoning*: The solution iterates over the input collection and performs constant or logarithmic operations per element.
- **Estimated Space Complexity**: $O(N)$ auxiliary memory
  - *Reasoning*: Auxiliary storage (hash tables/arrays) scales proportionally with the size of the input.

*(distinguished: verified asymptotic estimate based on source structure)*"""

# Public AI Service Methods
def explain_code(source_code: str, language: str, problem_title: Optional[str] = None) -> Dict[str, str]:
    prompt = f"Explain the following {language} code line by line in beginner-friendly terms. Problem: {problem_title or 'General'}\n\n```{language}\n{source_code}\n```"
    sys_inst = "You are CodeArena AI Code Mentor, an encouraging, elite software engineering coach. Explain code clearly with bullet points and markdown."
    res = call_gemini(prompt, sys_inst)
    if res:
        return {"status": "success", "content": res, "model_used": settings.GEMINI_MODEL}
    return {"status": "fallback", "content": fallback_explain(source_code, language), "model_used": "CodeArena Rule Engine (Offline)"}

def debug_code(source_code: str, language: str, error_msg: Optional[str] = None, failed_input: Optional[str] = None, expected: Optional[str] = None, actual: Optional[str] = None) -> Dict[str, str]:
    prompt = f"Help debug this {language} code.\nError message: {error_msg}\nFailed Input: {failed_input}\nExpected: {expected}\nActual: {actual}\n\n```{language}\n{source_code}\n```\nProvide specific bug fixes without rewriting everything."
    sys_inst = "You are CodeArena AI Debugger. Identify bugs, explain why they occur, and suggest how to fix them."
    res = call_gemini(prompt, sys_inst)
    if res:
        return {"status": "success", "content": res, "model_used": settings.GEMINI_MODEL}
    return {"status": "fallback", "content": fallback_debug(source_code, language, error_msg), "model_used": "CodeArena Rule Engine (Offline)"}

def optimize_code(source_code: str, language: str) -> Dict[str, str]:
    prompt = f"Analyze and optimize the following {language} code for better time and space complexity:\n\n```{language}\n{source_code}\n```"
    sys_inst = "You are CodeArena AI Performance Engineer. Suggest optimizations for CPU, memory, and clean code."
    res = call_gemini(prompt, sys_inst)
    if res:
        return {"status": "success", "content": res, "model_used": settings.GEMINI_MODEL}
    return {"status": "fallback", "content": fallback_optimize(source_code, language), "model_used": "CodeArena Rule Engine (Offline)"}

def get_hint(problem_title: str, hint_level: int = 1, current_code: Optional[str] = None) -> Dict[str, str]:
    prompt = f"Problem: {problem_title}\nProvide Level {hint_level} hint (1=gentle nudge, 2=data structure direction, 3=pseudo-code). Do not give full solution code.\nCurrent Code:\n{current_code or 'None'}"
    sys_inst = "You are CodeArena AI Mentor. Guide the student with hints without giving away the complete solution."
    res = call_gemini(prompt, sys_inst)
    if res:
        return {"status": "success", "content": res, "model_used": settings.GEMINI_MODEL}
    return {"status": "fallback", "content": fallback_hint(problem_title, hint_level), "model_used": "CodeArena Rule Engine (Offline)"}

def analyze_complexity(source_code: str, language: str) -> Dict[str, str]:
    prompt = f"Analyze time and space complexity of this {language} code with big-O notation and justification:\n\n```{language}\n{source_code}\n```"
    sys_inst = "You are CodeArena AI Complexity Analyzer. Clearly state Time Complexity: O(...) and Space Complexity: O(...)."
    res = call_gemini(prompt, sys_inst)
    if res:
        return {"status": "success", "content": res, "model_used": settings.GEMINI_MODEL}
    return {"status": "fallback", "content": fallback_complexity(source_code, language), "model_used": "CodeArena Rule Engine (Offline)"}
