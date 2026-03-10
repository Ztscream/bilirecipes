# Requirements Document

## Introduction

本功能是一个自动化脚本，用于从哔哩哔哩网站搜索美食视频，并自动填充 recipes 数据库表的所有字段。脚本将利用大模型（LLM）生成吸引人的标题和智能标签，使用视频封面或 AI 生成的图片作为食谱封面，实现数据的自动化采集和处理。

## Glossary

- **Crawler**: 自动化爬虫脚本，用于从哔哩哔哩搜索和获取视频信息
- **LLM**: 大语言模型，用于生成标题和标签
- **Recipe**: 食谱记录，存储在 recipes 数据库表中
- **Preview_Tags**: 预览标签列表，用于食谱分类和筛选
- **BVID**: 哔哩哔哩视频的唯一标识符
- **OSS**: 阿里云对象存储服务，用于存储封面图片

### 标签分类体系

标签系统采用多维度分类，覆盖用户注册时的偏好选项，同时扩展更多实用标签。标签有两种使用场景：

#### 使用场景1: 搜索结果筛选（Search Filter）

搜索结果页面提供3个圆角胶囊按钮式的筛选下拉框（与现有 FilterBar 组件风格一致）：

| 筛选分类 | 可选值 | 说明 |
|---------|-------|------|
| **场景** | 快手菜、家常菜、下饭菜、宴客菜、便当、早餐、夜宵、一人食 | 用餐场景和用途 |
| **时长** | 15分钟内、30分钟内、1小时内、1小时以上 | 与现有时间筛选保持一致 |
| **难度** | 简单、中等、进阶 | 与现有难度筛选保持一致 |

筛选交互：
- 点击按钮展开下拉面板，选项以2列网格布局
- 选中后按钮高亮显示选中值
- 支持重置和确定操作

#### 使用场景2: 首页分类导航（可选扩展）

首页可通过以下方式展示分类入口（保持现有视觉风格）：

- **StackedCardsSection**: 可按菜系或热门场景展示精选食谱
- **MasonryGridSection**: 可添加标签筛选或分类Tab
- 未来可考虑添加侧边栏或顶部分类导航

#### 完整标签库（Full Tag Taxonomy）

大模型从以下标签库中为每个食谱选择4-8个最相关的标签：

##### 1. 菜系标签（Cuisine Tags）
- **中国菜系**: 川菜、粤菜、苏菜、鲁菜、湘菜、闽菜、浙菜、徽菜、东北菜、西北菜、云南菜、贵州菜、新疆菜、台湾菜、港式、客家菜
- **国际料理**: 日料、韩餐、西餐、泰餐、越南菜、印度菜、法餐、意餐、美式
- **甜点饮品**: 甜点、烘焙、饮品

##### 2. 场景标签（Occasion Tags）
- 快手菜、家常菜、下饭菜、下酒菜、宴客菜、便当、早餐、午餐、晚餐、夜宵、一人食、聚会

##### 3. 时长标签（Duration Tags）
- 15分钟内、30分钟内、1小时内、1小时以上

##### 4. 难度标签（Difficulty Tags）
- 简单、中等、进阶

##### 5. 食材标签（Ingredient Tags）
- **肉类**: 猪肉、牛肉、羊肉、鸡肉、鸭肉、排骨、五花肉
- **海鲜**: 鱼、虾、蟹、贝类、海鲜
- **蛋奶**: 鸡蛋、豆腐、奶制品
- **蔬菜**: 青菜、根茎类、菌菇、豆类
- **主食**: 米饭、面条、饺子、包子、馒头、饼

##### 6. 口味标签（Flavor Tags）
- 麻辣、香辣、酸辣、酸甜、咸鲜、清淡、浓郁、鲜香、香脆、软糯

##### 7. 饮食偏好标签（Dietary Tags）
- 素食、纯素、低脂、低卡、高蛋白、减脂餐、健身餐、儿童餐、老人餐

##### 8. 烹饪方式标签（Cooking Method Tags）
- 炒、炸、蒸、煮、烤、焖、炖、煎、拌、卤、烧、涮

##### 9. 忌口友好标签（Restriction-Friendly Tags）
- 无辣、无海鲜、无花生、无乳糖、无麸质、无葱蒜、无香菜、清真友好

## Requirements

### Requirement 1

**User Story:** As a 系统管理员, I want to 自动搜索哔哩哔哩美食视频, so that 我可以批量获取全面的食谱数据源。

#### Acceptance Criteria

1. WHEN the Crawler receives a search keyword THEN the Crawler SHALL query Bilibili search API and return a list of video results
2. WHEN the Crawler retrieves search results THEN the Crawler SHALL extract bvid, original title, cover URL, duration, description, view count, like count, and uploader info for each video
3. WHEN the Crawler processes a video THEN the Crawler SHALL also fetch video subtitles (if available) for content analysis
4. WHEN the Crawler encounters a video that already exists in the database THEN the Crawler SHALL skip that video and continue processing
5. WHEN the Crawler receives a batch size parameter THEN the Crawler SHALL limit the number of videos processed to that amount
6. WHEN the Crawler supports multiple search keywords THEN the Crawler SHALL accept a list of keywords and process them sequentially
7. WHEN the Crawler searches THEN the Crawler SHALL support pagination to fetch more results beyond the first page
8. IF the Bilibili API returns an error THEN the Crawler SHALL log the error and retry up to 3 times with exponential backoff

### Requirement 2

**User Story:** As a 系统管理员, I want to 使用大模型生成吸引人的食谱标题, so that 标题更加新颖简洁且引人注意。

#### Acceptance Criteria

1. WHEN the Crawler processes a video THEN the LLM SHALL generate a new title based on the original video title, description, and subtitle content
2. WHEN the LLM generates a title THEN the title SHALL be concise (maximum 30 characters), catchy, and food-focused
3. WHEN the LLM generates a title THEN the title SHALL preserve the core dish name while adding appealing descriptors
4. WHEN the LLM generates a title THEN the title SHALL highlight unique selling points (如：秘制、家传、懒人版、5分钟)
5. IF the LLM request fails THEN the Crawler SHALL fall back to using the original video title (truncated to 30 characters if needed)

### Requirement 3

**User Story:** As a 系统管理员, I want to 获取或生成食谱封面图片, so that 每个食谱都有吸引人的视觉展示。

#### Acceptance Criteria

1. WHEN the Crawler processes a video THEN the Crawler SHALL download the video cover image from Bilibili
2. WHEN the Crawler downloads a cover image THEN the Crawler SHALL upload the image to OSS and store the OSS URL
3. WHEN the cover image contains food content THEN the Crawler SHALL use the original cover
4. IF the cover image download fails THEN the Crawler SHALL log the error and skip the recipe

### Requirement 4

**User Story:** As a 系统管理员, I want to 使用大模型生成智能标签, so that 标签能够准确分类食谱并支持多维度筛选功能。

#### Acceptance Criteria

1. WHEN the Crawler processes a video THEN the LLM SHALL analyze the video title, description, and subtitle content to generate preview_tags
2. WHEN the LLM generates tags THEN the tags SHALL include at least one cuisine style tag from the predefined cuisine categories (中国菜系或国际料理)
3. WHEN the LLM generates tags THEN the tags SHALL include a cooking time tag calculated from video duration (10分钟、15分钟、20分钟、30分钟、45分钟、1小时、1小时+)
4. WHEN the LLM generates tags THEN the tags SHALL include at least one main ingredient tag identifying the primary food component
5. WHEN the LLM generates tags THEN the tags MAY include cooking method tags, difficulty tags, occasion tags, dietary tags, or flavor tags based on content analysis
6. WHEN the LLM generates tags THEN the tags SHALL be selected from the predefined tag taxonomy to ensure consistency
7. WHEN the LLM generates tags THEN the total number of tags SHALL be between 4 and 8 to provide comprehensive categorization

### Requirement 5

**User Story:** As a 系统管理员, I want to 将处理后的数据存入数据库, so that 食谱数据可以被前端应用使用。

#### Acceptance Criteria

1. WHEN the Crawler completes processing a video THEN the Crawler SHALL insert a new record into the recipes table
2. WHEN the Crawler inserts a record THEN the record SHALL contain bvid, title, cover_url, duration, preview_tags, and added_at fields
3. WHEN the Crawler inserts a record THEN the bvid field SHALL be unique and indexed
4. IF a database insertion fails THEN the Crawler SHALL log the error and continue processing other videos

### Requirement 6

**User Story:** As a 系统管理员, I want to 配置和监控爬虫运行, so that 我可以控制爬取行为并了解运行状态。

#### Acceptance Criteria

1. WHEN the Crawler starts THEN the Crawler SHALL accept configuration parameters for search keywords list, batch size per keyword, pages to crawl, and delay between requests
2. WHEN the Crawler processes each video THEN the Crawler SHALL log progress information including video title, bvid, and processing status
3. WHEN the Crawler completes THEN the Crawler SHALL output a summary report with total processed, successful, failed, and skipped (duplicate) counts
4. WHEN the Crawler runs THEN the Crawler SHALL implement rate limiting with configurable delay between API requests to avoid being blocked
5. WHEN the Crawler runs THEN the Crawler SHALL support dry-run mode to preview what would be crawled without making database changes
6. WHEN the Crawler runs THEN the Crawler SHALL save intermediate results to allow resuming from interruption

### Requirement 7

**User Story:** As a 系统管理员, I want to 使用预定义的搜索关键词列表, so that 我可以全面覆盖各类美食视频。

#### Acceptance Criteria

1. WHEN the Crawler uses default keywords THEN the Crawler SHALL include a comprehensive list covering major cuisines (川菜、粤菜、湘菜、日料、韩餐、西餐等)
2. WHEN the Crawler uses default keywords THEN the Crawler SHALL include popular dish names (红烧肉、糖醋排骨、宫保鸡丁、番茄炒蛋等)
3. WHEN the Crawler uses default keywords THEN the Crawler SHALL include cooking styles (家常菜、快手菜、减脂餐、早餐、夜宵等)
4. WHEN the Crawler uses default keywords THEN the Crawler SHALL include ingredient-based searches (鸡肉做法、牛肉做法、豆腐做法等)
5. WHEN the Crawler accepts custom keywords THEN the Crawler SHALL allow users to override or extend the default keyword list

