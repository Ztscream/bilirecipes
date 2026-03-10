# Design Document: B站视频解析功能

## Overview

本功能在首页 Hero 区域的搜索旁边添加"视频解析"按钮，用户点击后弹出模态框，可粘贴B站视频链接。系统将调用现有的 BilibiliService 获取视频字幕，通过 LLMService 生成结构化食谱，并在模态框中展示结果。

该功能复用现有后端服务，主要工作集中在：
1. 前端新增视频解析按钮和模态框组件
2. 后端新增独立的视频解析 API 端点
3. 前端 API 服务层新增调用方法

## Architecture

```mermaid
flowchart TB
    subgraph Frontend
        HeroSection[HeroSection.tsx]
        VideoParserButton[VideoParserButton]
        VideoParserModal[VideoParserModal]
        ApiService[api.ts]
    end
    
    subgraph Backend
        Router[/recipes/parse API]
        BilibiliService[BilibiliService]
        LLMService[LLMService]
    end
    
    HeroSection --> VideoParserButton
    VideoParserButton -->|click| VideoParserModal
    VideoParserModal -->|submit| ApiService
    ApiService -->|POST /recipes/parse| Router
    Router --> BilibiliService
    BilibiliService -->|subtitles| LLMService
    LLMService -->|Recipe_Result| Router
    Router -->|JSON response| ApiService
    ApiService -->|result| VideoParserModal
```

## Components and Interfaces

### Frontend Components

#### 1. VideoParserButton
位于 HeroSection 中搜索区域旁边的按钮组件。

```typescript
interface VideoParserButtonProps {
    onClick: () => void;
}
```

样式要求：
- 使用 `bg-gradient-warm` 渐变背景
- 圆角 `rounded-2xl` (1.5rem)
- 包含视频播放图标
- hover 时显示 `glow-primary` 发光效果

#### 2. VideoParserModal
视频解析模态框组件，包含输入、加载、结果、错误四种状态。

```typescript
interface VideoParserModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type ModalState = 'input' | 'loading' | 'success' | 'error';

interface ModalInternalState {
    state: ModalState;
    url: string;
    result: GeneratedRecipe | null;
    error: string | null;
}
```

### Backend API

#### POST /recipes/parse

新增独立端点，不依赖已存在的 recipe_id。

Request:
```json
{
    "url": "https://www.bilibili.com/video/BV1xx411c7mD"
}
```

Response (Success):
```json
{
    "code": 0,
    "data": {
        "video_title": "红烧肉的做法",
        "steps": [
            {"step_number": 1, "time_range": "0-5分钟", "description": "..."}
        ],
        "ingredients": [
            {"name": "五花肉", "amount": "500g"}
        ],
        "nutrition": {"热量": "约450千卡", ...},
        "tips": ["小贴士1", ...]
    }
}
```

Response (Error):
```json
{
    "code": 1,
    "error": {
        "code": "INVALID_URL",
        "message": "无效的视频链接格式"
    }
}
```

## Data Models

### ParseVideoRequest (Backend Schema)
```python
class ParseVideoRequest(BaseModel):
    url: str = Field(..., description="B站视频链接或BVID")
```

### ParseVideoResponse (Backend Schema)
```python
class ParseVideoResponse(BaseModel):
    video_title: str
    steps: List[RecipeStep]
    ingredients: List[Ingredient]
    nutrition: Optional[Dict[str, str]] = None
    tips: Optional[List[str]] = None
```

### Frontend Types
```typescript
interface ParseVideoRequest {
    url: string;
}

interface ParseVideoResult {
    video_title: string;
    steps: RecipeStep[];
    ingredients: Ingredient[];
    nutrition?: Record<string, string>;
    tips?: string[];
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, the following properties must be validated:

### Property 1: Valid BVID extraction
*For any* valid Bilibili URL (bilibili.com/video/BVxxxxxxxxxx or b23.tv/BVxxxxxxxxxx) or standalone BVID string, the extraction function SHALL return the correct 12-character BVID starting with "BV".
**Validates: Requirements 1.2**

### Property 2: Invalid URL rejection
*For any* string that does not match valid Bilibili URL patterns or BVID format, the validation function SHALL return false and the system SHALL not initiate parsing.
**Validates: Requirements 1.3**

### Property 3: Loading state prevents duplicate submissions
*For any* modal state where parsing is in progress (state === 'loading'), the submit button SHALL be disabled and additional submissions SHALL be blocked.
**Validates: Requirements 2.2**

### Property 4: Result display completeness
*For any* valid ParseVideoResult, the rendered modal SHALL display the video_title, all items in ingredients array, and all items in steps array.
**Validates: Requirements 3.1**

### Property 5: Click-outside behavior respects loading state
*For any* click event outside the modal, IF the modal state is 'loading' THEN the modal SHALL remain open, ELSE the modal SHALL close.
**Validates: Requirements 4.4**

### Property 6: Error response structure consistency
*For any* error condition in the backend, the response SHALL contain an error object with both 'code' (string) and 'message' (string) fields.
**Validates: Requirements 5.4**

### Property 7: Recipe result serialization round-trip
*For any* valid ParseVideoResponse object, serializing to JSON and deserializing back SHALL produce an equivalent object.
**Validates: Requirements 5.5, 5.6**

## Error Handling

### Frontend Error States
| Error Code | User Message | Action |
|------------|--------------|--------|
| INVALID_URL | 请输入有效的B站视频链接 | 显示输入框错误提示 |
| VIDEO_NOT_FOUND | 无法获取视频信息，请检查链接 | 显示错误状态，提供重试 |
| NO_SUBTITLES | 该视频暂无字幕，已使用标题生成 | 显示警告但继续展示结果 |
| LLM_ERROR | 生成失败，请稍后重试 | 显示错误状态，提供重试 |
| NETWORK_ERROR | 网络连接失败，请检查网络 | 显示错误状态，提供重试 |

### Backend Error Codes
```python
class ParseErrorCode(str, Enum):
    INVALID_URL = "INVALID_URL"
    VIDEO_NOT_FOUND = "VIDEO_NOT_FOUND"
    SUBTITLE_FETCH_FAILED = "SUBTITLE_FETCH_FAILED"
    LLM_GENERATION_FAILED = "LLM_GENERATION_FAILED"
    INTERNAL_ERROR = "INTERNAL_ERROR"
```

## Testing Strategy

### Unit Testing
- BVID extraction function with various URL formats
- Modal state transitions
- Error message mapping

### Property-Based Testing
使用 fast-check (前端) 和 hypothesis (后端) 进行属性测试。

**Frontend (fast-check):**
- Property 1: Generate random valid URLs/BVIDs, verify extraction
- Property 2: Generate random invalid strings, verify rejection
- Property 3: Test submit button disabled state during loading
- Property 4: Generate random ParseVideoResult, verify all fields rendered
- Property 5: Test click-outside with different modal states

**Backend (hypothesis):**
- Property 6: Generate various error conditions, verify response structure
- Property 7: Generate random ParseVideoResponse, verify JSON round-trip

**Test Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with property reference: `**Feature: bilibili-video-analyzer, Property {N}: {description}**`
