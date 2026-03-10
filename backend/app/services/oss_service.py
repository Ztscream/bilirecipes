"""OSS service for image storage."""

import oss2
import uuid
from typing import Optional
import httpx

from app.core.config import get_settings


class OSSService:
    """Service for uploading and managing images on Aliyun OSS."""
    
    def __init__(self):
        settings = get_settings()
        self.auth = oss2.Auth(
            settings.OSS_ACCESS_KEY_ID,
            settings.OSS_ACCESS_KEY_SECRET
        )
        self.bucket = oss2.Bucket(
            self.auth,
            settings.OSS_ENDPOINT,
            settings.OSS_BUCKET_NAME
        )
        self.base_url = f"https://{settings.OSS_BUCKET_NAME}.{settings.OSS_ENDPOINT}"
    
    def upload_file(self, file_content: bytes, object_key: str, content_type: str = "image/jpeg") -> str:
        """Upload file content to OSS.
        
        Args:
            file_content: File bytes to upload
            object_key: Path/name in OSS (e.g., 'recipes/covers/xxx.jpg')
            content_type: MIME type of the file
            
        Returns:
            Public URL of the uploaded file
        """
        headers = {"Content-Type": content_type}
        self.bucket.put_object(object_key, file_content, headers=headers)
        return f"{self.base_url}/{object_key}"
    
    def upload_from_url(self, source_url: str, folder: str = "recipes/covers") -> Optional[str]:
        """Download image from URL and upload to OSS.
        
        Args:
            source_url: URL of the image to download
            folder: Target folder in OSS
            
        Returns:
            Public URL of the uploaded file, or None if failed
        """
        try:
            # Download image
            response = httpx.get(source_url, timeout=30, follow_redirects=True)
            response.raise_for_status()
            
            # Determine file extension
            content_type = response.headers.get("content-type", "image/jpeg")
            ext = "jpg"
            if "png" in content_type:
                ext = "png"
            elif "webp" in content_type:
                ext = "webp"
            elif "gif" in content_type:
                ext = "gif"
            
            # Generate unique filename
            filename = f"{uuid.uuid4().hex}.{ext}"
            object_key = f"{folder}/{filename}"
            
            # Upload to OSS
            return self.upload_file(response.content, object_key, content_type)
        except Exception as e:
            print(f"Failed to upload from URL: {e}")
            return None
    
    def delete_file(self, object_key: str) -> bool:
        """Delete a file from OSS.
        
        Args:
            object_key: Path/name of the file in OSS
            
        Returns:
            True if deleted successfully
        """
        try:
            self.bucket.delete_object(object_key)
            return True
        except Exception:
            return False
    
    def get_url(self, object_key: str) -> str:
        """Get public URL for an object.
        
        Args:
            object_key: Path/name of the file in OSS
            
        Returns:
            Public URL
        """
        return f"{self.base_url}/{object_key}"


def get_oss_service() -> OSSService:
    """Get OSS service instance (creates new instance each time to pick up config changes)."""
    return OSSService()
