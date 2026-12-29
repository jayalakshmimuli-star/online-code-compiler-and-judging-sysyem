import os
import sys
import pytest

root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../"))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from judge.services.judge_service import run_custom_code, evaluate_test_cases

def test_python_judge_scenarios():
    # 1. Correct output
    res_ok = run_custom_code("python", "print('Hello CodeArena')")
    assert res_ok["verdict"] == "Success"
    assert "Hello CodeArena" in res_ok["stdout"]

    # 2. Syntax/Compilation Error
    res_syntax = run_custom_code("python", "def func( x: print(x)")
    assert res_syntax["verdict"] == "Compilation Error"
    assert "SyntaxError" in res_syntax["stderr"]

    # 3. Runtime Error (Division by Zero)
    res_re = run_custom_code("python", "x = 10 / 0")
    assert res_re["verdict"] == "Runtime Error"
    assert "ZeroDivisionError" in res_re["stderr"]

    # 4. Infinite Loop Timeout
    res_tle = run_custom_code("python", "while True: pass", timeout=1.0)
    assert res_tle["verdict"] == "Time Limit Exceeded"
    assert res_tle["execution_time"] >= 1.0

    # 5. Wrong Answer via evaluate_test_cases
    test_cases = [
        {"input_data": "4 9\n2 7 11 15", "expected_output": "0 1", "is_sample": True, "id": 1},
        {"input_data": "3 6\n3 2 4", "expected_output": "1 2", "is_sample": False, "id": 2}
    ]
    res_wa = evaluate_test_cases("python", "print('0 0')", test_cases)
    assert res_wa["verdict"] == "Wrong Answer"
    assert res_wa["test_cases_passed"] == 0
    # Confirm hidden test case secrecy
    assert res_wa["results"][1]["sample_input"] == "[Hidden Test Case]"
    assert res_wa["results"][1]["expected_output"] == "[Hidden Test Case]"

    # 6. Accepted via evaluate_test_cases
    code_accepted = """
import sys
data = sys.stdin.read().split()
if data and data[0] == '4':
    print('0 1')
else:
    print('1 2')
"""
    res_ac = evaluate_test_cases("python", code_accepted, test_cases)
    assert res_ac["verdict"] == "Accepted"
    assert res_ac["test_cases_passed"] == 2

def test_cpp_judge_scenarios():
    # 1. C++ Correct
    cpp_code = """
#include <iostream>
using namespace std;
int main() {
    cout << "C++ Engine Online" << endl;
    return 0;
}
"""
    res = run_custom_code("cpp", cpp_code)
    assert res["verdict"] == "Success"
    assert "C++ Engine Online" in res["stdout"]

    # 2. C++ Compilation Error
    cpp_ce = """
#include <iostream>
int main() {
    non_existent_function();
    return 0;
}
"""
    res_ce = run_custom_code("cpp", cpp_ce)
    assert res_ce["verdict"] == "Compilation Error"
    assert len(res_ce["stderr"]) > 0

    # 3. C++ Runtime Error (uncaught exception)
    cpp_re = """
#include <stdexcept>
int main() {
    throw std::runtime_error("Simulated C++ Runtime Error");
    return 0;
}
"""
    res_re = run_custom_code("cpp", cpp_re)
    assert res_re["verdict"] == "Runtime Error"

    # 4. C++ Timeout
    cpp_tle = """
int main() {
    while(true) {}
    return 0;
}
"""
    res_tle = run_custom_code("cpp", cpp_tle, timeout=1.0)
    assert res_tle["verdict"] == "Time Limit Exceeded"

def test_c_judge_scenarios():
    # 1. C Correct
    c_code = """
#include <stdio.h>
int main() {
    printf("C Engine Online\\n");
    return 0;
}
"""
    res = run_custom_code("c", c_code)
    assert res["verdict"] == "Success"
    assert "C Engine Online" in res["stdout"]

    # 2. C Compilation Error
    c_ce = """
#include <stdio.h>
int main() {
    undeclared_var = 42;
    return 0;
}
"""
    res_ce = run_custom_code("c", c_ce)
    assert res_ce["verdict"] == "Compilation Error"
    assert len(res_ce["stderr"]) > 0

    # 3. C Timeout
    c_tle = """
int main() {
    while(1) {}
    return 0;
}
"""
    res_tle = run_custom_code("c", c_tle, timeout=1.0)
    assert res_tle["verdict"] == "Time Limit Exceeded"
