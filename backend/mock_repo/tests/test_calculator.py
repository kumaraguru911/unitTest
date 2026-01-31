"""Unit tests for the calculator app."""

from app.calculator import add, subtract, multiply, divide


def test_add_positive():
    assert add(2, 3) == 5


def test_add_negative():
    assert add(-1, -1) == -2


def test_subtract():
    assert subtract(10, 3) == 7


def test_multiply():
    assert multiply(4, 5) == 20


def test_divide():
    assert divide(10, 2) == 5


def test_divide_by_zero_raises():
    try:
        divide(1, 0)
        assert False, "Expected ZeroDivisionError"
    except ZeroDivisionError as e:
        assert "zero" in str(e).lower()


def test_add_wrong():
    """Intentionally fails to demonstrate failure output."""
    assert add(1, 1) == 3
