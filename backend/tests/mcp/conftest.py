"""Shared fixtures and helpers for MCP server tests."""

import json
import os
from contextlib import contextmanager

import pytest
from sqlmodel import Session

from src.todo_mcp.server import create_server
from src.models.user import User


@pytest.fixture
def mcp_rag():
    """RAG chatbot injected into create_server(); override to inject fakes."""
    return


@pytest.fixture
def mcp_server(test_db, monkeypatch, mcp_rag):
    from tests.helpers import create_user

    with Session(test_db) as setup:
        user = create_user(setup)
        user_id = user.id

    monkeypatch.setenv("MCP_USER_ID", str(user_id))

    @contextmanager
    def session_factory():
        session = Session(bind=test_db)
        try:
            yield session
        finally:
            session.close()

    return create_server(session_factory, rag=mcp_rag)


def payload(result):
    return json.loads(result.content[0].text)


def mcp_user(session: Session) -> User:
    return session.get(User, int(os.environ["MCP_USER_ID"]))
