from datetime import datetime
from typing import List, Optional

from sqlalchemy import Integer, String, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class User(Base):
    """User model for storing user account and preferences."""
    
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    account: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    nickname: Mapped[str] = mapped_column(String(50))
    gender: Mapped[str] = mapped_column(String(20))
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    taste_style: Mapped[List] = mapped_column(JSON, default=list)
    restrictions: Mapped[List] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    saved_recipes = relationship("UserRecipe", back_populates="user", lazy="selectin")
