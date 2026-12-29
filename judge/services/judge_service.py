import logging
from typing import List, Dict, Any, Optional
from judge.executors.python_executor import PythonExecutor
from judge.executors.cpp_executor import CppExecutor
from judge.executors.c_executor import CExecutor
from judge.executors.java_executor import JavaExecutor
from judge.executors.base import BaseExecutor

logger = logging.getLogger(__name__)

EXECUTORS = {
    "python": PythonExecutor,
    "py": PythonExecutor,
    "cpp": CppExecutor,
    "c++": CppExecutor,
    "c": CExecutor,
    "java": JavaExecutor,
}

def get_executor(language: str, timeout: float = 3.0, memory_limit_mb: int = 256) -> BaseExecutor:
    lang = language.lower().strip()
    executor_cls = EXECUTORS.get(lang)
    if not executor_cls:
        raise ValueError(f"Unsupported language: {language}. Supported: python, cpp, c, java")
    return executor_cls(timeout=timeout, memory_limit_mb=memory_limit_mb)

def run_custom_code(
    language: str,
    source_code: str,
    custom_input: str = "",
    timeout: float = 3.0,
    memory_limit_mb: int = 256
) -> Dict[str, Any]:
    try:
        executor = get_executor(language, timeout=timeout, memory_limit_mb=memory_limit_mb)
        res = executor.execute(source_code, stdin_data=custom_input)
        return res
    except ValueError as ve:
        return {
            "verdict": "Internal Error",
            "stdout": "",
            "stderr": str(ve),
            "execution_time": 0.0,
            "memory_usage": 0.0
        }
    except Exception as e:
        logger.exception("Unexpected execution error")
        return {
            "verdict": "Internal Error",
            "stdout": "",
            "stderr": f"Execution service error: {str(e)}",
            "execution_time": 0.0,
            "memory_usage": 0.0
        }

def evaluate_test_cases(
    language: str,
    source_code: str,
    test_cases: List[Dict[str, Any]],
    timeout: float = 2.0,
    memory_limit_mb: int = 256
) -> Dict[str, Any]:
    """
    Evaluates submitted code against multiple test cases.
    Safely segregates sample test cases from hidden test cases.
    """
    try:
        executor = get_executor(language, timeout=timeout, memory_limit_mb=memory_limit_mb)
    except ValueError as ve:
        return {
            "verdict": "Internal Error",
            "test_cases_passed": 0,
            "total_test_cases": len(test_cases),
            "execution_time": 0.0,
            "memory_usage": 0.0,
            "error_message": str(ve),
            "results": []
        }

    results = []
    passed_count = 0
    final_verdict = "Accepted"
    first_error_message = None
    max_time = 0.0
    max_mem = 0.0

    for idx, tc in enumerate(test_cases, 1):
        input_data = tc.get("input_data", "")
        expected_output = tc.get("expected_output", "")
        is_sample = tc.get("is_sample", False)
        test_case_id = tc.get("id")

        exec_res = executor.execute(source_code, stdin_data=input_data)
        verdict = exec_res.get("verdict")
        stdout = exec_res.get("stdout", "")
        stderr = exec_res.get("stderr", "")
        exec_time = exec_res.get("execution_time", 0.0)
        mem_usage = exec_res.get("memory_usage", 0.0)

        max_time = max(max_time, exec_time)
        max_mem = max(max_mem, mem_usage)

        # Handle Compilation Error immediately
        if verdict == "Compilation Error":
            return {
                "verdict": "Compilation Error",
                "test_cases_passed": 0,
                "total_test_cases": len(test_cases),
                "execution_time": exec_time,
                "memory_usage": mem_usage,
                "error_message": stderr,
                "results": [{
                    "test_case_num": 1,
                    "test_case_id": test_case_id,
                    "is_sample": is_sample,
                    "verdict": "Compilation Error",
                    "execution_time": exec_time,
                    "memory_usage": mem_usage,
                    "error_output": stderr
                }]
            }

        # Compare output if execution succeeded
        tc_verdict = verdict
        if verdict == "Success":
            normalized_actual = BaseExecutor.normalize_output(stdout)
            normalized_expected = BaseExecutor.normalize_output(expected_output)

            if normalized_actual == normalized_expected:
                tc_verdict = "Accepted"
                passed_count += 1
            else:
                tc_verdict = "Wrong Answer"
        else:
            # Runtime Error, Time Limit Exceeded, Memory Limit Exceeded
            if not first_error_message and stderr:
                first_error_message = stderr

        if tc_verdict != "Accepted" and final_verdict == "Accepted":
            final_verdict = tc_verdict
            if not first_error_message and stderr:
                first_error_message = stderr

        # Safe result object: never expose hidden test case input or expected output!
        result_item = {
            "test_case_num": idx,
            "test_case_id": test_case_id,
            "is_sample": is_sample,
            "verdict": tc_verdict,
            "execution_time": exec_time,
            "memory_usage": mem_usage,
        }

        if is_sample:
            result_item["sample_input"] = input_data
            result_item["expected_output"] = expected_output
            result_item["actual_output"] = stdout
            result_item["error_output"] = stderr
        else:
            result_item["sample_input"] = "[Hidden Test Case]"
            result_item["expected_output"] = "[Hidden Test Case]"
            result_item["actual_output"] = "[Hidden Output]"
            if tc_verdict == "Runtime Error":
                result_item["error_output"] = "Runtime Error encountered during execution."

        results.append(result_item)

    return {
        "verdict": final_verdict,
        "test_cases_passed": passed_count,
        "total_test_cases": len(test_cases),
        "execution_time": round(max_time, 3),
        "memory_usage": round(max_mem, 2),
        "error_message": first_error_message,
        "results": results
    }
