import os, importlib.util, inspect

def run_tests_generator(repo_path):
    for root, _, files in os.walk(repo_path):
        for file in files:
            if file.startswith("test_") and file.endswith(".py"):
                # Dynamic loading logic...
                spec = importlib.util.spec_from_file_location("test_mod", os.path.join(root, file))
                module = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(module)
                
                for name, func in inspect.getmembers(module, inspect.isfunction):
                    if name.startswith("test_"):
                        try:
                            func()
                            yield {"name": name, "status": "pass"}
                        except AssertionError:
                            yield {"name": name, "status": "fail"}