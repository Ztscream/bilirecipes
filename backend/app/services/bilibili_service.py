"""Bilibili subtitle fetcher service.

This service fetches video information and subtitles from Bilibili videos
for recipe generation.
"""

import json
import re
from typing import Optional, List, Dict, Any
import httpx

from app.core.config import get_settings


class BilibiliSubtitle:
    """Represents a parsed subtitle entry."""
    
    def __init__(self, start: float, end: float, content: str):
        self.start = start
        self.end = end
        self.content = content
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "start": self.start,
            "end": self.end,
            "content": self.content
        }


class BilibiliService:
    """Service for fetching Bilibili video info and subtitles."""
    
    # Bilibili API endpoints
    VIDEO_INFO_API = "https://api.bilibili.com/x/web-interface/view"
    PLAYER_API = "https://api.bilibili.com/x/player/v2"
    
    def __init__(self, timeout: float = 30.0):
        """Initialize the Bilibili service.
        
        Args:
            timeout: HTTP request timeout in seconds
        """
        self.timeout = timeout
        self.settings = get_settings()
        
        # Build headers with cookie support for AI-generated subtitles
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Referer": "https://www.bilibili.com",
        }
        
        # Add cookie if configured
        if self.settings.BILIBILI_SESSDATA:
            cookie_parts = [f"SESSDATA={self.settings.BILIBILI_SESSDATA}"]
            if self.settings.BILIBILI_BILI_JCT:
                cookie_parts.append(f"bili_jct={self.settings.BILIBILI_BILI_JCT}")
            self.headers["Cookie"] = "; ".join(cookie_parts)

    async def get_video_info(self, bvid: str) -> Optional[Dict[str, Any]]:
        """Fetch video information from Bilibili.
        
        Args:
            bvid: Bilibili video ID (e.g., "BV1xx411c7mD")
            
        Returns:
            Video info dict containing title, cid, duration, etc.
            None if video not found or request failed.
        """
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.get(
                    self.VIDEO_INFO_API,
                    params={"bvid": bvid},
                    headers=self.headers
                )
                response.raise_for_status()
                
                data = response.json()
                if data.get("code") != 0:
                    return None
                
                video_data = data.get("data", {})
                return {
                    "bvid": video_data.get("bvid"),
                    "aid": video_data.get("aid"),
                    "cid": video_data.get("cid"),
                    "title": video_data.get("title"),
                    "duration": video_data.get("duration"),
                    "desc": video_data.get("desc"),
                    "owner": video_data.get("owner", {}).get("name"),
                }
            except (httpx.HTTPError, json.JSONDecodeError, KeyError):
                return None
    
    async def get_subtitle_url(self, bvid: str, cid: int) -> Optional[str]:
        """Get subtitle URL from Bilibili player API.
        
        Args:
            bvid: Bilibili video ID
            cid: Video cid (content ID)
            
        Returns:
            Subtitle JSON URL or None if not available
        """
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.get(
                    self.PLAYER_API,
                    params={"bvid": bvid, "cid": cid},
                    headers=self.headers
                )
                response.raise_for_status()
                
                data = response.json()
                if data.get("code") != 0:
                    return None
                
                # Extract subtitle info from player data
                subtitle_info = data.get("data", {}).get("subtitle", {})
                subtitles = subtitle_info.get("subtitles", [])
                
                # Prefer Chinese subtitles
                for sub in subtitles:
                    lang = sub.get("lan", "")
                    if "zh" in lang or "cn" in lang:
                        url = sub.get("subtitle_url", "")
                        if url.startswith("//"):
                            url = "https:" + url
                        return url
                
                # Fall back to first available subtitle
                if subtitles:
                    url = subtitles[0].get("subtitle_url", "")
                    if url.startswith("//"):
                        url = "https:" + url
                    return url
                
                return None
            except (httpx.HTTPError, json.JSONDecodeError, KeyError):
                return None

    async def fetch_subtitles(self, subtitle_url: str) -> List[BilibiliSubtitle]:
        """Fetch and parse subtitle JSON from URL.
        
        Args:
            subtitle_url: URL to subtitle JSON file
            
        Returns:
            List of BilibiliSubtitle objects
        """
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.get(
                    subtitle_url,
                    headers=self.headers
                )
                response.raise_for_status()
                
                data = response.json()
                body = data.get("body", [])
                
                subtitles = []
                for item in body:
                    subtitle = BilibiliSubtitle(
                        start=item.get("from", 0),
                        end=item.get("to", 0),
                        content=item.get("content", "")
                    )
                    subtitles.append(subtitle)
                
                return subtitles
            except (httpx.HTTPError, json.JSONDecodeError, KeyError):
                return []
    
    async def get_video_subtitles(self, bvid: str) -> Optional[Dict[str, Any]]:
        """Get complete video info with subtitles.
        
        This is the main method that combines video info and subtitle fetching.
        Uses a single HTTP client for all requests to ensure consistency.
        
        Args:
            bvid: Bilibili video ID
            
        Returns:
            Dict containing video info and parsed subtitles, or None on failure
        """
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            # Step 1: Get video info
            try:
                response = await client.get(
                    self.VIDEO_INFO_API,
                    params={"bvid": bvid},
                    headers=self.headers
                )
                response.raise_for_status()
                data = response.json()
                
                if data.get("code") != 0:
                    return None
                
                video_data = data.get("data", {})
                video_info = {
                    "bvid": video_data.get("bvid"),
                    "aid": video_data.get("aid"),
                    "cid": video_data.get("cid"),
                    "title": video_data.get("title"),
                    "duration": video_data.get("duration"),
                    "desc": video_data.get("desc"),
                    "owner": video_data.get("owner", {}).get("name"),
                }
            except (httpx.HTTPError, json.JSONDecodeError, KeyError):
                return None
            
            if not video_info.get("cid"):
                return None
            
            # Step 2: Get subtitle URL from player API
            subtitle_url = None
            try:
                response = await client.get(
                    self.PLAYER_API,
                    params={"bvid": bvid, "cid": video_info["cid"]},
                    headers=self.headers
                )
                response.raise_for_status()
                data = response.json()
                
                if data.get("code") == 0:
                    subtitle_info = data.get("data", {}).get("subtitle", {})
                    subtitles_list = subtitle_info.get("subtitles", [])
                    
                    # Prefer Chinese subtitles
                    for sub in subtitles_list:
                        lang = sub.get("lan", "")
                        if "zh" in lang or "cn" in lang:
                            url = sub.get("subtitle_url", "")
                            if url.startswith("//"):
                                url = "https:" + url
                            subtitle_url = url
                            break
                    
                    # Fall back to first available
                    if not subtitle_url and subtitles_list:
                        url = subtitles_list[0].get("subtitle_url", "")
                        if url.startswith("//"):
                            url = "https:" + url
                        subtitle_url = url
            except (httpx.HTTPError, json.JSONDecodeError, KeyError):
                pass
            
            # Step 3: Fetch and parse subtitles
            subtitles = []
            if subtitle_url:
                try:
                    response = await client.get(subtitle_url, headers=self.headers)
                    response.raise_for_status()
                    data = response.json()
                    body = data.get("body", [])
                    
                    for item in body:
                        subtitle = BilibiliSubtitle(
                            start=item.get("from", 0),
                            end=item.get("to", 0),
                            content=item.get("content", "")
                        )
                        subtitles.append(subtitle)
                except (httpx.HTTPError, json.JSONDecodeError, KeyError):
                    pass
            
            return {
                "video_info": video_info,
                "subtitles": [s.to_dict() for s in subtitles],
                "subtitle_text": self._combine_subtitle_text(subtitles)
            }
    
    def _combine_subtitle_text(self, subtitles: List[BilibiliSubtitle]) -> str:
        """Combine all subtitle content into a single text.
        
        Args:
            subtitles: List of subtitle objects
            
        Returns:
            Combined text from all subtitles
        """
        return " ".join(s.content for s in subtitles if s.content)
    
    @staticmethod
    def extract_bvid(url_or_bvid: str) -> Optional[str]:
        """Extract bvid from a Bilibili URL or return the bvid if already valid.
        
        Args:
            url_or_bvid: Either a Bilibili URL or a bvid string
            
        Returns:
            Extracted bvid or None if invalid
        """
        # If it's already a valid bvid format
        if re.match(r'^BV[a-zA-Z0-9]{10}$', url_or_bvid):
            return url_or_bvid
        
        # Try to extract from URL
        patterns = [
            r'bilibili\.com/video/(BV[a-zA-Z0-9]{10})',
            r'b23\.tv/(BV[a-zA-Z0-9]{10})',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, url_or_bvid)
            if match:
                return match.group(1)
        
        return None
