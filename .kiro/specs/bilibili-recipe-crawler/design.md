# Design Document: Bilibili Recipe Crawler

## Overview

本设计文档描述了一个自动化爬虫脚本，用于从哔哩哔哩网站搜索美食视频并自动填充 recipes 数据库表。脚本利用现有的 BilibiliService 获取视频信息和字幕，使用 LLMService 生成吸引人的标题和智能标签，通过 OSSService 存储封面图片。

### 核心功能
1. 多关键词搜索哔哩哔哩美食视频
2. 使用 LLM 生成简洁吸引人的标题
3. 下载视频封面并上传到 OSS
4. 使用 LLM 生成多维度智能标签
5. 自动写入 recipes 数据库表

## Architecture

```mermaid
graph TB
    subgraph "Crawler Script"
        CLI[CLI Interface]
        Config[Configuration]
        Crawler[CrawlerService]
        Progress[ProgressTracker]
    end
    
    subgraph "Existing Services"
        Bilibili[BilibiliService]
        LLM[LLMService]
        OSS[OSSService]
    end
    
    subgraph "External APIs"
        BilibiliAPI[Bilibili Search API]
        BilibiliVideo[Bilibili Video API]
        QwenAPI[Qwen LLM API]
        AliOSS[Aliyun OSS]
    end
    
    subgraph "Database"
        DB[(MySQL/SQLite)]
    end
    
    CLI --> Config
    CLI --> Crawler
    Crawler --> Progress
    Crawler --> Bilibili
    Crawler --> LLM
    Crawler --> OSS
    Crawler --> DB
    
    Bilibili --> BilibiliAPI
    Bilibili --> BilibiliVideo
    LLM --> QwenAPI
    OSS --> AliOSS
```

### 数据流

```mermaid
sequenceDiagram
    participant CLI
    participant Crawler
    participant Bilibili
    participant LLM
    participant OSS
    participant DB
    
    CLI->>Crawler: 启动爬虫(keywords, config)
    loop 每个关键词
        Crawler->>Bilibili: 搜索视频(keyword, page)
        Bilibili-->>Crawler: 视频列表
        loop 每个视频
            Crawler->>DB: 检查是否存在(bvid)
            alt 已存在
                Crawler->>Crawler: 跳过
            else 不存在
                Crawler->>Bilibili: 获取视频详情+字幕
                Bilibili-->>Crawler: 视频信息
                Crawler->>LLM: 生成标题和标签
                LLM-->>Crawler: 标题, 标签
                Crawler->>OSS: 上传封面图片
                OSS-->>Crawler: OSS URL
                Crawler->>DB: 插入记录
            end
        end
    end
    Crawler->>CLI: 输出报告
```

## Components and Interfaces

### 1. CrawlerService (新建)

主爬虫服务，协调各组件完成数据采集。

```python
class CrawlerService:
    """Main crawler service for fetching and processing Bilibili recipes."""
    
    def __init__(
        self,
        bilibili_service: BilibiliService,
        llm_service: LLMService,
        oss_service: OSSService,
        db_pool: aiomysql.Pool,
        config: CrawlerConfig
    ):
        pass
    
    async def run(self, keywords: List[str]) -> CrawlerReport:
        """Run the crawler with given keywords."""
        pass
    
    async def search_videos(self, keyword: str, page: int = 1) -> List[VideoSearchResult]:
        """Search Bilibili for videos matching keyword."""
        pass
    
    async def process_video(self, video: VideoSearchResult) -> Optional[ProcessedRecipe]:
        """Process a single video: generate title, tags, upload cover."""
        pass
    
    async def save_recipe(self, recipe: ProcessedRecipe) -> bool:
        """Save processed recipe to database."""
        pass
```

### 2. BilibiliSearchService (新建)

扩展现有 BilibiliService，添加搜索功能。

```python
class BilibiliSearchService(BilibiliService):
    """Extended Bilibili service with search capability."""
    
    SEARCH_API = "https://api.bilibili.com/x/web-interface/search/type"
    
    async def search_videos(
        self,
        keyword: str,
        page: int = 1,
        page_size: int = 20,
        search_type: str = "video"
    ) -> List[VideoSearchResult]:
        """Search Bilibili for videos."""
        pass
```

### 3. TagGeneratorService (新建)

专门用于生成智能标签的服务。

```python
class TagGeneratorService:
    """Service for generating recipe tags using LLM."""
    
    def __init__(self, llm_service: LLMService):
        self.llm_service = llm_service
        self.tag_taxonomy = TAG_TAXONOMY  # 预定义标签库
    
    async def generate_tags(
        self,
        title: str,
        description: str,
        subtitle_text: str,
        duration: int
    ) -> List[str]:
        """Generate tags for a recipe video."""
        pass
    
    def get_duration_tag(self, duration: int) -> str:
        """Convert duration (seconds) to time tag."""
        pass
    
    def validate_tags(self, tags: List[str]) -> List[str]:
        """Validate and filter tags against taxonomy."""
        pass
```

### 4. TitleGeneratorService (新建)

专门用于生成吸引人标题的服务。

```python
class TitleGeneratorService:
    """Service for generating catchy recipe titles using LLM."""
    
    MAX_TITLE_LENGTH = 30
    
    def __init__(self, llm_service: LLMService):
        self.llm_service = llm_service
    
    async def generate_title(
        self,
        original_title: str,
        description: str,
        subtitle_text: str
    ) -> str:
        """Generate a catchy title for a recipe video."""
        pass
    
    def truncate_title(self, title: str) -> str:
        """Truncate title to max length."""
        pass
```

### 5. ProgressTracker (新建)

进度跟踪和断点续传支持。

```python
class ProgressTracker:
    """Track crawler progress and support resumption."""
    
    def __init__(self, checkpoint_file: str):
        self.checkpoint_file = checkpoint_file
    
    def save_checkpoint(self, state: CrawlerState) -> None:
        """Save current progress to checkpoint file."""
        pass
    
    def load_checkpoint(self) -> Optional[CrawlerState]:
        """Load progress from checkpoint file."""
        pass
    
    def clear_checkpoint(self) -> None:
        """Clear checkpoint file after successful completion."""
        pass
```

## Data Models

### VideoSearchResult

```python
@dataclass
class VideoSearchResult:
    """Video information from Bilibili search."""
    bvid: str
    title: str
    description: str
    cover_url: str
    duration: int  # seconds
    view_count: int
    like_count: int
    uploader_name: str
    uploader_mid: int
```

### ProcessedRecipe

```python
@dataclass
class ProcessedRecipe:
    """Processed recipe ready for database insertion."""
    bvid: str
    title: str  # LLM generated
    cover_url: str  # OSS URL
    duration: int
    preview_tags: List[str]  # LLM generated
```

### CrawlerConfig

```python
@dataclass
class CrawlerConfig:
    """Crawler configuration."""
    batch_size: int = 20  # videos per keyword
    pages_per_keyword: int = 3  # pages to crawl per keyword
    request_delay: float = 1.0  # seconds between requests
    dry_run: bool = False  # preview mode
    checkpoint_file: str = "crawler_checkpoint.json"
```

### CrawlerReport

```python
@dataclass
class CrawlerReport:
    """Crawler execution report."""
    total_processed: int
    successful: int
    failed: int
    skipped_duplicates: int
    keywords_processed: List[str]
    duration_seconds: float
    errors: List[str]
```

### CrawlerState

```python
@dataclass
class CrawlerState:
    """Crawler state for checkpoint/resume."""
    current_keyword_index: int
    current_page: int
    processed_bvids: Set[str]
    report: CrawlerReport
```

## Tag Taxonomy

### 预定义标签常量

```python
TAG_TAXONOMY = {
    "cuisine": [
        # 中国菜系
        "川菜", "粤菜", "苏菜", "鲁菜", "湘菜", "闽菜", "浙菜", "徽菜",
        "东北菜", "西北菜", "云南菜", "贵州菜", "新疆菜", "台湾菜", "港式", "客家菜",
        # 国际料理
        "日料", "韩餐", "西餐", "泰餐", "越南菜", "印度菜", "法餐", "意餐", "美式",
        # 甜点饮品
        "甜点", "烘焙", "饮品"
    ],
    "occasion": [
        "快手菜", "家常菜", "下饭菜", "下酒菜", "宴客菜", "便当",
        "早餐", "午餐", "晚餐", "夜宵", "一人食", "聚会"
    ],
    "duration": [
        "15分钟内", "30分钟内", "1小时内", "1小时以上"
    ],
    "difficulty": [
        "简单", "中等", "进阶"
    ],
    "ingredient": [
        # 肉类
        "猪肉", "牛肉", "羊肉", "鸡肉", "鸭肉", "排骨", "五花肉",
        # 海鲜
        "鱼", "虾", "蟹", "贝类", "海鲜",
        # 蛋奶
        "鸡蛋", "豆腐", "奶制品",
        # 蔬菜
        "青菜", "根茎类", "菌菇", "豆类",
        # 主食
        "米饭", "面条", "饺子", "包子", "馒头", "饼"
    ],
    "flavor": [
        "麻辣", "香辣", "酸辣", "酸甜", "咸鲜", "清淡", "浓郁", "鲜香", "香脆", "软糯"
    ],
    "dietary": [
        "素食", "纯素", "低脂", "低卡", "高蛋白", "减脂餐", "健身餐", "儿童餐", "老人餐"
    ],
    "cooking_method": [
        "炒", "炸", "蒸", "煮", "烤", "焖", "炖", "煎", "拌", "卤", "烧", "涮"
    ],
    "restriction_friendly": [
        "无辣", "无海鲜", "无花生", "无乳糖", "无麸质", "无葱蒜", "无香菜", "清真友好"
    ]
}

# 所有有效标签的扁平列表
ALL_VALID_TAGS = set()
for category_tags in TAG_TAXONOMY.values():
    ALL_VALID_TAGS.update(category_tags)
```

### 默认搜索关键词

```python
DEFAULT_KEYWORDS = [
    # 菜系
    "川菜做法", "粤菜教程", "湘菜家常", "日料制作", "韩餐做法", "西餐教程",
    # 热门菜名
    "红烧肉", "糖醋排骨", "宫保鸡丁", "番茄炒蛋", "麻婆豆腐", "清蒸鱼",
    "蒜蓉西兰花", "可乐鸡翅", "酸菜鱼", "水煮肉片", "回锅肉", "鱼香肉丝",
    # 烹饪风格
    "家常菜做法", "快手菜", "减脂餐", "早餐食谱", "夜宵推荐", "一人食",
    "懒人菜谱", "新手做菜", "10分钟快手菜",
    # 食材
    "鸡肉做法", "牛肉做法", "猪肉做法", "豆腐做法", "鸡蛋做法", "海鲜做法",
    # 甜点
    "蛋糕做法", "甜点教程", "烘焙入门"
]
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, the following correctness properties have been identified:

### Property 1: Search Result Extraction Completeness
*For any* valid Bilibili search API response, the crawler SHALL extract all required fields (bvid, title, cover_url, duration, description, view_count, like_count, uploader_name) for each video in the response.
**Validates: Requirements 1.2**

### Property 2: Duplicate Detection
*For any* video list containing videos that already exist in the database, the crawler SHALL skip those videos and only process new ones.
**Validates: Requirements 1.4**

### Property 3: Batch Size Limiting
*For any* batch size parameter N, the crawler SHALL process at most N videos per keyword.
**Validates: Requirements 1.5**

### Property 4: Retry Behavior on Error
*For any* API error, the crawler SHALL retry up to 3 times with exponential backoff before failing.
**Validates: Requirements 1.8**

### Property 5: Title Length Constraint
*For any* generated title, the length SHALL be at most 30 characters.
**Validates: Requirements 2.2**

### Property 6: Title Fallback on LLM Failure
*For any* LLM failure during title generation, the crawler SHALL use the original video title (truncated if needed).
**Validates: Requirements 2.5**

### Property 7: Cover Upload Round Trip
*For any* valid cover image URL, downloading and uploading to OSS SHALL produce a valid OSS URL that can be accessed.
**Validates: Requirements 3.1, 3.2**

### Property 8: Tag Taxonomy Validity
*For any* generated tag list, all tags SHALL be members of the predefined tag taxonomy.
**Validates: Requirements 4.6**

### Property 9: Tag Count Constraint
*For any* generated tag list, the count SHALL be between 4 and 8 (inclusive).
**Validates: Requirements 4.7**

### Property 10: Duration to Time Tag Mapping
*For any* video duration in seconds, the crawler SHALL generate the correct time tag:
- duration <= 900 (15min) → "15分钟内"
- 900 < duration <= 1800 (30min) → "30分钟内"
- 1800 < duration <= 3600 (1hr) → "1小时内"
- duration > 3600 → "1小时以上"
**Validates: Requirements 4.3**

### Property 11: Database Record Completeness
*For any* successfully processed video, the inserted database record SHALL contain all required fields: bvid, title, cover_url, duration, preview_tags, added_at.
**Validates: Requirements 5.2**

### Property 12: BVID Uniqueness
*For any* attempt to insert a record with a duplicate bvid, the database SHALL reject the insertion.
**Validates: Requirements 5.3**

### Property 13: Summary Report Accuracy
*For any* crawler execution, the summary report counts (total_processed, successful, failed, skipped_duplicates) SHALL sum correctly: total_processed = successful + failed + skipped_duplicates.
**Validates: Requirements 6.3**

### Property 14: Dry Run No Side Effects
*For any* crawler execution in dry-run mode, no database records SHALL be created or modified.
**Validates: Requirements 6.5**

### Property 15: Rate Limiting
*For any* two consecutive API requests, the time interval SHALL be at least the configured delay.
**Validates: Requirements 6.4**

## Error Handling

### API Errors

| Error Type | Handling Strategy |
|------------|-------------------|
| Bilibili API 429 (Rate Limited) | Exponential backoff, max 3 retries |
| Bilibili API 404 (Video Not Found) | Skip video, log warning |
| Bilibili API Timeout | Retry with increased timeout |
| LLM API Error | Fall back to original title/basic tags |
| OSS Upload Error | Skip recipe, log error |
| Database Error | Log error, continue processing |

### Error Logging

```python
import logging

logger = logging.getLogger("bilibili_crawler")

# Log levels:
# - INFO: Progress updates, successful operations
# - WARNING: Skipped videos, fallback behaviors
# - ERROR: Failed operations that don't stop execution
# - CRITICAL: Fatal errors that stop execution
```

## Testing Strategy

### Unit Testing

使用 pytest 进行单元测试：

1. **TagGeneratorService Tests**
   - Test duration to time tag mapping
   - Test tag validation against taxonomy
   - Test tag count constraints

2. **TitleGeneratorService Tests**
   - Test title truncation
   - Test fallback behavior

3. **ProgressTracker Tests**
   - Test checkpoint save/load round trip
   - Test checkpoint clearing

### Property-Based Testing

使用 **Hypothesis** 库进行属性测试：

```python
from hypothesis import given, strategies as st
```

每个属性测试配置运行至少 100 次迭代。

**Property Test Requirements:**
- 每个正确性属性必须有对应的属性测试
- 测试必须使用 `# **Feature: bilibili-recipe-crawler, Property N: property_text**` 格式注释
- 测试必须从预定义标签库生成测试数据

### Test File Structure

```
backend/
├── tests/
│   ├── test_crawler/
│   │   ├── __init__.py
│   │   ├── test_tag_generator.py      # Unit + Property tests
│   │   ├── test_title_generator.py    # Unit + Property tests
│   │   ├── test_crawler_service.py    # Integration tests
│   │   └── test_progress_tracker.py   # Unit tests
```

## CLI Interface

```bash
# 基本用法
python -m scripts.crawl_bilibili_recipes

# 自定义关键词
python -m scripts.crawl_bilibili_recipes --keywords "红烧肉" "糖醋排骨"

# 配置参数
python -m scripts.crawl_bilibili_recipes \
    --batch-size 50 \
    --pages 5 \
    --delay 2.0

# Dry-run 模式
python -m scripts.crawl_bilibili_recipes --dry-run

# 从断点恢复
python -m scripts.crawl_bilibili_recipes --resume
```

### CLI Arguments

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `--keywords` | List[str] | DEFAULT_KEYWORDS | 搜索关键词列表 |
| `--batch-size` | int | 20 | 每个关键词处理的视频数 |
| `--pages` | int | 3 | 每个关键词爬取的页数 |
| `--delay` | float | 1.0 | 请求间隔（秒） |
| `--dry-run` | flag | False | 预览模式，不写入数据库 |
| `--resume` | flag | False | 从断点恢复 |
| `--checkpoint` | str | crawler_checkpoint.json | 断点文件路径 |

