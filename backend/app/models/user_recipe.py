from datetime import datetime
from typing import Dict

from sqlalchemy import Integer, DateTime, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class UserRecipe(Base):
    """UserRecipe model for storing user's saved generated recipes."""
    
    __tablename__ = "user_recipes"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), index=True)
    recipe_id: Mapped[int] = mapped_column(Integer, ForeignKey("recipes.id"), index=True)
    generated_recipe: Mapped[Dict] = mapped_column(JSON, default=dict)
    saved_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="saved_recipes")
    recipe = relationship("Recipe", lazy="selectin")
