import sys
import os
import pytest

# Add paths
root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../"))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from judge.services.judge_service import run_custom_code, evaluate_test_cases

def test_python_custom_code_success():
    code = "import sys\nline = sys.stdin.read().strip()\nprint(f'Hello {line}')"
    res = run_custom_code("python", code, custom_input="World")
    assert res["verdict"] == "Success"
    assert "Hello World" in res["stdout"]

def test_python_compilation_syntax_error():
    code = "def solve(\nprint('bad syntax')"
    res = run_custom_code("python", code)
    assert res["verdict"] == "Compilation Error"
    assert "SyntaxError" in res["stderr"]

def test_python_runtime_error():
    code = "x = 1 / 0"
    res = run_custom_code("python", code)
    assert res["verdict"] == "Runtime Error"
    assert "ZeroDivisionError" in res["stderr"]

def test_python_time_limit_exceeded():
    code = "while True:\n    pass"
    res = run_custom_code("python", code, timeout=1.0)
    assert res["verdict"] == "Time Limit Exceeded"

def test_evaluate_test_cases_accepted():
    code = "import sys\na, b = map(int, sys.stdin.read().split())\nprint(a + b)"
    cases = [
        {"id": 1, "input_data": "2 3", "expected_output": "5", "is_sample": True},
        {"id": 2, "input_data": "10 20", "expected_output": "30", "is_sample": False}
    ]
    res = evaluate_test_cases("python", code, cases, timeout=2.0)
    assert res["verdict"] == "Accepted"
    assert res["test_cases_passed"] == 2
    assert res["total_test_cases"] == 2

    # Check hidden test case secrecy
    assert res["results"][0]["sample_input"] == "2 3"
    assert res["results"][1]["sample_input"] == "[Hidden Test Case]"
    assert res["results"][1]["expected_output"] == "[Hidden Test Case]"

def test_evaluate_test_cases_wrong_answer():
    code = "import sys\na, b = map(int, sys.stdin.read().split())\nprint(a - b)"
    cases = [
        {"id": 1, "input_data": "2 3", "expected_output": "5", "is_sample": True}
    ]
    res = evaluate_test_cases("python", code, cases, timeout=2.0)
    assert res["verdict"] == "Wrong Answer"
    assert res["test_cases_passed"] == 0
