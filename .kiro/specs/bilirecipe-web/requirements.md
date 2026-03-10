# Requirements Document

## Introduction

BiliRecipe Web Demo v2.0 是一款以新现代主义美学为核心的沉浸式食谱发现网站。项目参考 Apple.com 的极简优雅与留白呼吸感，通过 Lenis + GSAP 实现顶级滚动体验，将"找食谱"升级为情感治愈的浏览过程。目标用户为 18-35 岁都市年轻人，注重生活仪式感，厌倦传统食谱网站的密集信息与杂乱排版。

## Glossary

- **BiliRecipe System**: 食谱发现网站的核心系统，负责用户管理、食谱展示、个性化推荐等功能
- **User**: 使用系统的注册用户
- **Recipe**: 食谱条目，包含标题、封面、标签、时长等信息
- **Generated Recipe**: 基于用户偏好和视频字幕通过 LLM 生成的个性化食谱步骤
- **Preference**: 用户的口味偏好设置，包括口味风格等
- **Restriction**: 用户的忌口限制设置
- **Preview Tags**: 食谱的通用标签数组，包含难度、时长、食材类型等
- **Lenis**: 平滑滚动库，提供惯性滚动体验
- **GSAP**: 动画库，用于实现高斯模糊渐显等视觉效果
- **Hero Section**: 首页顶部的全屏展示区域

## Requirements

### Requirement 1: User Registration

**User Story:** As a new user, I want to register an account with my phone number and set my preferences, so that I can receive personalized recipe recommendations.

#### Acceptance Criteria

1. WHEN a user submits a valid phone number THEN the BiliRecipe System SHALL send a verification code and display the password setup page
2. WHEN a user enters a password with fewer than 8 characters or without both letters and numbers THEN the BiliRecipe System SHALL display a password strength error message and prevent form submission
3. WHEN a user completes the password and nickname fields THEN the BiliRecipe System SHALL display the gender selection page with options (男/女)
4. WHEN a user selects gender THEN the BiliRecipe System SHALL display the taste style selection page with 12 cuisine style cards
5. WHEN a user selects taste style preferences THEN the BiliRecipe System SHALL store the selections and display the restriction selection page
6. WHEN a user completes all registration steps THEN the BiliRecipe System SHALL create the user account, store all preferences, and redirect to the home page within 3 seconds
7. WHEN a user attempts to register with an existing phone number THEN the BiliRecipe System SHALL display an error message indicating the account already exists

### Requirement 2: User Authentication

**User Story:** As a registered user, I want to log in to my account, so that I can access my personalized content and saved recipes.

#### Acceptance Criteria

1. WHEN a user submits valid credentials THEN the BiliRecipe System SHALL authenticate the user and redirect to the home page
2. WHEN a user submits invalid credentials THEN the BiliRecipe System SHALL display an error message and allow retry
3. WHEN a user requests logout THEN the BiliRecipe System SHALL clear the session and redirect to the login page
4. WHILE a user session is active THEN the BiliRecipe System SHALL maintain authentication state across page navigation

### Requirement 3: Home Page Display

**User Story:** As a user, I want to browse the home page with smooth animations and curated content, so that I can discover recipes in an engaging visual experience.

#### Acceptance Criteria

1. WHEN the home page loads THEN the BiliRecipe System SHALL display a Hero section with a full-screen blurred background image and animated title entry
2. WHEN a user scrolls through the stacked card section THEN the BiliRecipe System SHALL animate cards with parallax effects where images move slower than text
3. WHEN a user scrolls to the masonry grid section THEN the BiliRecipe System SHALL load recipe cards with staggered blur-to-clear animations (blur 20px to 0px, scale 0.95 to 1)
4. WHEN a user reaches the bottom of the grid THEN the BiliRecipe System SHALL load additional recipes via infinite scroll
5. WHILE the user has reduced-motion preference enabled THEN the BiliRecipe System SHALL disable or minimize animations

### Requirement 4: Recipe Search and Filtering

**User Story:** As a user, I want to search and filter recipes by various criteria, so that I can quickly find recipes matching my needs.

#### Acceptance Criteria

1. WHEN a user enters a search keyword THEN the BiliRecipe System SHALL return recipes with matching titles or tags within 2 seconds
2. WHEN a user selects a filter option (时间/难度/食材/其他) THEN the BiliRecipe System SHALL display a dropdown panel with selectable options
3. WHEN a user applies filter selections THEN the BiliRecipe System SHALL update the recipe list with filtered results and display active filter tags
4. WHEN a user clicks the reset button in a filter panel THEN the BiliRecipe System SHALL clear that filter and refresh the results
5. WHEN search returns no results THEN the BiliRecipe System SHALL display an empty state message with suggestions

### Requirement 5: Recipe Detail View

**User Story:** As a user, I want to view recipe details and generate personalized cooking steps, so that I can follow instructions tailored to my preferences.

#### Acceptance Criteria

1. WHEN a user opens a recipe detail page THEN the BiliRecipe System SHALL display the full-screen cover image, title, and preview tags
2. WHEN preview tags match user preferences THEN the BiliRecipe System SHALL highlight those tags with orange color and a checkmark icon
3. WHEN a user clicks the "生成详细步骤" button THEN the BiliRecipe System SHALL display a loading overlay with progress animation
4. WHEN step generation completes THEN the BiliRecipe System SHALL display the personalized steps with numbered sections and time estimates
5. WHEN a user clicks the save button THEN the BiliRecipe System SHALL store the generated recipe to the user's history
6. IF step generation fails due to network or LLM error THEN the BiliRecipe System SHALL display an error message and provide a retry option

### Requirement 6: User Profile Management

**User Story:** As a user, I want to manage my profile and preferences, so that I can update my personal information and dietary settings.

#### Acceptance Criteria

1. WHEN a user opens the profile page THEN the BiliRecipe System SHALL display the avatar, nickname, and masked contact information
2. WHEN a user clicks on preference settings THEN the BiliRecipe System SHALL display current preferences and allow modifications
3. WHEN a user clicks on restriction settings THEN the BiliRecipe System SHALL display current restrictions and allow modifications
4. WHEN a user clicks on recipe history THEN the BiliRecipe System SHALL display a grid of saved generated recipes with count
5. WHEN a user clicks logout THEN the BiliRecipe System SHALL display a confirmation dialog before proceeding
6. WHEN a user confirms logout THEN the BiliRecipe System SHALL clear session data and redirect to login page

### Requirement 7: API Response Format

**User Story:** As a frontend developer, I want consistent API responses, so that I can handle success and error cases uniformly.

#### Acceptance Criteria

1. WHEN an API request succeeds THEN the BiliRecipe System SHALL return a response with code 0, msg "success", and data object
2. WHEN an API request fails due to validation error THEN the BiliRecipe System SHALL return a response with error code (1001-1999), descriptive message, and null data
3. WHEN an API request fails due to server error THEN the BiliRecipe System SHALL return a response with error code (5000-5999) and error description

### Requirement 8: Data Persistence

**User Story:** As a system administrator, I want reliable data storage, so that user data and recipes are persisted correctly.

#### Acceptance Criteria

1. WHEN a user registers THEN the BiliRecipe System SHALL store user data including hashed password, preferences as JSON arrays, and timestamp
2. WHEN a recipe is added to the system THEN the BiliRecipe System SHALL store recipe data with unique bvid, preview_tags as JSON array, and metadata
3. WHEN a user saves a generated recipe THEN the BiliRecipe System SHALL store the relationship with user_id, recipe_id, generated content as JSON, and timestamp
4. WHEN querying user recipes THEN the BiliRecipe System SHALL return recipes ordered by saved_at timestamp descending

### Requirement 9: Visual Design Compliance

**User Story:** As a user, I want a visually consistent and accessible interface, so that I can comfortably browse recipes in any lighting condition.

#### Acceptance Criteria

1. WHEN the system renders in light mode THEN the BiliRecipe System SHALL use background #FAF9F7, text #333333, and accent #FF6B35
2. WHEN the system renders in dark mode THEN the BiliRecipe System SHALL use background #121212, text #FFFFFF, and accent #FF8A65
3. WHEN rendering cards THEN the BiliRecipe System SHALL apply border-radius 24px and shadow 0 20px 40px rgba(0,0,0,0.08)
4. WHEN rendering text THEN the BiliRecipe System SHALL use system sans-serif fonts with title weight 800 and body weight 500

### Requirement 10: Smooth Scrolling Experience

**User Story:** As a user, I want silky smooth scrolling throughout the website, so that I can enjoy a premium browsing experience similar to Apple.com.

#### Acceptance Criteria

1. WHEN the page initializes THEN the BiliRecipe System SHALL activate Lenis smooth scrolling with lerp value 0.07 for inertia effect
2. WHEN a user scrolls the page THEN the BiliRecipe System SHALL provide momentum-based scrolling without native scroll jank
3. WHEN Lenis instance is destroyed (page unmount) THEN the BiliRecipe System SHALL clean up the animation frame loop to prevent memory leaks
4. WHILE smooth scrolling is active THEN the BiliRecipe System SHALL synchronize with GSAP ScrollTrigger for animation coordination

### Requirement 11: Auto-Flow Mode

**User Story:** As a content creator, I want an auto-scroll mode for screen recording, so that I can capture smooth website demonstrations without manual interaction.

#### Acceptance Criteria

1. WHEN a user activates auto-flow mode THEN the BiliRecipe System SHALL scroll the page at a constant speed of 40 pixels per second
2. WHILE auto-flow mode is active THEN the BiliRecipe System SHALL display a visible indicator showing the mode is enabled
3. WHEN a user deactivates auto-flow mode THEN the BiliRecipe System SHALL stop automatic scrolling and restore manual control
4. WHEN a user manually scrolls during auto-flow mode THEN the BiliRecipe System SHALL pause auto-flow temporarily and resume after 2 seconds of inactivity

### Requirement 12: Hero Section Animation

**User Story:** As a user, I want a dramatic opening animation on the home page, so that I feel immersed in a cinematic food discovery experience.

#### Acceptance Criteria

1. WHEN the home page loads THEN the BiliRecipe System SHALL display a full-screen background image with initial blur of 20px
2. WHEN the hero animation starts THEN the BiliRecipe System SHALL animate the "HELLO" title from Z-axis position -1000 scaling into view
3. WHEN the title animation completes THEN the BiliRecipe System SHALL reduce background blur from 20px to 5px over 1.5 seconds
4. WHEN the hero section is fully loaded THEN the BiliRecipe System SHALL display the title in bold large font (minimum 120px on desktop)

### Requirement 13: Parallax and Visual Effects

**User Story:** As a user, I want layered visual effects with different scroll speeds, so that I experience depth and cinematic storytelling while browsing.

#### Acceptance Criteria

1. WHEN a user scrolls through the stacked card section THEN the BiliRecipe System SHALL move images at 70% of the text scroll speed creating parallax depth
2. WHEN a card enters the viewport THEN the BiliRecipe System SHALL animate from blur 20px and scale 0.95 to blur 0px and scale 1 with 0.1s stagger
3. WHEN the previous stacked card scrolls out THEN the BiliRecipe System SHALL fade it out while pinning and moving it upward with yPercent animation
4. WHEN images load in the masonry grid THEN the BiliRecipe System SHALL apply gaussian blur reveal animation synchronized with scroll position

### Requirement 14: Intelligent Color Adaptation

**User Story:** As a user, I want the interface to automatically adapt colors based on system preference, so that I can browse comfortably in any lighting environment.

#### Acceptance Criteria

1. WHEN the system detects prefers-color-scheme: dark THEN the BiliRecipe System SHALL automatically switch to dark mode colors
2. WHEN the system detects prefers-color-scheme: light THEN the BiliRecipe System SHALL automatically switch to light mode colors
3. WHEN text overlays on images THEN the BiliRecipe System SHALL apply gradient overlay to ensure WCAG AA contrast ratio compliance
4. WHEN color scheme changes THEN the BiliRecipe System SHALL transition colors smoothly over 300ms

### Requirement 15: Layout Architecture

**User Story:** As a user, I want a vertical-focused immersive layout, so that I can focus on content without horizontal distractions.

#### Acceptance Criteria

1. WHEN rendering the stacked card section THEN the BiliRecipe System SHALL display each card at 90% viewport height with vertical stacking
2. WHEN rendering the recipe grid THEN the BiliRecipe System SHALL use 2-3 column masonry layout based on viewport width
3. WHEN rendering any content section THEN the BiliRecipe System SHALL maintain 80% whitespace ratio for breathing room
4. WHEN rendering on any viewport THEN the BiliRecipe System SHALL avoid horizontal scrolling and maintain vertical-only navigation


### Requirement 16: Virtual Character Interaction (Phase 2)

**User Story:** As a user, I want to interact with a virtual character on the home page, so that I feel a personalized and engaging connection with the recipe discovery experience.

#### Acceptance Criteria

1. WHEN the home page loads THEN the BiliRecipe System SHALL display a virtual character avatar in a designated interaction area
2. WHEN a user hovers over or clicks the virtual character THEN the BiliRecipe System SHALL trigger character animation responses (wave, smile, cooking gesture)
3. WHEN the user scrolls to specific content sections THEN the BiliRecipe System SHALL animate the virtual character to react contextually (pointing at recipes, showing excitement)
4. WHEN the virtual character speaks or displays text THEN the BiliRecipe System SHALL show speech bubbles with personalized messages based on user preferences
5. WHERE the virtual character feature is enabled THEN the BiliRecipe System SHALL allow users to toggle character visibility in settings

**Implementation Note:** This requirement is designated for Phase 2 implementation after core features are complete.