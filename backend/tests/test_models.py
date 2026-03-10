"""Tests for database models and response wrapper."""
import pytest
from datetime import datetime

from app.models import User, Recipe, UserRecipe
from app.core.response import success_response, error_response, ErrorCode
from app.core.security import hash_password, verify_password


class TestResponseWrapper:
    """Tests for API response wrapper functions."""
    
    def test_success_response_default(self):
        """Test success_response with default values."""
        result = success_response()
        assert result["code"] == 0
        assert result["msg"] == "success"
        assert result["data"] is None
    
    def test_success_response_with_data(self):
        """Test success_response with data payload."""
        data = {"user_id": 1, "token": "abc123"}
        result = success_response(data=data)
        assert result["code"] == 0
        assert result["msg"] == "success"
        assert result["data"] == data
    
    def test_success_response_custom_message(self):
        """Test success_response with custom message."""
        result = success_response(data={"id": 1}, msg="created")
        assert result["code"] == 0
        assert result["msg"] == "created"
    
    def test_error_response_validation_error(self):
        """Test error_response for validation errors (1001-1999)."""
        result = error_response(ErrorCode.INVALID_PHONE, "Invalid phone number")
        assert result["code"] == ErrorCode.INVALID_PHONE
        assert 1001 <= result["code"] <= 1999
        assert result["msg"] == "Invalid phone number"
        assert result["data"] is None
    
    def test_error_response_server_error(self):
        """Test error_response for server errors (5000-5999)."""
        result = error_response(ErrorCode.DATABASE_ERROR, "Database connection failed")
        assert result["code"] == ErrorCode.DATABASE_ERROR
        assert 5000 <= result["code"] <= 5999
        assert result["msg"] == "Database connection failed"


class TestErrorCodes:
    """Tests for error code constants."""
    
    def test_validation_error_codes_in_range(self):
        """Validation error codes should be in 1001-1999 range."""
        validation_codes = [
            ErrorCode.INVALID_PHONE,
            ErrorCode.WEAK_PASSWORD,
            ErrorCode.DUPLICATE_ACCOUNT,
            ErrorCode.INVALID_CREDENTIALS,
            ErrorCode.MISSING_FIELD,
            ErrorCode.INVALID_TOKEN,
            ErrorCode.TOKEN_EXPIRED,
        ]
        for code in validation_codes:
            assert 1001 <= code <= 1999, f"Code {code} not in validation range"
    
    def test_server_error_codes_in_range(self):
        """Server error codes should be in 5000-5999 range."""
        server_codes = [
            ErrorCode.DATABASE_ERROR,
            ErrorCode.LLM_SERVICE_ERROR,
            ErrorCode.EXTERNAL_API_ERROR,
            ErrorCode.INTERNAL_ERROR,
        ]
        for code in server_codes:
            assert 5000 <= code <= 5999, f"Code {code} not in server error range"


class TestPasswordHashing:
    """Tests for password hashing utilities."""
    
    def test_hash_password_returns_hash(self):
        """hash_password should return a bcrypt hash."""
        password = "testPassword123"
        hashed = hash_password(password)
        assert hashed != password
        assert hashed.startswith("$2b$")  # bcrypt prefix
    
    def test_verify_password_correct(self):
        """verify_password should return True for correct password."""
        password = "testPassword123"
        hashed = hash_password(password)
        assert verify_password(password, hashed) is True
    
    def test_verify_password_incorrect(self):
        """verify_password should return False for incorrect password."""
        password = "testPassword123"
        hashed = hash_password(password)
        assert verify_password("wrongPassword", hashed) is False


@pytest.mark.asyncio
async def test_user_model_creation(test_session):
    """Test User model can be created with JSON fields."""
    user = User(
        account="13800138000",
        password_hash=hash_password("password123"),
        nickname="美食家",
        gender="male",
        taste_style=["川菜", "粤菜"],
        restrictions=["辣椒", "花生"],
    )
    test_session.add(user)
    await test_session.commit()
    await test_session.refresh(user)
    
    assert user.id is not None
    assert user.account == "13800138000"
    assert user.taste_style == ["川菜", "粤菜"]
    assert user.restrictions == ["辣椒", "花生"]
    assert user.created_at is not None


@pytest.mark.asyncio
async def test_recipe_model_creation(test_session):
    """Test Recipe model can be created with JSON fields."""
    recipe = Recipe(
        bvid="BV1234567890",
        title="红烧肉",
        cover_url="https://example.com/cover.jpg",
        duration=1800,
        preview_tags=["家常菜", "猪肉", "30分钟"],
    )
    test_session.add(recipe)
    await test_session.commit()
    await test_session.refresh(recipe)
    
    assert recipe.id is not None
    assert recipe.bvid == "BV1234567890"
    assert recipe.preview_tags == ["家常菜", "猪肉", "30分钟"]
    assert recipe.added_at is not None


@pytest.mark.asyncio
async def test_user_recipe_relationship(test_session):
    """Test UserRecipe model with relationships."""
    # Create user
    user = User(
        account="13800138001",
        password_hash=hash_password("password123"),
        nickname="厨神",
        gender="female",
        taste_style=["日料"],
        restrictions=[],
    )
    test_session.add(user)
    await test_session.commit()
    
    # Create recipe
    recipe = Recipe(
        bvid="BV9876543210",
        title="寿司",
        cover_url="https://example.com/sushi.jpg",
        duration=3600,
        preview_tags=["日料", "海鲜"],
    )
    test_session.add(recipe)
    await test_session.commit()
    
    # Create user_recipe relationship
    user_recipe = UserRecipe(
        user_id=user.id,
        recipe_id=recipe.id,
        generated_recipe={
            "steps": [
                {"step_number": 1, "time_range": "0-10min", "description": "准备食材"}
            ],
            "tips": ["使用新鲜鱼肉"]
        },
    )
    test_session.add(user_recipe)
    await test_session.commit()
    await test_session.refresh(user_recipe)
    
    assert user_recipe.id is not None
    assert user_recipe.user_id == user.id
    assert user_recipe.recipe_id == recipe.id
    assert user_recipe.generated_recipe["steps"][0]["step_number"] == 1
    assert user_recipe.saved_at is not None
