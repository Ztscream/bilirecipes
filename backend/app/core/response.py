from typing import Any, Optional


class ErrorCode:
    """Error code constants for API responses."""
    
    # Validation errors (1001-1999)
    INVALID_PHONE = 1001
    WEAK_PASSWORD = 1002
    DUPLICATE_ACCOUNT = 1003
    INVALID_CREDENTIALS = 1004
    MISSING_FIELD = 1005
    INVALID_TOKEN = 1006
    TOKEN_EXPIRED = 1007
    INVALID_FILE_TYPE = 1008
    FILE_TOO_LARGE = 1009
    PHONE_ALREADY_EXISTS = 1010
    CURRENT_PASSWORD_INCORRECT = 1011
    
    # Business logic errors (2001-2999)
    RECIPE_NOT_FOUND = 2001
    USER_NOT_FOUND = 2002
    GENERATION_FAILED = 2003
    
    # Server errors (5000-5999)
    DATABASE_ERROR = 5001
    LLM_SERVICE_ERROR = 5002
    EXTERNAL_API_ERROR = 5003
    OSS_UPLOAD_FAILED = 5004
    INTERNAL_ERROR = 5999


def success_response(data: Any = None, msg: str = "success") -> dict:
    """Create a standardized success response.
    
    Args:
        data: The response data payload
        msg: Success message (default: "success")
    
    Returns:
        dict with code=0, msg, and data
    """
    return {
        "code": 0,
        "msg": msg,
        "data": data
    }


def error_response(code: int, msg: str, data: Optional[Any] = None) -> dict:
    """Create a standardized error response.
    
    Args:
        code: Error code (1001-1999 for validation, 5000-5999 for server errors)
        msg: Error message description
        data: Optional additional error data
    
    Returns:
        dict with error code, msg, and data (usually None)
    """
    return {
        "code": code,
        "msg": msg,
        "data": data
    }
