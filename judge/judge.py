import sys
import os

# Root judge entry point
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from judge.services.judge_service import run_custom_code, evaluate_test_cases

if __name__ == "__main__":
    print("CodeArena Judge Engine - Verification Mode")
    test_res = run_custom_code("python", "import sys\nprint('Engine Online')", "")
    print(f"Engine status: {test_res.get('verdict')} - {test_res.get('stdout').strip()}")
