import subprocess
import tempfile
import shutil
import os
import re
from judge.executors.base import BaseExecutor

class JavaExecutor(BaseExecutor):
    def execute(self, source_code: str, stdin_data: str = ""):
        temp_dir = tempfile.mkdtemp(prefix="codearena_java_")

        # Determine class name (defaults to Solution)
        class_name = "Solution"
        match = re.search(r"public\s+class\s+([A-Za-z0-9_]+)", source_code)
        if match:
            class_name = match.group(1)

        src_path = os.path.join(temp_dir, f"{class_name}.java")

        try:
            with open(src_path, "w", encoding="utf-8") as f:
                f.write(source_code)

            # 1. Compile with javac
            try:
                compile_proc = subprocess.run(
                    ["javac", src_path],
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
                    "stderr": "javac compiler not found in the environment.",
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

            # 2. Run java with memory cap
            java_cmd = ["java", "-Xmx256m", "-cp", temp_dir, class_name]
            stdout, stderr, exit_code, exec_time, mem_mb, is_timeout = self.run_process_with_limits(
                java_cmd, cwd=temp_dir, stdin_data=stdin_data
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
                    "stderr": stderr,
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
