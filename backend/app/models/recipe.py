from datetime import datetime
from typing import List

from sqlalchemy import Integer, String, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Recipe(Base):
    """Recipe model for storing recipe information."""
    
    __tablename__ = "recipes"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    bvid: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    cover_url: Mapped[str] = mapped_column(String(255))
    duration: Mapped[int] = mapped_column(Integer)
    preview_tags: Mapped[List] = mapped_column(JSON, default=list)
    added_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
