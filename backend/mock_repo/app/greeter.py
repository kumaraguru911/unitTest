"""Simple greeter - another module under test."""


def greet(name: str) -> str:
    """Return a greeting for the given name."""
    return f"Hello, {name}!"


def greet_formal(title: str, name: str) -> str:
    """Return a formal greeting."""
    return f"Good day, {title} {name}."
