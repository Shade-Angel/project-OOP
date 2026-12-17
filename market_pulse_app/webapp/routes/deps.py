from typing import Annotated
from uuid import uuid4

from fastapi import Cookie, Depends, Response
from sqlalchemy.orm import Session

from webapp import repositories
from webapp.core.database import get_db
from webapp.models import User

DbSession = Annotated[Session, Depends(get_db)]


def get_current_user(
    response: Response,
    session: DbSession,
    mp_uid: Annotated[str | None, Cookie()] = None,
) -> User:
    """Тут сделана ленивая идентификация, если нет cookie или она неизвестна = создаёт пользователя"""
    user = repositories.get_user_by_public_id(session, mp_uid) if mp_uid else None
    if user is None:
        user = repositories.create_user(session, str(uuid4()))
        session.commit()
        response.set_cookie("mp_uid", user.public_id, httponly=True, samesite="lax", max_age=31_536_000)
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
