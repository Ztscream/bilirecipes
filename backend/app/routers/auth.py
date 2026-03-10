"""Authentication routes for user registration and login."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.response import success_response, error_response, ErrorCode
from app.core.dependencies import get_current_user, refresh_token
from app.schemas.auth import RegisterRequest, LoginRequest
from app.services.auth_service import AuthService
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
async def register(
    request: RegisterRequest,
    db: AsyncSession = Depends(get_db)
):
    """Register a new user account.
    
    Creates a new user with the provided information including:
    - Phone number (account)
    - Password (hashed before storage)
    - Nickname
    - Gender
    - Taste style preferences
    - Dietary restrictions
    
    Returns JWT token on successful registration.
    
    _Requirements: 1.1, 1.6, 1.7, 8.1_
    """
    auth_service = AuthService(db)
    
    user, error = await auth_service.register_user(
        account=request.account,
        password=request.password,
        nickname=request.nickname,
        gender=request.gender,
        taste_style=request.taste_style,
        restrictions=request.restrictions,
    )
    
    if error:
        # Determine appropriate error code
        if "已注册" in error:
            return error_response(ErrorCode.DUPLICATE_ACCOUNT, error)
        elif "密码" in error:
            return error_response(ErrorCode.WEAK_PASSWORD, error)
        elif "手机号" in error:
            return error_response(ErrorCode.INVALID_PHONE, error)
        else:
            return error_response(ErrorCode.MISSING_FIELD, error)
    
    # Create token for the new user
    token = auth_service.create_token(user)
    
    return success_response({
        "user_id": user.id,
        "token": token,
        "nickname": user.nickname,
    })


@router.post("/login")
async def login(
    request: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    """Login with credentials.
    
    Authenticates user with phone number and password.
    Returns JWT token on successful authentication.
    
    _Requirements: 2.1, 2.2_
    """
    auth_service = AuthService(db)
    
    user, error = await auth_service.authenticate_user(
        account=request.account,
        password=request.password,
    )
    
    if error:
        return error_response(ErrorCode.INVALID_CREDENTIALS, error)
    
    # Create token for authenticated user
    token = auth_service.create_token(user)
    
    return success_response({
        "user_id": user.id,
        "token": token,
        "nickname": user.nickname,
    })


@router.post("/logout")
async def logout():
    """Logout current user.
    
    Clears the user session. Note: JWT tokens are stateless,
    so actual invalidation happens on the client side by
    removing the token.
    
    _Requirements: 2.3_
    """
    return success_response({"message": "已成功退出登录"})


@router.post("/refresh")
async def refresh(
    current_user: User = Depends(get_current_user)
):
    """Refresh the authentication token.
    
    Generates a new JWT token for the authenticated user,
    extending their session without requiring re-login.
    
    _Requirements: 2.4_
    """
    new_token = refresh_token(current_user)
    
    return success_response({
        "user_id": current_user.id,
        "token": new_token,
        "nickname": current_user.nickname,
    })
