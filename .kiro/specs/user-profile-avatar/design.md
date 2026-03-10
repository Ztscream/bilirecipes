# Design Document

## Overview

本设计文档描述了BiliRecipe用户头像上传和个人信息管理功能的技术实现方案。该功能涉及前端UI组件的修改、后端API的扩展以及OSS存储服务的集成。

主要功能包括：
- 注册流程中的头像上传（GenderStep组件增强）
- 个人中心的个人信息管理模态框
- 手机号、头像、密码的修改功能
- 头像图片的OSS存储和管理

## Architecture

```mermaid
graph TB
    subgraph Frontend
        GS[GenderStep Component]
        PP[Profile Page]
        PIM[PersonalInfoModal]
        AU[Avatar Upload Component]
    end
    
    subgraph Backend API
        AR[Auth Router]
        UR[Users Router]
        AS[Auth Service]
        US[User Service]
        OSS[OSS Service]
    end
    
    subgraph Storage
        DB[(SQLite Database)]
        ALIYUN[Aliyun OSS]
    end
    
    GS --> AU
    PIM --> AU
    AU -->|Upload| UR
    UR --> US
    US --> OSS
    OSS --> ALIYUN
    US --> DB
    
    PIM -->|Update Phone| UR
    PIM -->|Change Password| UR
    UR --> AS
    AS --> DB
```

## Components and Interfaces

### Frontend Components

#### 1. AvatarUpload Component (新增)
可复用的头像上传组件，用于注册流程和个人信息编辑。

```typescript
interface AvatarUploadProps {
    currentAvatar?: string;           // 当前头像URL
    defaultIcon: "male" | "female";   // 默认性别图标
    onAvatarChange: (file: File | null) => void;  // 头像变更回调
    showHint?: boolean;               // 是否显示提示文字
    size?: "sm" | "md" | "lg";        // 尺寸
}
```

#### 2. GenderStep Component (修改)
在现有性别选择组件中集成头像上传功能。

```typescript
interface OnboardingData {
    // 现有字段...
    avatarFile?: File;  // 新增：待上传的头像文件
}
```

#### 3. PersonalInfoModal Component (新增)
个人信息编辑模态框，包含手机号、头像、密码修改功能。

```typescript
interface PersonalInfoModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentProfile: UserProfile;
    onUpdate: (updates: Partial<UserProfile>) => void;
}
```

### Backend API Endpoints

#### 1. 头像上传 API
```
POST /users/avatar
Content-Type: multipart/form-data

Request:
- file: 图片文件 (jpg, png, gif, webp, max 5MB)

Response:
{
    "code": 0,
    "msg": "success",
    "data": {
        "avatar_url": "https://bucket.oss.aliyuncs.com/users/avatars/xxx.jpg"
    }
}
```

#### 2. 更新手机号 API
```
PUT /users/phone
Content-Type: application/json

Request:
{
    "new_phone": "13800138001"
}

Response:
{
    "code": 0,
    "msg": "success",
    "data": null
}
```

#### 3. 修改密码 API
```
PUT /users/password
Content-Type: application/json

Request:
{
    "current_password": "oldPassword123",
    "new_password": "newPassword456"
}

Response:
{
    "code": 0,
    "msg": "success",
    "data": null
}
```

#### 4. 重置头像为默认 API
```
DELETE /users/avatar

Response:
{
    "code": 0,
    "msg": "success",
    "data": null
}
```

## Data Models

### User Model (修改)

```python
class User(Base):
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account: Mapped[str] = mapped_column(String(64), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    nickname: Mapped[str] = mapped_column(String(50))
    gender: Mapped[str] = mapped_column(String(20))
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)  # 新增
    taste_style: Mapped[List] = mapped_column(JSON, default=list)
    restrictions: Mapped[List] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
```

### Request/Response Schemas (新增)

```python
class UpdatePhoneRequest(BaseModel):
    new_phone: str = Field(..., min_length=11, max_length=11)

class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8)

class AvatarUploadResponse(BaseModel):
    avatar_url: str

class UserResponse(BaseModel):  # 修改
    id: int
    account: str
    nickname: str
    gender: str
    avatar_url: Optional[str]  # 新增
    taste_style: List[str]
    restrictions: List[str]
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the acceptance criteria analysis, the following correctness properties have been identified:

### Property 1: Default Avatar Gender Icon Display
*For any* user without a custom avatar, the displayed avatar should be the gender icon corresponding to their selected gender (👨 for male, 👩 for female).
**Validates: Requirements 1.2**

### Property 2: File Validation
*For any* file input, the validation function should accept files that are valid image types (jpg, png, gif, webp) AND under 5MB, and reject all other files with appropriate error messages.
**Validates: Requirements 1.4, 1.5**

### Property 3: Phone Number Masking
*For any* phone number string of 11 digits, the masking function should return a string where the middle 4 digits are replaced with asterisks (e.g., "138****8001").
**Validates: Requirements 2.3**

### Property 4: Phone Number Validation
*For any* string input, the phone validation function should accept only 11-digit strings starting with valid Chinese mobile prefixes (13x, 14x, 15x, 16x, 17x, 18x, 19x) and reject all others.
**Validates: Requirements 3.1, 3.2**

### Property 5: Phone Update Persistence
*For any* valid phone number update request, after the update completes successfully, fetching the user profile should return the new phone number.
**Validates: Requirements 3.3**

### Property 6: Duplicate Phone Detection
*For any* phone number that is already registered to another user, attempting to update to that phone number should fail with an appropriate error.
**Validates: Requirements 3.4**

### Property 7: Avatar Upload Updates User URL
*For any* valid avatar upload, after the upload completes, the user's avatar_url field should contain a valid URL pointing to the uploaded image.
**Validates: Requirements 4.2**

### Property 8: Password Verification
*For any* password change request, the operation should succeed only when the provided current password matches the stored password hash, and fail otherwise.
**Validates: Requirements 5.1, 5.2, 5.3**

### Property 9: Password Validation
*For any* new password input, the validation function should accept passwords with 8+ characters containing both letters and numbers, and reject all others.
**Validates: Requirements 5.4**

### Property 10: Password Confirmation Matching
*For any* password change with confirmation, the operation should succeed only when the new password and confirmation are identical strings.
**Validates: Requirements 5.6**

### Property 11: Avatar Storage Path and URL Format
*For any* uploaded avatar, the returned URL should contain the path "users/avatars/" and be a valid HTTPS URL pointing to the OSS bucket.
**Validates: Requirements 6.1, 6.3**

### Property 12: Avatar Filename Uniqueness
*For any* two avatar uploads (even with identical file content), the generated filenames should be different (UUID-based).
**Validates: Requirements 6.2**

### Property 13: Previous Avatar Cleanup
*For any* user with an existing custom avatar, when uploading a new avatar, the previous avatar file should be deleted from OSS.
**Validates: Requirements 6.4**

## Error Handling

### Frontend Error Handling

| Error Scenario | User Feedback | Recovery Action |
|----------------|---------------|-----------------|
| Invalid file type | "请选择图片文件（jpg, png, gif, webp）" | Clear file input |
| File too large | "图片大小不能超过5MB" | Clear file input |
| Upload failed | "头像上传失败，请重试" | Allow retry |
| Invalid phone format | "请输入正确的手机号码" | Highlight input field |
| Phone already exists | "该手机号已被其他账户使用" | Clear input field |
| Wrong current password | "当前密码错误" | Clear password field |
| Password mismatch | "两次输入的密码不一致" | Clear confirmation field |
| Network error | "网络错误，请检查网络连接" | Show retry button |

### Backend Error Handling

| Error Code | HTTP Status | Description |
|------------|-------------|-------------|
| 1001 | 400 | Invalid file type |
| 1002 | 400 | File too large |
| 1003 | 400 | Invalid phone format |
| 1004 | 400 | Phone already registered |
| 1005 | 400 | Invalid password format |
| 1006 | 401 | Current password incorrect |
| 1007 | 500 | OSS upload failed |

## Testing Strategy

### Property-Based Testing

使用 **Hypothesis** 库进行Python后端的属性测试，使用 **fast-check** 库进行TypeScript前端的属性测试。

每个属性测试将运行至少100次迭代以确保覆盖各种边界情况。

#### Backend Property Tests (Python/Hypothesis)

```python
# 测试文件: backend/tests/test_user_profile.py

# Property 2: File Validation
@given(file_size=st.integers(min_value=0, max_value=10*1024*1024),
       file_type=st.sampled_from(['image/jpeg', 'image/png', 'image/gif', 'image/webp', 
                                   'application/pdf', 'text/plain', 'video/mp4']))
def test_file_validation_property(file_size, file_type):
    """**Feature: user-profile-avatar, Property 2: File Validation**"""
    pass

# Property 3: Phone Number Masking
@given(phone=st.from_regex(r'1[3-9]\d{9}', fullmatch=True))
def test_phone_masking_property(phone):
    """**Feature: user-profile-avatar, Property 3: Phone Number Masking**"""
    pass

# Property 4: Phone Number Validation
@given(input_str=st.text(min_size=0, max_size=20))
def test_phone_validation_property(input_str):
    """**Feature: user-profile-avatar, Property 4: Phone Number Validation**"""
    pass

# Property 9: Password Validation
@given(password=st.text(min_size=0, max_size=50))
def test_password_validation_property(password):
    """**Feature: user-profile-avatar, Property 9: Password Validation**"""
    pass
```

#### Frontend Property Tests (TypeScript/fast-check)

```typescript
// 测试文件: frontend/src/__tests__/avatar-upload.test.ts

// Property 2: File Validation
test('file validation accepts valid images and rejects invalid files', () => {
  fc.assert(fc.property(
    fc.record({
      size: fc.integer({ min: 0, max: 10 * 1024 * 1024 }),
      type: fc.constantFrom('image/jpeg', 'image/png', 'application/pdf', 'video/mp4')
    }),
    (file) => {
      // **Feature: user-profile-avatar, Property 2: File Validation**
    }
  ), { numRuns: 100 });
});
```

### Unit Tests

单元测试覆盖以下关键场景：

1. **AvatarUpload Component**
   - 渲染默认性别图标
   - 文件选择触发回调
   - 预览图片显示

2. **PersonalInfoModal Component**
   - 模态框打开/关闭
   - 表单字段渲染
   - 提交处理

3. **Backend Services**
   - 头像上传到OSS
   - 手机号更新
   - 密码修改验证

### Integration Tests

集成测试验证完整的用户流程：

1. 注册流程中上传头像
2. 个人中心修改手机号
3. 个人中心修改头像
4. 个人中心修改密码
