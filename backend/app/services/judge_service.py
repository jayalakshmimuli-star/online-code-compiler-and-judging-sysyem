import sys
import os

# Ensure judge directory is importable
root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

from judge.services.judge_service import run_custom_code, evaluate_test_cases
