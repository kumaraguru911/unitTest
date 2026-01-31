import os
import sys
import time
import importlib.util
import inspect
import traceback


def _resolve_path(path: str) -> str:
    """Resolve path relative to backend directory."""
    if os.path.isabs(path):
        return os.path.normpath(path)
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    return os.path.normpath(os.path.join(backend_dir, path))


def _collect_test_files(path: str) -> list[tuple[str, str]]:
    """Collect (root, full_path) for each test file. Returns empty if path invalid."""
    if os.path.isfile(path):
        if path.endswith(".py") and (
            os.path.basename(path).startswith("test_")
            or os.path.basename(path).endswith("_test.py")
        ):
            return [(os.path.dirname(path), path)]
        return []
    if os.path.isdir(path):
        files = []
        for root, _, filenames in os.walk(path):
            for f in filenames:
                if (f.startswith("test_") or f.endswith("_test.py")) and f.endswith(".py"):
                    files.append((root, os.path.join(root, f)))
        return files
    return []


def run_tests_generator(test_path: str):
    """
    Yield test results from the given path (file or directory of test files).
    - If path does not exist: yield error
    - If path has no test files: yield error
    - Otherwise: run tests with project root on sys.path for imports
    """
    resolved = _resolve_path(test_path)

    if not os.path.exists(resolved):
        yield {
            "type": "error",
            "message": f"Path does not exist: {test_path}",
        }
        return

    test_files = _collect_test_files(resolved)
    if not test_files:
        if os.path.isfile(resolved):
            yield {
                "type": "error",
                "message": f"Not a test file (must start with 'test_' or end with '_test.py'): {test_path}",
            }
        else:
            yield {
                "type": "error",
                "message": f"No test files found in directory. Use files like test_*.py or *_test.py: {test_path}",
            }
        return

    # Add project root to sys.path so "from app.xxx" works (app lives next to tests/)
    first_root = test_files[0][0]
    project_root = os.path.dirname(first_root)
    added_paths = []
    for candidate in [project_root, first_root]:
        c = os.path.abspath(candidate)
        if c not in sys.path and os.path.isdir(c):
            sys.path.insert(0, c)
            added_paths.append(c)

    try:
        for root, full_path in test_files:
            try:
                spec = importlib.util.spec_from_file_location("test_mod", full_path)
                module = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(module)

                for name, func in inspect.getmembers(module, inspect.isfunction):
                    if name.startswith("test_"):
                        start = time.perf_counter()
                        try:
                            func()
                            duration_ms = (time.perf_counter() - start) * 1000
                            yield {
                                "type": "test_result",
                                "name": name,
                                "status": "pass",
                                "duration": round(duration_ms, 2),
                                "error_message": None,
                            }
                        except AssertionError as e:
                            duration_ms = (time.perf_counter() - start) * 1000
                            yield {
                                "type": "test_result",
                                "name": name,
                                "status": "fail",
                                "duration": round(duration_ms, 2),
                                "error_message": str(e),
                            }
                        except Exception as e:
                            duration_ms = (time.perf_counter() - start) * 1000
                            yield {
                                "type": "test_result",
                                "name": name,
                                "status": "error",
                                "duration": round(duration_ms, 2),
                                "error_message": f"{type(e).__name__}: {e}\n{traceback.format_exc()}",
                            }
            except Exception as e:
                yield {
                    "type": "test_result",
                    "name": f"{os.path.basename(full_path)} (load error)",
                    "status": "error",
                    "duration": 0,
                    "error_message": f"Failed to load: {e}",
                }
    finally:
        for p in added_paths:
            if p in sys.path:
                sys.path.remove(p)

    yield {"type": "run_complete"}
