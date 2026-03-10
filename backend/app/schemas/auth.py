from typing import List
from pydantic import BaseModel, Field


class RegisterRequest(BaseModel):
    """Request schema for user registration."""
    account: str = Field(..., min_length=11, max_length=11, description="Phone number")
    password: str = Field(..., min_length=8, description="Password (8+ chars, letters + numbers)")
    nickname: str = Field(..., min_length=1, max_length=50, description="User nickname")
    gender: str = Field(..., pattern="^(male|female)$", description="Gender (male/female)")
    taste_style: List[str] = Field(default_factory=list, description="Taste style preferences")
    restrictions: List[str] = Field(default_factory=list, description="Dietary restrictions")


class LoginRequest(BaseModel):
    """Request schema for user login."""
    account: str = Field(..., description="Phone number")
    password: str = Field(..., description="Password")


class TokenResponse(BaseModel):
    """Response schema for authentication token."""
    user_id: int
    token: str
    nickname: str
