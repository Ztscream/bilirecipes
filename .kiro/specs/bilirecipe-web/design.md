# Design Document: BiliRecipe Web Demo v2.0

## Overview

BiliRecipe Web Demo v2.0 是一款以新现代主义美学为核心的沉浸式食谱发现网站。系统采用前后端分离架构，前端使用 Next.js 15 App Router 实现极致动画体验，后端使用 FastAPI 提供 RESTful API 服务。

### Key Design Goals

1. **极致视觉体验**: 参考 Apple.com 的极简优雅，通过 Lenis + GSAP 实现顶级滚动与动画
2. **个性化推荐**: 基于用户偏好和忌口，通过 LLM 生成定制化食谱步骤
3. **沉浸式叙事**: 纵向层叠布局 + 视差效果，将浏览升级为情感体验
4. **高性能**: 无限滚动、懒加载、动画优化确保流畅体验

## Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (Next.js 15)"]
        Pages[Pages/Routes]
        Components[UI Components]
        Hooks[Custom Hooks]
        Store[State Management]
        Animation[Lenis + GSAP]
    end
    
    subgraph Backend["Backend (FastAPI)"]
        API[REST API Routes]
        Services[Business Services]
        Models[Data Models]
        LLM[LLM Proxy Service]
        Bilibili[Bilibili Subtitle Service]
    end
    
    subgraph Database["Database"]
        SQLite[(SQLite/PostgreSQL)]
    end
    
    Pages --> Components
    Components --> Hooks
    Components --> Animation
    Hooks --> Store
    Pages --> API
    API --> Services
    Services --> Models
    Services --> LLM
    Services --> Bilibili
    Models --> SQLite
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend Framework | Next.js 15 (App Router) | SSR, Routing, React Server Components |
| UI Components | shadcn/ui + Tailwind CSS | Design system, styling |
| Animation | Lenis + GSAP + ScrollTrigger | Smooth scroll, parallax, blur effects |
| State Management | Zustand | Client-side state |
| Backend Framework | FastAPI | REST API, async support |
| Database | SQLite (dev) / PostgreSQL (prod) | Data persistence |
| ORM | SQLAlchemy | Database operations |
| LLM Integration | HTTP Proxy to Qwen | Recipe generation |

## Components and Interfaces

### Frontend Components

#### 1. Layout Components

```typescript
// RootLayout - 全局布局，初始化 Lenis
interface RootLayoutProps {
  children: React.ReactNode;
}

// LenisProvider - 平滑滚动上下文
interface LenisContextValue {
  lenis: Lenis | null;
  isAutoFlow: boolean;
  toggleAutoFlow: () => void;
}
```

#### 2. Page Components

```typescript
// HomePage - 首页
// - HeroSection: 开场动画区
// - StackedCards: 层叠卡片区
// - MasonryGrid: 瀑布流网格区

// SearchPage - 搜索页
// - SearchBar: 搜索框
// - FilterBar: 筛选栏 (时间/难度/食材/其他)
// - RecipeList: 结果列表

// RecipeDetailPage - 食谱详情页
// - CoverSection: 封面区
// - TagsSection: 标签区
// - GenerateButton: 生成按钮
// - StepsSection: 步骤区

// ProfilePage - 个人中心
// - UserHeader: 用户信息头部
// - SettingsList: 设置列表
// - RecipeHistory: 历史食谱网格

// OnboardingPage - 注册向导
// - PhoneStep: 手机号输入
// - PasswordStep: 密码设置
// - GenderStep: 性别选择
// - TasteStep: 口味偏好
// - RestrictionStep: 忌口设置
// - CompleteStep: 完成动画
```

#### 3. Shared Components

```typescript
// RecipeCard - 食谱卡片
interface RecipeCardProps {
  id: number;
  title: string;
  coverUrl: string;
  previewTags: string[];
  matchedTags?: string[]; // 匹配用户偏好的标签
  onBlurReveal?: boolean; // 是否启用模糊渐显
}

// FilterDropdown - 筛选下拉
interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  value: string | null;
  onChange: (value: string | null) => void;
}

// LoadingOverlay - 加载遮罩
interface LoadingOverlayProps {
  message: string;
  showAnimation?: boolean; // Lottie 小厨师动画
}

// AutoFlowIndicator - 自动流指示器
interface AutoFlowIndicatorProps {
  isActive: boolean;
  onToggle: () => void;
}
```

### Backend API Interfaces

#### Authentication APIs

```typescript
// POST /auth/register
interface RegisterRequest {
  account: string;      // 手机号
  password: string;     // 密码 (8+字符，含字母数字)
  nickname: string;     // 昵称
  gender: 'male' | 'female';
  taste_style: string[];    // 口味风格数组
  restrictions: string[];   // 忌口数组
}

interface RegisterResponse {
  code: number;
  msg: string;
  data: {
    user_id: number;
    token: string;
  } | null;
}

// POST /auth/login
interface LoginRequest {
  account: string;
  password: string;
}

interface LoginResponse {
  code: number;
  msg: string;
  data: {
    user_id: number;
    token: string;
    nickname: string;
  } | null;
}
```

#### Recipe APIs

```typescript
// GET /recipes?keyword=&tags=&page=&limit=
interface RecipeListResponse {
  code: number;
  msg: string;
  data: {
    recipes: Recipe[];
    total: number;
    page: number;
    has_more: boolean;
  };
}

interface Recipe {
  id: number;
  bvid: string;
  title: string;
  cover_url: string;
  duration: number;
  preview_tags: string[];
  added_at: string;
}

// GET /recipes/{id}
interface RecipeDetailResponse {
  code: number;
  msg: string;
  data: Recipe;
}

// POST /recipes/{id}/generate
interface GenerateRequest {
  user_id: number;
}

interface GenerateResponse {
  code: number;
  msg: string;
  data: {
    steps: RecipeStep[];
    nutrition?: NutritionInfo;
    tips?: string[];
  } | null;
}

interface RecipeStep {
  step_number: number;
  time_range: string;    // e.g., "0-5min"
  description: string;
}
```

#### User APIs

```typescript
// GET /users/me
interface UserProfileResponse {
  code: number;
  msg: string;
  data: {
    id: number;
    account: string;      // 脱敏显示
    nickname: string;
    gender: string;
    taste_style: string[];
    restrictions: string[];
  };
}

// PUT /users/me/preferences
interface UpdatePreferencesRequest {
  taste_style?: string[];
  restrictions?: string[];
}

// POST /users/me/recipes
interface SaveRecipeRequest {
  recipe_id: number;
  generated_recipe: GeneratedRecipeData;
}

// GET /users/me/recipes
interface UserRecipesResponse {
  code: number;
  msg: string;
  data: {
    recipes: SavedRecipe[];
    total: number;
  };
}
```

## Data Models

### Database Schema

```mermaid
erDiagram
    users {
        bigint id PK
        varchar account UK
        varchar password_hash
        varchar nickname
        varchar gender
        json taste_style
        json restrictions
        datetime created_at
    }
    
    recipes {
        bigint id PK
        varchar bvid UK
        varchar title
        varchar cover_url
        int duration
        json preview_tags
        datetime added_at
    }
    
    user_recipes {
        bigint id PK
        bigint user_id FK
        bigint recipe_id FK
        json generated_recipe
        datetime saved_at
    }
    
    users ||--o{ user_recipes : saves
    recipes ||--o{ user_recipes : saved_in
```

### TypeScript Types (Frontend)

```typescript
// User types
interface User {
  id: number;
  account: string;
  nickname: string;
  gender: 'male' | 'female';
  tasteStyle: string[];
  restrictions: string[];
}

// Recipe types
interface Recipe {
  id: number;
  bvid: string;
  title: string;
  coverUrl: string;
  duration: number;
  previewTags: string[];
  addedAt: Date;
}

// Generated recipe types
interface GeneratedRecipe {
  steps: RecipeStep[];
  nutrition?: NutritionInfo;
  tips?: string[];
}

interface RecipeStep {
  stepNumber: number;
  timeRange: string;
  description: string;
}

// Filter types
interface RecipeFilters {
  keyword?: string;
  time?: '15分钟内' | '30分钟内' | '1小时内' | '1小时以上';
  difficulty?: '简单' | '中等' | '进阶';
  ingredient?: string;
  other?: string;
}
```

### Python Models (Backend)

```python
# SQLAlchemy Models
class User(Base):
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    account: Mapped[str] = mapped_column(String(64), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    nickname: Mapped[str] = mapped_column(String(50))
    gender: Mapped[str] = mapped_column(String(20))
    taste_style: Mapped[dict] = mapped_column(JSON)
    restrictions: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    saved_recipes = relationship("UserRecipe", back_populates="user")

class Recipe(Base):
    __tablename__ = "recipes"
    
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    bvid: Mapped[str] = mapped_column(String(20), unique=True)
    title: Mapped[str] = mapped_column(String(255))
    cover_url: Mapped[str] = mapped_column(String(255))
    duration: Mapped[int] = mapped_column(Integer)
    preview_tags: Mapped[dict] = mapped_column(JSON)
    added_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class UserRecipe(Base):
    __tablename__ = "user_recipes"
    
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id"))
    recipe_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("recipes.id"))
    generated_recipe: Mapped[dict] = mapped_column(JSON)
    saved_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="saved_recipes")
    recipe = relationship("Recipe")
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, the following correctness properties have been identified for property-based testing:

### Property 1: Password Validation Rejects Weak Passwords

*For any* string that is either shorter than 8 characters OR does not contain both letters and numbers, the password validation function SHALL reject it and return an error.

**Validates: Requirements 1.2**

### Property 2: Duplicate Account Detection

*For any* phone number that already exists in the database, attempting to register with that phone number SHALL return an error indicating the account already exists.

**Validates: Requirements 1.7**

### Property 3: Valid Credentials Authentication

*For any* user with known credentials (account, password), submitting those exact credentials SHALL result in successful authentication and return a valid token.

**Validates: Requirements 2.1**

### Property 4: Invalid Credentials Rejection

*For any* credentials where either the account does not exist OR the password does not match, the authentication SHALL fail and return an error.

**Validates: Requirements 2.2**

### Property 5: Session Persistence

*For any* authenticated user with a valid token, subsequent API requests with that token SHALL maintain the authenticated state until logout or token expiration.

**Validates: Requirements 2.4**

### Property 6: Search Returns Matching Results

*For any* search keyword and recipe database, all returned recipes SHALL have either a title containing the keyword OR at least one tag containing the keyword.

**Validates: Requirements 4.1**

### Property 7: Filter Returns Correct Subset

*For any* filter selection and recipe database, all returned recipes SHALL contain the selected filter value in their preview_tags array.

**Validates: Requirements 4.3**

### Property 8: Tag Matching Identifies User Preferences

*For any* recipe's preview_tags and user's taste_style preferences, the matched tags SHALL be exactly the intersection of these two sets.

**Validates: Requirements 5.2**

### Property 9: Saved Recipe Persistence

*For any* generated recipe that a user saves, querying the user's recipe history SHALL include that recipe with the correct generated content.

**Validates: Requirements 5.5**

### Property 10: API Success Response Format

*For any* successful API request, the response SHALL have code=0, msg="success", and a non-null data field.

**Validates: Requirements 7.1**

### Property 11: API Validation Error Response Format

*For any* API request that fails due to validation error, the response SHALL have code in range 1001-1999, a descriptive msg, and data=null.

**Validates: Requirements 7.2**

### Property 12: API Server Error Response Format

*For any* API request that fails due to server error, the response SHALL have code in range 5000-5999 and a descriptive error message.

**Validates: Requirements 7.3**

### Property 13: User Data Persistence Round-Trip

*For any* valid user registration data, after registration the stored user SHALL have: the same account, nickname, gender, taste_style, restrictions, a hashed (not plaintext) password, and a valid timestamp.

**Validates: Requirements 8.1**

### Property 14: Recipe Data Persistence Round-Trip

*For any* valid recipe data added to the system, querying by bvid SHALL return a recipe with identical title, cover_url, duration, and preview_tags.

**Validates: Requirements 8.2**

### Property 15: User Recipe Relationship Persistence

*For any* user saving a generated recipe, the stored relationship SHALL contain the correct user_id, recipe_id, generated_recipe JSON, and a valid saved_at timestamp.

**Validates: Requirements 8.3**

### Property 16: User Recipes Ordering

*For any* user with multiple saved recipes, querying their recipes SHALL return them ordered by saved_at timestamp in descending order (newest first).

**Validates: Requirements 8.4**

## Error Handling

### Frontend Error Handling

| Error Type | Handling Strategy | User Feedback |
|------------|-------------------|---------------|
| Network Error | Retry with exponential backoff (max 3 attempts) | Toast: "网络连接失败，正在重试..." |
| API Validation Error (1001-1999) | Display specific error message | Inline form error or toast |
| API Server Error (5000-5999) | Log error, show generic message | Toast: "服务器繁忙，请稍后重试" |
| Authentication Error | Clear token, redirect to login | Toast: "登录已过期，请重新登录" |
| LLM Generation Timeout | Show retry button | Overlay: "生成超时，点击重试" |

### Backend Error Handling

```python
# Error code ranges
class ErrorCode:
    # Validation errors (1001-1999)
    INVALID_PHONE = 1001
    WEAK_PASSWORD = 1002
    DUPLICATE_ACCOUNT = 1003
    INVALID_CREDENTIALS = 1004
    MISSING_FIELD = 1005
    
    # Business logic errors (2001-2999)
    RECIPE_NOT_FOUND = 2001
    USER_NOT_FOUND = 2002
    GENERATION_FAILED = 2003
    
    # Server errors (5000-5999)
    DATABASE_ERROR = 5001
    LLM_SERVICE_ERROR = 5002
    EXTERNAL_API_ERROR = 5003

# Unified error response
def error_response(code: int, msg: str) -> dict:
    return {"code": code, "msg": msg, "data": None}
```

### LLM Service Error Handling

1. **Timeout**: 30 second timeout for LLM requests
2. **Retry**: Up to 2 retries with 5 second delay
3. **Fallback**: Return cached/default steps if available
4. **Logging**: Log all LLM errors for monitoring

## Testing Strategy

### Dual Testing Approach

This project uses both unit testing and property-based testing for comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and integration points
- **Property-based tests**: Verify universal properties that should hold across all inputs

### Testing Framework

| Layer | Framework | Purpose |
|-------|-----------|---------|
| Frontend Unit Tests | Vitest + React Testing Library | Component and hook testing |
| Frontend E2E Tests | Playwright | User flow testing |
| Backend Unit Tests | pytest | Service and utility testing |
| Backend Property Tests | Hypothesis | Property-based testing |
| API Integration Tests | pytest + httpx | API endpoint testing |

### Property-Based Testing Configuration

```python
# Backend: pytest + hypothesis
from hypothesis import given, strategies as st, settings

@settings(max_examples=100)
@given(password=st.text(min_size=0, max_size=20))
def test_password_validation_property(password):
    """
    **Feature: bilirecipe-web, Property 1: Password Validation Rejects Weak Passwords**
    """
    result = validate_password(password)
    has_letter = any(c.isalpha() for c in password)
    has_number = any(c.isdigit() for c in password)
    is_long_enough = len(password) >= 8
    
    if is_long_enough and has_letter and has_number:
        assert result.is_valid
    else:
        assert not result.is_valid
```

```typescript
// Frontend: vitest + fast-check
import fc from 'fast-check';

test('search returns only matching recipes', () => {
  /**
   * **Feature: bilirecipe-web, Property 6: Search Returns Matching Results**
   */
  fc.assert(
    fc.property(
      fc.string({ minLength: 1, maxLength: 50 }),
      fc.array(recipeArbitrary, { minLength: 0, maxLength: 100 }),
      (keyword, recipes) => {
        const results = searchRecipes(recipes, keyword);
        return results.every(r => 
          r.title.includes(keyword) || 
          r.previewTags.some(tag => tag.includes(keyword))
        );
      }
    ),
    { numRuns: 100 }
  );
});
```

### Test Coverage Requirements

| Area | Minimum Coverage | Focus |
|------|------------------|-------|
| API Endpoints | 90% | All routes, error cases |
| Business Logic | 85% | Validation, filtering, matching |
| Data Models | 80% | CRUD operations, relationships |
| UI Components | 70% | User interactions, state changes |

### Test Organization

```
tests/
├── backend/
│   ├── unit/
│   │   ├── test_auth_service.py
│   │   ├── test_recipe_service.py
│   │   └── test_validators.py
│   ├── property/
│   │   ├── test_password_properties.py
│   │   ├── test_search_properties.py
│   │   └── test_persistence_properties.py
│   └── integration/
│       ├── test_auth_api.py
│       └── test_recipe_api.py
├── frontend/
│   ├── unit/
│   │   ├── components/
│   │   └── hooks/
│   ├── property/
│   │   ├── search.property.test.ts
│   │   └── filter.property.test.ts
│   └── e2e/
│       ├── registration.spec.ts
│       └── recipe-flow.spec.ts
```
