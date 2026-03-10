"""Authentication service for user registration and login."""

from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.core.security import hash_password, verify_password, create_access_token
from app.services.validators import validate_password, validate_phone, ValidationResult


class AuthService:
    """Service for handling authentication operations."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_user_by_account(self, account: str) -> Optional[User]:
        """Get user by account (phone number).
        
        Args:
            account: The phone number to look up
            
        Returns:
            User if found, None otherwise
        """
        result = await self.db.execute(
            select(User).where(User.account == account)
        )
        return result.scalar_one_or_none()
    
    async def register_user(
        self,
        account: str,
        password: str,
        nickname: str,
        gender: str,
        taste_style: list,
        restrictions: list,
    ) -> tuple[Optional[User], Optional[str]]:
        """Register a new user.
        
        Args:
            account: Phone number
            password: Plain text password
            nickname: User nickname
            gender: User gender (male/female)
            taste_style: List of taste preferences
            restrictions: List of dietary restrictions
            
        Returns:
            Tuple of (User, None) on success, or (None, error_message) on failure
            
        **Feature: bilirecipe-web, Property 2: Duplicate Account Detection**
        **Feature: bilirecipe-web, Property 13: User Data Persistence Round-Trip**
        """
        # Validate phone number
        phone_result = validate_phone(account)
        if not phone_result.is_valid:
            return None, phone_result.error_message
        
        # Validate password
        password_result = validate_password(password)
        if not password_result.is_valid:
            return None, password_result.error_message
        
        # Check for duplicate account
        existing_user = await self.get_user_by_account(account)
        if existing_user:
            return None, "该手机号已注册"
        
        # Create new user with hashed password
        user = User(
            account=account,
            password_hash=hash_password(password),
            nickname=nickname,
            gender=gender,
            taste_style=taste_style,
            restrictions=restrictions,
        )
        
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        
        return user, None
    
    async def authenticate_user(
        self,
        account: str,
        password: str,
    ) -> tuple[Optional[User], Optional[str]]:
        """Authenticate a user with credentials.
        
        Args:
            account: Phone number
            password: Plain text password
            
        Returns:
            Tuple of (User, None) on success, or (None, error_message) on failure
            
        **Feature: bilirecipe-web, Property 3: Valid Credentials Authentication**
        **Feature: bilirecipe-web, Property 4: Invalid Credentials Rejection**
        """
        user = await self.get_user_by_account(account)
        if not user:
            return None, "账号或密码错误"
        
        if not verify_password(password, user.password_hash):
            return None, "账号或密码错误"
        
        return user, None
    
    def create_token(self, user: User) -> str:
        """Create JWT token for authenticated user.
        
        Args:
            user: The authenticated user
            
        Returns:
            JWT token string
        """
        return create_access_token(data={"sub": str(user.id), "account": user.account})
