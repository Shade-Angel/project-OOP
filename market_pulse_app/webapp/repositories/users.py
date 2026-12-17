"""Запросы к пользователям"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from webapp.models import User


def get_user_by_public_id(session: Session, public_id: str) -> User | None:
    """Публичный id"""
    return session.scalars(select(User).where(User.public_id == public_id)).one_or_none()


def create_user(session: Session, public_id: str) -> User:
    user = User(public_id=public_id)
    session.add(user)
    session.flush()
    return user
