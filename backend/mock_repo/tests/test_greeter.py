"""Unit tests for the greeter app."""

from app.greeter import greet, greet_formal


def test_greet():
    assert greet("World") == "Hello, World!"


def test_greet_empty():
    assert greet("") == "Hello, !"


def test_greet_formal():
    assert greet_formal("Mr", "Smith") == "Good day, Mr Smith."
