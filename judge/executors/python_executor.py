import sys
import tempfile
import shutil
import os
from judge.executors.base import BaseExecutor

class PythonExecutor(BaseExecutor):
    def execute(self, source_code: str, stdin_data: str = ""):
        temp_dir = tempfile.mkdtemp(prefix="codearena_py_")
        file_path = os.path.join(temp_dir, "solution.py")

        try:
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(source_code)

            # Use python -u for unbuffered stdout/stderr
            cmd = [sys.executable, "-u", file_path]
            stdout, stderr, exit_code, exec_time, mem_mb, is_timeout = self.run_process_with_limits(
                cmd, cwd=temp_dir, stdin_data=stdin_data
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
                # Distinguish SyntaxError (Compilation Error) from Runtime Exceptions
                verdict = "Runtime Error"
                if "SyntaxError" in stderr or "IndentationError" in stderr or "TabError" in stderr:
                    verdict = "Compilation Error"

                return {
                    "verdict": verdict,
                    "stdout": stdout,
                    "stderr": stderr,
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
