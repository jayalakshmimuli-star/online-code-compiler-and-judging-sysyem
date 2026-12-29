import os
import sys
import time
import subprocess
import tempfile
import shutil
import psutil
from typing import Dict, Any, Optional, Tuple

class BaseExecutor:
    def __init__(self, timeout: float = 3.0, memory_limit_mb: int = 256):
        self.timeout = timeout
        self.memory_limit_mb = memory_limit_mb

    def execute(self, source_code: str, stdin_data: str = "") -> Dict[str, Any]:
        raise NotImplementedError

    @staticmethod
    def normalize_output(text: str) -> str:
        if text is None:
            return ""
        # Normalize newlines and strip trailing whitespace per line and overall
        lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
        stripped_lines = [line.rstrip() for line in lines]
        # Remove trailing empty lines
        while stripped_lines and stripped_lines[-1] == "":
            stripped_lines.pop()
        return "\n".join(stripped_lines)

    def run_process_with_limits(
        self, cmd: list, cwd: str, stdin_data: str = ""
    ) -> Tuple[str, str, int, float, float, bool]:
        """
        Executes a command enforcing timeout and measuring peak memory.
        Returns: (stdout, stderr, exit_code, execution_time_sec, memory_mb, is_timeout)
        """
        start_time = time.perf_counter()
        peak_memory_mb = 0.0
        is_timeout = False

        creationflags = 0
        if sys.platform == "win32":
            try:
                import ctypes
                ctypes.windll.kernel32.SetErrorMode(0x0002 | 0x0001)
            except Exception:
                pass
            creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)

        try:
            proc = subprocess.Popen(
                cmd,
                cwd=cwd,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                encoding="utf-8",
                errors="replace",
                creationflags=creationflags
            )

            try:
                # Track memory if psutil is available
                ps_proc = None
                try:
                    ps_proc = psutil.Process(proc.pid)
                except:
                    pass

                stdout, stderr = proc.communicate(input=stdin_data, timeout=self.timeout)
                exit_code = proc.returncode

                if ps_proc:
                    try:
                        mem_info = ps_proc.memory_info()
                        peak_memory_mb = mem_info.rss / (1024 * 1024)
                    except:
                        peak_memory_mb = 10.0

            except subprocess.TimeoutExpired:
                is_timeout = True
                proc.kill()
                stdout, stderr = proc.communicate()
                exit_code = -1

            execution_time = time.perf_counter() - start_time
            return stdout, stderr, exit_code, execution_time, peak_memory_mb, is_timeout

        except Exception as e:
            execution_time = time.perf_counter() - start_time
            return "", str(e), 1, execution_time, 0.0, False
