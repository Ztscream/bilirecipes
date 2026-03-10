from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.response import success_response, error_response, ErrorCode
from app.models.user import User
from app.schemas.recipe import (
    RecipeResponse, RecipeCreate, GenerateRequest, GenerateResponse,
    ParseVideoRequest, ParseVideoResponse, ParseErrorCode
)
from app.services.recipe_service import RecipeService
from app.services.recipe_generation_service import RecipeGenerationService, RecipeGenerationError
from app.services.bilibili_service import BilibiliService
from app.services.llm_service import LLMService, LLMServiceError

router = APIRouter(prefix="/recipes", tags=["Recipes"])


@router.get("")
async def list_recipes(
    keyword: Optional[str] = Query(None, description="Search keyword"),
    tags: Optional[str] = Query(None, description="Filter tags (comma-separated)"),
    time_filter: Optional[str] = Query(None, alias="time", description="Time filter (e.g., '15分钟内', '30分钟内')"),
    difficulty: Optional[str] = Query(None, description="Difficulty filter (e.g., '简单', '中等', '进阶')"),
    cuisine: Optional[str] = Query(None, description="Cuisine filter (e.g., '川菜', '粤菜')"),
    other: Optional[str] = Query(None, description="Other tag filter"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    random: bool = Query(False, description="Return recipes in random order"),
    db: AsyncSession = Depends(get_db)
):
    """List recipes with optional search and filtering.
    
    Searches in title and tags. Supports filtering by time, difficulty, 
    cuisine, and other tags. Supports pagination.
    """
    service = RecipeService(db)
    
    # Build tag groups - each group uses OR internally, groups use AND between them
    tag_groups: List[List[str]] = []
    
    # Parse comma-separated tags as a group
    if tags:
        tag_groups.append([t.strip() for t in tags.split(",") if t.strip()])
    
    # Each filter category is a separate group (OR within group, AND between groups)
    if time_filter:
        tag_groups.append([t.strip() for t in time_filter.split(",") if t.strip()])
    if difficulty:
        tag_groups.append([t.strip() for t in difficulty.split(",") if t.strip()])
    if cuisine:
        tag_groups.append([t.strip() for t in cuisine.split(",") if t.strip()])
    if other:
        tag_groups.append([t.strip() for t in other.split(",") if t.strip()])
    
    recipes, total, has_more = await service.list_recipes(
        keyword=keyword,
        tag_groups=tag_groups if tag_groups else None,
        page=page,
        limit=limit,
        random_order=random,
    )
    
    return success_response({
        "recipes": [RecipeResponse.model_validate(r).model_dump() for r in recipes],
        "total": total,
        "page": page,
        "has_more": has_more
    })


@router.get("/{recipe_id}")
async def get_recipe(
    recipe_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get recipe details by ID."""
    service = RecipeService(db)
    recipe = await service.get_recipe_by_id(recipe_id)
    
    if not recipe:
        return error_response(
            ErrorCode.RECIPE_NOT_FOUND,
            f"Recipe with id {recipe_id} not found"
        )
    
    return success_response(RecipeResponse.model_validate(recipe).model_dump())


@router.post("/{recipe_id}/generate")
async def generate_steps(
    recipe_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Generate personalized recipe steps using LLM.
    
    This endpoint:
    1. Fetches the recipe from database
    2. Gets video subtitles from Bilibili
    3. Generates personalized steps using LLM with user preferences
    4. Returns structured recipe steps
    
    _Requirements: 5.3, 5.4, 5.6_
    """
    # Get recipe from database
    recipe_service = RecipeService(db)
    recipe = await recipe_service.get_recipe_by_id(recipe_id)
    
    if not recipe:
        return error_response(
            ErrorCode.RECIPE_NOT_FOUND,
            f"Recipe with id {recipe_id} not found"
        )
    
    # Generate recipe steps
    generation_service = RecipeGenerationService()
    
    try:
        result = await generation_service.generate_recipe_with_fallback(
            bvid=recipe.bvid,
            video_title=recipe.title,
            taste_style=current_user.taste_style or [],
            restrictions=current_user.restrictions or [],
        )
        
        return success_response(result)
        
    except RecipeGenerationError as e:
        # Map error codes to appropriate response codes
        if e.error_code == "VIDEO_NOT_FOUND":
            return error_response(
                ErrorCode.EXTERNAL_API_ERROR,
                e.message
            )
        elif e.error_code == "LLM_GENERATION_FAILED":
            return error_response(
                ErrorCode.LLM_SERVICE_ERROR,
                e.message
            )
        else:
            return error_response(
                ErrorCode.GENERATION_FAILED,
                e.message
            )
    except Exception as e:
        return error_response(
            ErrorCode.INTERNAL_ERROR,
            f"生成食谱时发生未知错误: {str(e)}"
        )


@router.post("/parse")
async def parse_video(request: ParseVideoRequest):
    """Parse a Bilibili video URL and generate recipe.
    
    This endpoint:
    1. Extracts BVID from the provided URL
    2. Fetches video info and subtitles from Bilibili
    3. Generates recipe using LLM
    4. Returns structured recipe result
    
    _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_
    """
    # Step 1: Extract BVID from URL
    bvid = BilibiliService.extract_bvid(request.url)
    if not bvid:
        return error_response(
            ErrorCode.EXTERNAL_API_ERROR,
            "无效的视频链接格式",
            {"error": {"code": ParseErrorCode.INVALID_URL.value, "message": "请输入有效的B站视频链接"}}
        )
    
    # Step 2: Fetch video info and subtitles
    bilibili_service = BilibiliService()
    video_data = await bilibili_service.get_video_subtitles(bvid)
    
    if not video_data:
        return error_response(
            ErrorCode.EXTERNAL_API_ERROR,
            "无法获取视频信息",
            {"error": {"code": ParseErrorCode.VIDEO_NOT_FOUND.value, "message": "无法获取视频信息，请检查链接"}}
        )
    
    video_info = video_data.get("video_info", {})
    video_title = video_info.get("title", "未知标题")
    subtitle_text = video_data.get("subtitle_text", "")
    
    # Step 3: Use video title and description as fallback if no subtitles
    if not subtitle_text:
        # Use title and description as fallback content (Requirement 5.3)
        video_desc = video_info.get("desc", "")
        subtitle_text = f"视频标题：{video_title}\n视频描述：{video_desc}" if video_desc else f"视频标题：{video_title}"
    
    # Step 4: Generate recipe using LLM
    llm_service = LLMService()
    try:
        result = await llm_service.generate_recipe_steps(
            subtitle_text=subtitle_text,
            video_title=video_title,
            taste_style=[],
            restrictions=[],
        )
        
        # Build response
        response_data = ParseVideoResponse(
            video_title=video_title,
            steps=[{"step_number": s["step_number"], "time_range": s["time_range"], "description": s["description"]} for s in result.get("steps", [])],
            ingredients=result.get("ingredients", []),
            nutrition=result.get("nutrition"),
            tips=result.get("tips"),
        )
        
        return success_response(response_data.model_dump())
        
    except LLMServiceError as e:
        return error_response(
            ErrorCode.LLM_SERVICE_ERROR,
            "生成食谱失败",
            {"error": {"code": ParseErrorCode.LLM_GENERATION_FAILED.value, "message": f"生成失败，请稍后重试: {str(e)}"}}
        )
    except Exception as e:
        return error_response(
            ErrorCode.INTERNAL_ERROR,
            "服务器内部错误",
            {"error": {"code": ParseErrorCode.INTERNAL_ERROR.value, "message": f"服务器内部错误: {str(e)}"}}
        )
