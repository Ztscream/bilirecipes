from datetime import datetime
from enum import Enum
from typing import List, Optional, Dict
from pydantic import BaseModel, Field


class ParseErrorCode(str, Enum):
    """Error codes for video parsing API."""
    INVALID_URL = "INVALID_URL"
    VIDEO_NOT_FOUND = "VIDEO_NOT_FOUND"
    SUBTITLE_FETCH_FAILED = "SUBTITLE_FETCH_FAILED"
    LLM_GENERATION_FAILED = "LLM_GENERATION_FAILED"
    INTERNAL_ERROR = "INTERNAL_ERROR"


class RecipeStep(BaseModel):
    """Schema for a single recipe step."""
    step_number: int
    time_range: str
    description: str


class RecipeCreate(BaseModel):
    """Request schema for creating a recipe."""
    bvid: str = Field(..., max_length=20, description="Bilibili video ID")
    title: str = Field(..., max_length=255, description="Recipe title")
    cover_url: str = Field(..., max_length=255, description="Cover image URL")
    duration: int = Field(..., ge=0, description="Video duration in seconds")
    preview_tags: List[str] = Field(default_factory=list, description="Preview tags")


class RecipeResponse(BaseModel):
    """Response schema for a recipe."""
    id: int
    bvid: str
    title: str
    cover_url: str
    duration: int
    preview_tags: List[str]
    added_at: datetime
    
    model_config = {"from_attributes": True}


class RecipeListResponse(BaseModel):
    """Response schema for recipe list."""
    recipes: List[RecipeResponse]
    total: int
    page: int
    has_more: bool


class GenerateRequest(BaseModel):
    """Request schema for generating recipe steps."""
    user_id: int


class GenerateResponse(BaseModel):
    """Response schema for generated recipe steps."""
    steps: List[RecipeStep]
    nutrition: Optional[dict] = None
    tips: Optional[List[str]] = None


class Ingredient(BaseModel):
    """Schema for a single ingredient."""
    name: str
    amount: str


class ParseVideoRequest(BaseModel):
    """Request schema for parsing a video URL."""
    url: str = Field(..., description="B站视频链接或BVID")


class ParseVideoResponse(BaseModel):
    """Response schema for parsed video recipe."""
    video_title: str = Field(..., description="视频标题")
    steps: List[RecipeStep] = Field(default_factory=list, description="烹饪步骤")
    ingredients: List[Ingredient] = Field(default_factory=list, description="食材清单")
    nutrition: Optional[Dict[str, str]] = Field(None, description="营养信息")
    tips: Optional[List[str]] = Field(None, description="烹饪小贴士")
