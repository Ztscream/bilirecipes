"""Recipe generation service combining Bilibili subtitles and LLM.

This service orchestrates the recipe generation process by:
1. Fetching video subtitles from Bilibili
2. Generating personalized recipe steps using LLM
3. Handling errors and retries
"""

from typing import Optional, Dict, Any, List

from app.services.bilibili_service import BilibiliService
from app.services.llm_service import LLMService, LLMServiceError


# Keywords that indicate cooking-related content
COOKING_KEYWORDS = [
    # Cooking actions
    "切", "炒", "煮", "烤", "蒸", "炸", "煎", "焖", "炖", "拌", "腌", "烫", "焯",
    # Ingredients
    "食材", "配料", "调味", "盐", "糖", "酱油", "醋", "油", "葱", "姜", "蒜",
    "鸡蛋", "肉", "鱼", "虾", "蔬菜", "面粉", "淀粉", "料酒", "生抽", "老抽",
    # Cooking tools
    "锅", "碗", "盘", "刀", "砧板", "烤箱", "微波炉", "电饭煲",
    # Time/temperature
    "分钟", "小时", "度", "火候", "大火", "小火", "中火",
    # Food types
    "菜", "汤", "饭", "面", "粥", "饮品", "甜点", "奶茶", "果茶",
]

# Minimum number of cooking keywords required to consider subtitle as valid
MIN_COOKING_KEYWORDS = 3


def is_cooking_related(text: str) -> bool:
    """Check if the text content is related to cooking.
    
    Args:
        text: The subtitle text to check
        
    Returns:
        True if the text appears to be cooking-related
    """
    if not text:
        return False
    
    keyword_count = sum(1 for kw in COOKING_KEYWORDS if kw in text)
    return keyword_count >= MIN_COOKING_KEYWORDS


class RecipeGenerationError(Exception):
    """Exception raised for recipe generation errors."""
    
    def __init__(self, message: str, error_code: str = "GENERATION_FAILED"):
        self.message = message
        self.error_code = error_code
        super().__init__(self.message)


class RecipeGenerationService:
    """Service for generating personalized recipe steps."""
    
    def __init__(self):
        """Initialize the recipe generation service."""
        self.bilibili_service = BilibiliService()
        self.llm_service = LLMService()
    
    async def generate_recipe(
        self,
        bvid: str,
        taste_style: Optional[List[str]] = None,
        restrictions: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        """Generate personalized recipe steps for a Bilibili video.
        
        This method:
        1. Fetches video info and subtitles from Bilibili
        2. Sends subtitle content to LLM with user preferences
        3. Returns structured recipe steps
        
        Args:
            bvid: Bilibili video ID
            taste_style: User's taste preferences
            restrictions: User's dietary restrictions
            
        Returns:
            Dict containing steps, nutrition, and tips
            
        Raises:
            RecipeGenerationError: If generation fails
        """
        taste_style = taste_style or []
        restrictions = restrictions or []

        # Step 1: Fetch video info and subtitles
        try:
            video_data = await self.bilibili_service.get_video_subtitles(bvid)
        except Exception as e:
            raise RecipeGenerationError(
                f"获取视频信息失败: {str(e)}",
                error_code="VIDEO_FETCH_FAILED"
            )
        
        if not video_data:
            raise RecipeGenerationError(
                "无法获取视频信息，请检查视频ID是否正确",
                error_code="VIDEO_NOT_FOUND"
            )
        
        video_info = video_data.get("video_info", {})
        subtitle_text = video_data.get("subtitle_text", "")
        
        # If no subtitles available, use video title and description
        if not subtitle_text:
            subtitle_text = f"视频标题: {video_info.get('title', '')}\n视频描述: {video_info.get('desc', '')}"
        
        video_title = video_info.get("title", "未知食谱")
        
        # Step 2: Generate recipe steps using LLM
        try:
            result = await self.llm_service.generate_recipe_steps(
                subtitle_text=subtitle_text,
                video_title=video_title,
                taste_style=taste_style,
                restrictions=restrictions,
            )
            return result
        except LLMServiceError as e:
            raise RecipeGenerationError(
                f"生成食谱步骤失败: {str(e)}",
                error_code="LLM_GENERATION_FAILED"
            )
        except Exception as e:
            raise RecipeGenerationError(
                f"生成过程发生错误: {str(e)}",
                error_code="GENERATION_ERROR"
            )
    
    async def generate_recipe_with_fallback(
        self,
        bvid: str,
        video_title: str,
        taste_style: Optional[List[str]] = None,
        restrictions: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        """Generate recipe with fallback for videos without subtitles.
        
        This method provides a fallback mechanism when subtitles are not
        available or not cooking-related by using the video title to 
        generate basic steps.
        
        Args:
            bvid: Bilibili video ID
            video_title: Recipe video title (used as fallback)
            taste_style: User's taste preferences
            restrictions: User's dietary restrictions
            
        Returns:
            Dict containing steps, nutrition, and tips
            
        Raises:
            RecipeGenerationError: If generation fails
        """
        taste_style = taste_style or []
        restrictions = restrictions or []
        
        # Try to get subtitles first
        video_data = await self.bilibili_service.get_video_subtitles(bvid)
        
        subtitle_text = ""
        use_fallback = True
        
        if video_data:
            raw_subtitle = video_data.get("subtitle_text", "")
            video_info = video_data.get("video_info", {})
            video_title = video_info.get("title", video_title)
            
            # Check if subtitle content is actually cooking-related
            if raw_subtitle and is_cooking_related(raw_subtitle):
                subtitle_text = raw_subtitle
                use_fallback = False
        
        # Use title-based generation if no valid cooking subtitles
        if use_fallback:
            subtitle_text = f"请根据食谱名称 '{video_title}' 生成详细的烹饪步骤。这是一个美食制作视频，请根据菜名推测合理的食材和做法。"
        
        try:
            result = await self.llm_service.generate_recipe_steps(
                subtitle_text=subtitle_text,
                video_title=video_title,
                taste_style=taste_style,
                restrictions=restrictions,
            )
            return result
        except LLMServiceError as e:
            raise RecipeGenerationError(
                f"生成食谱步骤失败: {str(e)}",
                error_code="LLM_GENERATION_FAILED"
            )
