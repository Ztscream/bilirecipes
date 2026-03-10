import uuid
from typing import Optional
from fastapi import APIRouter, Depends, Query, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession

from sqlalchemy import select

from app.core.database import get_db
from app.core.response import success_response, error_response, ErrorCode
from app.core.dependencies import get_current_user
from app.schemas import UpdatePreferencesRequest, SaveRecipeRequest
from app.schemas.user import UpdatePhoneRequest, ChangePasswordRequest
from app.core.security import verify_password, hash_password
from app.services.validators import validate_password
from app.services.user_recipe_service import UserRecipeService
from app.services.oss_service import get_oss_service
from app.services.validators import validate_phone
from app.models.user import User

router = APIRouter(prefix="/users", tags=["Users"])

# Avatar upload constants
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
AVATAR_FOLDER = "users/avatars"


@router.get("/me")
async def get_profile(
    current_user: User = Depends(get_current_user),
):
    """Get current user profile."""
    # Mask account (phone number) for privacy
    masked_account = current_user.account[:3] + "****" + current_user.account[-4:]
    
    return success_response({
        "id": current_user.id,
        "account": masked_account,
        "nickname": current_user.nickname,
        "gender": current_user.gender,
        "avatar_url": current_user.avatar_url,
        "taste_style": current_user.taste_style or [],
        "restrictions": current_user.restrictions or [],
    })


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Upload user avatar image.
    
    _Requirements: 6.1, 6.2, 6.3_
    """
    # Validate file type
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        return error_response(
            ErrorCode.INVALID_FILE_TYPE,
            "请选择图片文件（jpg, png, gif, webp）"
        )
    
    # Read file content and validate size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        return error_response(
            ErrorCode.FILE_TOO_LARGE,
            "图片大小不能超过5MB"
        )
    
    # Get file extension from content type
    ext_map = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/gif": "gif",
        "image/webp": "webp",
    }
    ext = ext_map.get(file.content_type, "jpg")
    
    # Generate unique filename with UUID
    filename = f"{uuid.uuid4().hex}.{ext}"
    object_key = f"{AVATAR_FOLDER}/{filename}"
    
    try:
        oss_service = get_oss_service()
        
        # Delete previous avatar if exists
        if current_user.avatar_url:
            # Extract object key from URL
            old_object_key = _extract_object_key_from_url(current_user.avatar_url)
            if old_object_key:
                oss_service.delete_file(old_object_key)
        
        # Upload new avatar
        avatar_url = oss_service.upload_file(content, object_key, file.content_type)
        
        # Update user's avatar_url in database
        current_user.avatar_url = avatar_url
        await db.commit()
        await db.refresh(current_user)
        
        return success_response({"avatar_url": avatar_url})
    except Exception as e:
        return error_response(
            ErrorCode.OSS_UPLOAD_FAILED,
            f"头像上传失败，请重试: {str(e)}"
        )


@router.delete("/avatar")
async def delete_avatar(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete user avatar and reset to default.
    
    _Requirements: 4.4, 6.4_
    """
    try:
        # Delete avatar from OSS if exists
        if current_user.avatar_url:
            oss_service = get_oss_service()
            object_key = _extract_object_key_from_url(current_user.avatar_url)
            if object_key:
                oss_service.delete_file(object_key)
        
        # Set avatar_url to null
        current_user.avatar_url = None
        await db.commit()
        await db.refresh(current_user)
        
        return success_response(None)
    except Exception as e:
        return error_response(
            ErrorCode.OSS_UPLOAD_FAILED,
            f"头像删除失败，请重试: {str(e)}"
        )


def _extract_object_key_from_url(url: str) -> Optional[str]:
    """Extract OSS object key from full URL.
    
    Args:
        url: Full OSS URL like https://bucket.oss.aliyuncs.com/users/avatars/xxx.jpg
        
    Returns:
        Object key like users/avatars/xxx.jpg, or None if extraction fails
    """
    if not url:
        return None
    try:
        # URL format: https://bucket.endpoint/object_key
        # Find the path after the domain
        from urllib.parse import urlparse
        parsed = urlparse(url)
        # Remove leading slash from path
        return parsed.path.lstrip("/")
    except Exception:
        return None


@router.put("/phone")
async def update_phone(
    request: UpdatePhoneRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update user phone number.
    
    _Requirements: 3.1, 3.3, 3.4_
    
    **Feature: user-profile-avatar, Property 5: Phone Update Persistence**
    **Feature: user-profile-avatar, Property 6: Duplicate Phone Detection**
    **Validates: Requirements 3.1, 3.3, 3.4**
    """
    new_phone = request.new_phone
    
    # Validate phone number format
    validation_result = validate_phone(new_phone)
    if not validation_result.is_valid:
        return error_response(
            ErrorCode.INVALID_PHONE,
            validation_result.error_message
        )
    
    # Check if the new phone is the same as current
    if new_phone == current_user.account:
        return success_response(None)
    
    # Check for duplicate phone numbers
    result = await db.execute(
        select(User).where(User.account == new_phone)
    )
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        return error_response(
            ErrorCode.PHONE_ALREADY_EXISTS,
            "该手机号已被其他账户使用"
        )
    
    # Update user's account field in database
    current_user.account = new_phone
    await db.commit()
    await db.refresh(current_user)
    
    return success_response(None)


@router.put("/password")
async def change_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Change user password.
    
    _Requirements: 5.1, 5.2, 5.4_
    
    **Feature: user-profile-avatar, Property 8: Password Verification**
    **Feature: user-profile-avatar, Property 9: Password Validation**
    **Validates: Requirements 5.1, 5.2, 5.3, 5.4**
    """
    # Verify current password against stored hash
    if not verify_password(request.current_password, current_user.password_hash):
        return error_response(
            ErrorCode.CURRENT_PASSWORD_INCORRECT,
            "当前密码错误"
        )
    
    # Validate new password format
    validation_result = validate_password(request.new_password)
    if not validation_result.is_valid:
        return error_response(
            ErrorCode.WEAK_PASSWORD,
            validation_result.error_message
        )
    
    # Update password hash in database
    current_user.password_hash = hash_password(request.new_password)
    await db.commit()
    await db.refresh(current_user)
    
    return success_response(None)


@router.put("/me/preferences")
async def update_preferences(
    request: UpdatePreferencesRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update user preferences.
    
    _Requirements: 6.2, 6.3_
    """
    # Update taste_style if provided
    if request.taste_style is not None:
        current_user.taste_style = request.taste_style
    
    # Update restrictions if provided
    if request.restrictions is not None:
        current_user.restrictions = request.restrictions
    
    # Commit changes
    await db.commit()
    await db.refresh(current_user)
    
    return success_response({
        "taste_style": current_user.taste_style or [],
        "restrictions": current_user.restrictions or [],
    })


@router.post("/me/recipes")
async def save_recipe(
    request: SaveRecipeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save a generated recipe to user's history.
    
    _Requirements: 5.5, 8.3_
    """
    service = UserRecipeService(db)
    user_recipe, error = await service.save_generated_recipe(
        user_id=current_user.id,
        recipe_id=request.recipe_id,
        generated_recipe=request.generated_recipe,
    )
    
    if error:
        return error_response(ErrorCode.RECIPE_NOT_FOUND, error)
    
    return success_response({
        "id": user_recipe.id,
        "recipe_id": user_recipe.recipe_id,
        "saved_at": user_recipe.saved_at.isoformat(),
    })


@router.get("/me/recipes")
async def get_user_recipes(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
):
    """Get user's saved recipes ordered by saved_at descending.
    
    _Requirements: 6.4, 8.4_
    """
    service = UserRecipeService(db)
    recipes, total = await service.get_user_recipes(
        user_id=current_user.id,
        page=page,
        limit=limit,
    )
    
    # Convert datetime to ISO format for JSON serialization
    for recipe in recipes:
        if recipe.get("saved_at"):
            recipe["saved_at"] = recipe["saved_at"].isoformat()
    
    return success_response({
        "recipes": recipes,
        "total": total,
    })
