from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./bilirecipe.db"
    
    # JWT Configuration
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # LLM Service - 阿里云千问
    LLM_API_URL: str = "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions"
    LLM_API_KEY: str = ""
    LLM_MODEL: str = "qwen3-max-2025-09-23"
    
    # OSS Configuration - 从环境变量读取，默认值仅用于开发
    OSS_ACCESS_KEY_ID: str = ""
    OSS_ACCESS_KEY_SECRET: str = ""
    OSS_ENDPOINT: str = "oss-cn-nanjing.aliyuncs.com"
    OSS_BUCKET_NAME: str = "zts1101"
    
    # Bilibili Cookie
    BILIBILI_SESSDATA: str = ""
    BILIBILI_BILI_JCT: str = ""
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    settings = Settings()
    # Debug: print OSS config on first load
    if settings.OSS_ACCESS_KEY_ID:
        print(f"[Config] OSS_ACCESS_KEY_ID loaded: {settings.OSS_ACCESS_KEY_ID[:8]}...")
    else:
        print("[Config] WARNING: OSS_ACCESS_KEY_ID is empty!")
    return settings
