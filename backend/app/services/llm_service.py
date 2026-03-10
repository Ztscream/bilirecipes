"""LLM proxy service for recipe generation.

This service handles communication with the Qwen API to generate
personalized recipe steps based on video subtitles and user preferences.
"""

import json
from typing import Optional, List, Dict, Any
import httpx

from app.core.config import get_settings
from app.schemas.recipe import RecipeStep


class LLMService:
    """Service for interacting with LLM API to generate recipe steps."""
    
    # Default timeout for LLM requests (30 seconds as per design doc)
    DEFAULT_TIMEOUT = 30.0
    
    # Maximum retries for LLM requests
    MAX_RETRIES = 2
    RETRY_DELAY = 5.0
    
    def __init__(self):
        """Initialize the LLM service with settings."""
        self.settings = get_settings()
        self.api_url = self.settings.LLM_API_URL
        self.api_key = self.settings.LLM_API_KEY
        self.model = self.settings.LLM_MODEL
    
    def _build_system_prompt(self) -> str:
        """Build the system prompt for recipe generation."""
        return """你是一位专业的美食烹饪助手。你的任务是根据视频字幕内容，生成清晰、详细的食谱步骤。

要求：
1. 提取所有食材及其用量，生成食材清单
2. 将烹饪过程分解为清晰的步骤
3. 每个步骤包含时间范围估计
4. 步骤描述要简洁明了，易于理解
5. 考虑用户的口味偏好和忌口限制
6. 估算营养信息（使用中文标签）
7. 可以添加实用的烹饪小贴士

输出格式要求（JSON）：
{
    "ingredients": [
        {"name": "食材名称", "amount": "用量"},
        {"name": "鸡胸肉", "amount": "300g"},
        {"name": "生姜", "amount": "3片"}
    ],
    "steps": [
        {"step_number": 1, "time_range": "0-5分钟", "description": "步骤描述"},
        ...
    ],
    "nutrition": {
        "热量": "约350千卡",
        "蛋白质": "约25g",
        "碳水化合物": "约15g",
        "脂肪": "约12g"
    },
    "tips": ["小贴士1", "小贴士2", ...]
}

注意：
- ingredients 必须包含所有需要的食材和调味料
- nutrition 的键必须使用中文（热量、蛋白质、碳水化合物、脂肪等）
- time_range 使用中文格式如 "0-5分钟"
- 如果无法从字幕中提取具体信息，请根据菜名合理推测"""

    def _build_user_prompt(
        self,
        subtitle_text: str,
        video_title: str,
        taste_style: List[str],
        restrictions: List[str]
    ) -> str:
        """Build the user prompt with video content and preferences.
        
        Args:
            subtitle_text: Combined subtitle text from video
            video_title: Title of the recipe video
            taste_style: User's taste preferences
            restrictions: User's dietary restrictions
            
        Returns:
            Formatted user prompt string
        """
        preferences_text = ""
        if taste_style:
            preferences_text += f"\n用户口味偏好：{', '.join(taste_style)}"
        if restrictions:
            preferences_text += f"\n用户忌口限制：{', '.join(restrictions)}"
        
        return f"""请根据以下视频内容生成食谱步骤：

视频标题：{video_title}
{preferences_text}

视频字幕内容：
{subtitle_text}

请生成详细的烹饪步骤，并以JSON格式返回。"""

    async def generate_recipe_steps(
        self,
        subtitle_text: str,
        video_title: str,
        taste_style: Optional[List[str]] = None,
        restrictions: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        """Generate recipe steps using LLM.
        
        Args:
            subtitle_text: Combined subtitle text from video
            video_title: Title of the recipe video
            taste_style: User's taste preferences
            restrictions: User's dietary restrictions
            
        Returns:
            Dict containing steps, nutrition, and tips
            
        Raises:
            LLMServiceError: If LLM request fails after retries
        """
        taste_style = taste_style or []
        restrictions = restrictions or []
        
        messages = [
            {"role": "system", "content": self._build_system_prompt()},
            {"role": "user", "content": self._build_user_prompt(
                subtitle_text, video_title, taste_style, restrictions
            )}
        ]
        
        last_error = None
        for attempt in range(self.MAX_RETRIES + 1):
            try:
                result = await self._call_llm_api(messages)
                return self._parse_llm_response(result)
            except LLMServiceError as e:
                last_error = e
                if attempt < self.MAX_RETRIES:
                    import asyncio
                    await asyncio.sleep(self.RETRY_DELAY)
        
        raise last_error or LLMServiceError("LLM request failed after retries")

    async def _call_llm_api(self, messages: List[Dict[str, str]]) -> str:
        """Make HTTP request to LLM API.
        
        Args:
            messages: List of message dicts with role and content
            
        Returns:
            LLM response content string
            
        Raises:
            LLMServiceError: If request fails
        """
        headers = {
            "Content-Type": "application/json",
        }
        
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        
        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.7,
            "max_tokens": 4000,
        }
        
        async with httpx.AsyncClient(timeout=self.DEFAULT_TIMEOUT) as client:
            try:
                response = await client.post(
                    self.api_url,
                    headers=headers,
                    json=payload
                )
                response.raise_for_status()
                
                data = response.json()
                
                # Extract content from OpenAI-compatible response format
                choices = data.get("choices", [])
                if not choices:
                    raise LLMServiceError("No response choices from LLM")
                
                content = choices[0].get("message", {}).get("content", "")
                if not content:
                    raise LLMServiceError("Empty response from LLM")
                
                return content
                
            except httpx.TimeoutException:
                raise LLMServiceError("LLM request timed out")
            except httpx.HTTPStatusError as e:
                raise LLMServiceError(f"LLM API error: {e.response.status_code}")
            except httpx.HTTPError as e:
                raise LLMServiceError(f"HTTP error: {str(e)}")
            except json.JSONDecodeError:
                raise LLMServiceError("Invalid JSON response from LLM")
    
    def _parse_llm_response(self, content: str) -> Dict[str, Any]:
        """Parse LLM response content into structured data.
        
        Args:
            content: Raw LLM response content
            
        Returns:
            Parsed dict with steps, nutrition, and tips
            
        Raises:
            LLMServiceError: If parsing fails
        """
        try:
            # Try to extract JSON from the response
            # LLM might wrap JSON in markdown code blocks
            json_content = content
            
            # Remove markdown code blocks if present
            if "```json" in content:
                start = content.find("```json") + 7
                end = content.find("```", start)
                json_content = content[start:end].strip()
            elif "```" in content:
                start = content.find("```") + 3
                end = content.find("```", start)
                json_content = content[start:end].strip()
            
            data = json.loads(json_content)
            
            # Validate and normalize the response
            steps = []
            for step_data in data.get("steps", []):
                step = RecipeStep(
                    step_number=step_data.get("step_number", 0),
                    time_range=step_data.get("time_range", ""),
                    description=step_data.get("description", "")
                )
                steps.append(step.model_dump())
            
            # Parse ingredients
            ingredients = []
            for ing_data in data.get("ingredients", []):
                ingredients.append({
                    "name": ing_data.get("name", ""),
                    "amount": ing_data.get("amount", "适量")
                })
            
            return {
                "steps": steps,
                "ingredients": ingredients,
                "nutrition": data.get("nutrition"),
                "tips": data.get("tips", [])
            }
            
        except (json.JSONDecodeError, KeyError, TypeError) as e:
            raise LLMServiceError(f"Failed to parse LLM response: {str(e)}")


class LLMServiceError(Exception):
    """Exception raised for LLM service errors."""
    pass
