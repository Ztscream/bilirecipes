# Requirements Document

## Introduction

本功能为用户提供在首页搜索区域旁边的B站视频分析入口，命名为"视频解析"。用户可以粘贴哔哩哔哩视频链接，平台将自动获取视频字幕并通过大模型分析生成结构化的食谱内容。该功能复用现有的 BilibiliService 和 RecipeGenerationService，为用户提供即时的视频转食谱体验。

## Glossary

- **Video_Parser**: 视频解析系统，负责接收用户输入的B站视频链接并协调后端服务生成食谱，前端显示名称为"视频解析"
- **BVID**: 哔哩哔哩视频的唯一标识符，格式为 "BV" 开头的12位字符串
- **Video_URL**: 哔哩哔哩视频的完整链接，包含 bilibili.com/video/ 或 b23.tv 短链接
- **Recipe_Result**: 大模型分析生成的结构化食谱结果，包含步骤、食材、营养信息等
- **Parser_Modal**: 视频解析弹窗组件，用于展示解析进度和结果
- **Design_System**: BiliRecipe 设计系统，包含温暖橙色调(primary: #E85A30)、大圆角(1.5rem)、渐变效果等视觉元素

## Requirements

### Requirement 1

**User Story:** As a user, I want to paste a Bilibili video URL on the homepage, so that I can quickly generate a recipe from the video content.

#### Acceptance Criteria

1. WHEN a user clicks the "视频解析" button on the homepage THEN the Video_Parser SHALL display an input modal for entering the Video_URL
2. WHEN a user pastes a valid Video_URL or BVID THEN the Video_Parser SHALL extract the BVID and validate the format
3. WHEN a user submits an invalid URL format THEN the Video_Parser SHALL display an error message indicating the URL is invalid
4. WHEN a user submits a valid BVID THEN the Video_Parser SHALL initiate the parsing process and display a loading state

### Requirement 2

**User Story:** As a user, I want to see the parsing progress, so that I know the system is processing my request.

#### Acceptance Criteria

1. WHEN the parsing process starts THEN the Video_Parser SHALL display a progress indicator with status text
2. WHILE the parsing is in progress THEN the Video_Parser SHALL prevent duplicate submissions
3. WHEN the parsing encounters an error THEN the Video_Parser SHALL display a user-friendly error message with retry option
4. WHEN the parsing completes successfully THEN the Video_Parser SHALL display the Recipe_Result in the Parser_Modal

### Requirement 3

**User Story:** As a user, I want to view the generated recipe result, so that I can learn how to cook the dish from the video.

#### Acceptance Criteria

1. WHEN the Recipe_Result is displayed THEN the Video_Parser SHALL show the recipe title, ingredients list, and cooking steps
2. WHEN the Recipe_Result contains nutrition information THEN the Video_Parser SHALL display the nutrition details
3. WHEN the Recipe_Result contains cooking tips THEN the Video_Parser SHALL display the tips section
4. WHEN a user clicks the close button THEN the Video_Parser SHALL close the Parser_Modal and reset the input state

### Requirement 4

**User Story:** As a user, I want the video parsing feature to be visually consistent with the app design, so that the experience feels cohesive.

#### Acceptance Criteria

1. WHEN the homepage loads THEN the "视频解析" button SHALL be visible next to the search area in the hero section with warm gradient styling matching Design_System
2. WHEN a user hovers over the "视频解析" button THEN the button SHALL provide visual feedback with glow effect consistent with Design_System
3. WHEN the Parser_Modal is open THEN the modal SHALL use rounded corners (1.5rem), warm color palette, and backdrop blur consistent with Design_System
4. WHEN a user clicks outside the Parser_Modal THEN the modal SHALL close if no parsing is in progress
5. WHEN displaying the "视频解析" button THEN the button SHALL include a video/play icon to indicate its purpose

### Requirement 5

**User Story:** As a developer, I want the video parsing API to handle requests properly, so that the frontend can reliably communicate with the backend.

#### Acceptance Criteria

1. WHEN the backend receives a valid BVID THEN the backend SHALL call BilibiliService to fetch video subtitles
2. WHEN the backend receives subtitles THEN the backend SHALL call LLMService to generate the Recipe_Result
3. WHEN the video has no subtitles THEN the backend SHALL use the video title and description as fallback content
4. WHEN the backend encounters an error THEN the backend SHALL return a structured error response with error code and message
5. WHEN serializing the Recipe_Result THEN the backend SHALL encode the result using JSON format
6. WHEN deserializing a Recipe_Result from JSON THEN the backend SHALL parse the JSON and reconstruct the Recipe_Result object
