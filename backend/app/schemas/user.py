from datetime import datetime
from typing import List, Optional, Dict
from pydantic import BaseModel, Field


class UserResponse(BaseModel):
    """Response schema for user profile."""
    id: int
    account: str  # Will be masked in service layer
    nickname: str
    gender: str
    avatar_url: Optional[str] = None
    taste_style: List[str]
    restrictions: List[str]
    
    model_config = {"from_attributes": True}


class UpdatePreferencesRequest(BaseModel):
    """Request schema for updating user preferences."""
    taste_style: Optional[List[str]] = None
    restrictions: Optional[List[str]] = None


class SavedRecipeResponse(BaseModel):
    """Response schema for a saved recipe."""
    id: int
    recipe_id: int
    title: str
    cover_url: str
    generated_recipe: Dict
    saved_at: datetime


class SaveRecipeRequest(BaseModel):
    """Request schema for saving a generated recipe."""
    recipe_id: int
    generated_recipe: Dict = Field(..., description="Generated recipe data")


class UserRecipesResponse(BaseModel):
    """Response schema for user's saved recipes."""
    recipes: List[SavedRecipeResponse]
    total: int


class UpdatePhoneRequest(BaseModel):
    """Request schema for updating user phone number."""
    new_phone: str = Field(..., min_length=11, max_length=11, description="New phone number (11 digits)")


class ChangePasswordRequest(BaseModel):
    """Request schema for changing user password."""
    current_password: str = Field(..., min_length=1, description="Current password for verification")
    new_password: str = Field(..., min_length=8, description="New password (8+ characters)")
