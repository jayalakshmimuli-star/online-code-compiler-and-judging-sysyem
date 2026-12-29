import subprocess
import tempfile
import shutil
import os
import platform
from judge.executors.base import BaseExecutor

class CppExecutor(BaseExecutor):
    def execute(self, source_code: str, stdin_data: str = ""):
        temp_dir = tempfile.mkdtemp(prefix="codearena_cpp_")
        src_path = os.path.join(temp_dir, "solution.cpp")
        exe_name = "solution.exe" if platform.system() == "Windows" else "solution"
        exe_path = os.path.join(temp_dir, exe_name)

        try:
            with open(src_path, "w", encoding="utf-8") as f:
                f.write(source_code)

            # Check compiler availability
            compiler = "g++"
            # 1. Compile
            compile_cmd = [compiler, "-O2", "-std=c++17", src_path, "-o", exe_path]
            try:
                compile_proc = subprocess.run(
                    compile_cmd,
                    cwd=temp_dir,
                    capture_output=True,
                    text=True,
                    timeout=10,
                    encoding="utf-8",
                    errors="replace"
                )
            except FileNotFoundError:
                return {
                    "verdict": "Internal Error",
                    "stdout": "",
                    "stderr": "g++ compiler not found in the environment.",
                    "execution_time": 0.0,
                    "memory_usage": 0.0
                }
            except subprocess.TimeoutExpired:
                return {
                    "verdict": "Compilation Error",
                    "stdout": "",
                    "stderr": "Compilation timed out after 10s.",
                    "execution_time": 10.0,
                    "memory_usage": 0.0
                }

            if compile_proc.returncode != 0:
                return {
                    "verdict": "Compilation Error",
                    "stdout": "",
                    "stderr": compile_proc.stderr,
                    "execution_time": 0.0,
                    "memory_usage": 0.0
                }

            # 2. Execute compiled binary
            stdout, stderr, exit_code, exec_time, mem_mb, is_timeout = self.run_process_with_limits(
                [exe_path], cwd=temp_dir, stdin_data=stdin_data
            )

            if is_timeout:
                return {
                    "verdict": "Time Limit Exceeded",
                    "stdout": stdout,
                    "stderr": f"Time limit exceeded ({self.timeout}s)",
                    "execution_time": self.timeout,
                    "memory_usage": mem_mb
                }

            if exit_code != 0:
                return {
                    "verdict": "Runtime Error",
                    "stdout": stdout,
                    "stderr": stderr or f"Process exited with error code {exit_code}",
                    "execution_time": round(exec_time, 3),
                    "memory_usage": round(mem_mb, 2)
                }

            if mem_mb > self.memory_limit_mb:
                return {
                    "verdict": "Memory Limit Exceeded",
                    "stdout": stdout,
                    "stderr": f"Memory limit exceeded ({mem_mb:.1f}MB > {self.memory_limit_mb}MB)",
                    "execution_time": round(exec_time, 3),
                    "memory_usage": round(mem_mb, 2)
                }

            return {
                "verdict": "Success",
                "stdout": stdout,
                "stderr": stderr,
                "execution_time": round(exec_time, 3),
                "memory_usage": round(mem_mb, 2)
            }

        finally:
            shutil.rmtree(temp_dir, ignore_errors=True)
