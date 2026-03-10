"""Validation services for user input."""

from dataclasses import dataclass
from typing import List, Optional


@dataclass
class ValidationResult:
    """Result of a validation operation."""
    is_valid: bool
    error_message: Optional[str] = None


def validate_password(password: str) -> ValidationResult:
    """Validate password strength.
    
    Password requirements:
    - At least 8 characters
    - Contains at least one letter (a-z or A-Z)
    - Contains at least one number (0-9)
    
    Args:
        password: The password string to validate
        
    Returns:
        ValidationResult with is_valid=True if password meets requirements,
        otherwise is_valid=False with an error message
        
    **Feature: bilirecipe-web, Property 1: Password Validation Rejects Weak Passwords**
    """
    if len(password) < 8:
        return ValidationResult(
            is_valid=False,
            error_message="密码长度至少为8个字符"
        )
    
    has_letter = any(c.isalpha() for c in password)
    has_number = any(c.isdigit() for c in password)
    
    if not has_letter:
        return ValidationResult(
            is_valid=False,
            error_message="密码必须包含字母"
        )
    
    if not has_number:
        return ValidationResult(
            is_valid=False,
            error_message="密码必须包含数字"
        )
    
    return ValidationResult(is_valid=True)


def validate_phone(phone: str) -> ValidationResult:
    """Validate phone number format.
    
    Phone requirements:
    - Exactly 11 digits
    - Starts with valid Chinese mobile prefixes (13x, 14x, 15x, 16x, 17x, 18x, 19x)
    
    Args:
        phone: The phone number string to validate
        
    Returns:
        ValidationResult with is_valid=True if phone is valid
        
    **Feature: user-profile-avatar, Property 4: Phone Number Validation**
    **Validates: Requirements 3.1, 3.2**
    """
    if not phone or len(phone) != 11:
        return ValidationResult(
            is_valid=False,
            error_message="手机号必须为11位"
        )
    
    if not phone.isdigit():
        return ValidationResult(
            is_valid=False,
            error_message="手机号只能包含数字"
        )
    
    # Valid Chinese mobile prefixes: 13x, 14x, 15x, 16x, 17x, 18x, 19x
    valid_prefixes = ('13', '14', '15', '16', '17', '18', '19')
    if not phone.startswith(valid_prefixes):
        return ValidationResult(
            is_valid=False,
            error_message="请输入正确的手机号码"
        )
    
    return ValidationResult(is_valid=True)


def match_tags(preview_tags: List[str], taste_style: List[str]) -> List[str]:
    """Match recipe preview tags with user taste style preferences.
    
    Returns the intersection of preview_tags and taste_style, preserving
    the order from preview_tags.
    
    Args:
        preview_tags: List of tags from a recipe
        taste_style: List of user's taste style preferences
        
    Returns:
        List of matched tags (intersection of both lists)
        
    **Feature: bilirecipe-web, Property 8: Tag Matching Identifies User Preferences**
    """
    if not preview_tags or not taste_style:
        return []
    
    taste_style_set = set(taste_style)
    return [tag for tag in preview_tags if tag in taste_style_set]
