# BiliRecipe 数据库与存储方案

## 一、数据库表结构

### 1. users 表（用户表）

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 用户ID |
| account | VARCHAR(64) | UNIQUE, INDEX | 手机号（账号） |
| password_hash | VARCHAR(255) | NOT NULL | 密码哈希值 |
| nickname | VARCHAR(50) | NOT NULL | 用户昵称 |
| gender | VARCHAR(20) | NOT NULL | 性别 (male/female) |
| taste_style | JSON | DEFAULT '[]' | 口味偏好列表 |
| restrictions | JSON | DEFAULT '[]' | 忌口列表 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    account VARCHAR(64) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(50) NOT NULL,
    gender VARCHAR(20) NOT NULL,
    taste_style JSON,
    restrictions JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_account (account)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

> 注意：MySQL 5.7 中 JSON 类型不支持 DEFAULT 值，需要在应用层处理默认空数组。MySQL 8.0+ 支持 `DEFAULT (JSON_ARRAY())`。

### 2. recipes 表（食谱表）

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 食谱ID |
| bvid | VARCHAR(20) | UNIQUE, INDEX | B站视频BV号 |
| title | VARCHAR(255) | NOT NULL | 食谱标题 |
| cover_url | VARCHAR(500) | NOT NULL | 封面图片URL（OSS地址） |
| duration | INT | NOT NULL | 视频时长（秒） |
| preview_tags | JSON | DEFAULT '[]' | 预览标签列表 |
| added_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 添加时间 |

```sql
CREATE TABLE recipes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bvid VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    cover_url VARCHAR(500) NOT NULL,
    duration INT NOT NULL DEFAULT 0,
    preview_tags JSON,
    added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_bvid (bvid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 3. user_recipes 表（用户食谱关联表）

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT | 记录ID |
| user_id | INT | FOREIGN KEY, INDEX | 用户ID |
| recipe_id | INT | FOREIGN KEY, INDEX | 食谱ID |
| generated_recipe | JSON | DEFAULT '{}' | LLM生成的个性化食谱内容 |
| saved_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 保存时间 |

```sql
CREATE TABLE user_recipes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recipe_id INT NOT NULL,
    generated_recipe JSON,
    saved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_recipe_id (recipe_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### ER 图

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────┐
│   users     │       │   user_recipes   │       │   recipes   │
├─────────────┤       ├──────────────────┤       ├─────────────┤
│ id (PK)     │──┐    │ id (PK)          │    ┌──│ id (PK)     │
│ account     │  └───>│ user_id (FK)     │    │  │ bvid        │
│ password    │       │ recipe_id (FK)   │<───┘  │ title       │
│ nickname    │       │ generated_recipe │       │ cover_url   │
│ gender      │       │ saved_at         │       │ duration    │
│ taste_style │       └──────────────────┘       │ preview_tags│
│ restrictions│                                  │ added_at    │
│ created_at  │                                  └─────────────┘
└─────────────┘
```

---

## 二、阿里云 RDS MySQL 配置

### 1. 创建 RDS 实例

1. 登录阿里云控制台 → 云数据库 RDS → 创建实例
2. 推荐配置：
   - 数据库类型：MySQL 8.0
   - 系列：高可用版（生产环境）/ 基础版（开发测试）
   - 规格：1核2GB（开发）/ 2核4GB（生产）
   - 存储：20GB SSD（可扩展）

### 2. 配置数据库

```sql
-- 创建数据库
CREATE DATABASE bilirecipe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'bilirecipe_user'@'%' IDENTIFIED BY 'your_secure_password';

-- 授权
GRANT ALL PRIVILEGES ON bilirecipe.* TO 'bilirecipe_user'@'%';
FLUSH PRIVILEGES;
```

### 3. 修改后端配置

更新 `backend/.env` 文件：

```env
# 本地 SQLite（开发环境）
# DATABASE_URL=sqlite+aiosqlite:///./bilirecipe.db

# 阿里云 RDS MySQL（生产环境）
DATABASE_URL=mysql+aiomysql://bilirecipe_user:your_password@rm-xxx.mysql.rds.aliyuncs.com:3306/bilirecipe
```

### 4. 安装 MySQL 驱动

```bash
cd backend
pip install aiomysql
```

更新 `requirements.txt`：
```
aiomysql==0.2.0
```

---

## 三、阿里云 OSS 图片存储

### 1. 创建 OSS Bucket

1. 登录阿里云控制台 → 对象存储 OSS → 创建 Bucket
2. 配置：
   - Bucket 名称：`bilirecipe-images`
   - 地域：选择与 RDS 相同地域（减少延迟）
   - 存储类型：标准存储
   - 读写权限：公共读（图片需要公开访问）

### 2. 目录结构规划

```
bilirecipe-images/
├── recipes/           # 食谱封面图
│   ├── covers/        # 原始封面
│   └── thumbnails/    # 缩略图
├── users/             # 用户相关图片
│   └── avatars/       # 用户头像（预留）
└── static/            # 静态资源
    └── defaults/      # 默认图片
```

### 3. 后端 OSS 服务集成

安装依赖：
```bash
pip install oss2
```

创建 `backend/app/services/oss_service.py`：

```python
import oss2
from app.core.config import get_settings

settings = get_settings()

class OSSService:
    def __init__(self):
        self.auth = oss2.Auth(
            settings.OSS_ACCESS_KEY_ID,
            settings.OSS_ACCESS_KEY_SECRET
        )
        self.bucket = oss2.Bucket(
            self.auth,
            settings.OSS_ENDPOINT,
            settings.OSS_BUCKET_NAME
        )
        self.base_url = f"https://{settings.OSS_BUCKET_NAME}.{settings.OSS_ENDPOINT}"
    
    def upload_image(self, file_path: str, object_key: str) -> str:
        """上传图片到 OSS，返回访问 URL"""
        self.bucket.put_object_from_file(object_key, file_path)
        return f"{self.base_url}/{object_key}"
    
    def upload_from_url(self, source_url: str, object_key: str) -> str:
        """从 URL 下载图片并上传到 OSS"""
        import requests
        response = requests.get(source_url)
        self.bucket.put_object(object_key, response.content)
        return f"{self.base_url}/{object_key}"
    
    def delete_image(self, object_key: str):
        """删除 OSS 中的图片"""
        self.bucket.delete_object(object_key)
```

### 4. 环境变量配置

更新 `backend/.env`：

```env
# OSS Configuration
OSS_ACCESS_KEY_ID=your_access_key_id
OSS_ACCESS_KEY_SECRET=your_access_key_secret
OSS_ENDPOINT=oss-cn-hangzhou.aliyuncs.com
OSS_BUCKET_NAME=bilirecipe-images
```

更新 `backend/app/core/config.py`：

```python
class Settings(BaseSettings):
    # ... 现有配置 ...
    
    # OSS
    OSS_ACCESS_KEY_ID: str = ""
    OSS_ACCESS_KEY_SECRET: str = ""
    OSS_ENDPOINT: str = "oss-cn-hangzhou.aliyuncs.com"
    OSS_BUCKET_NAME: str = "bilirecipe-images"
```

---

## 四、图片 URL 使用方式

### 数据库存储

`recipes.cover_url` 字段存储完整的 OSS URL：
```
https://bilirecipe-images.oss-cn-hangzhou.aliyuncs.com/recipes/covers/BV1234567890.jpg
```

### 前端使用

```tsx
// 直接使用 cover_url
<img src={recipe.cover_url} alt={recipe.title} />
```

### 图片上传流程

```
1. 爬取 B站视频封面 URL
2. 调用 OSSService.upload_from_url() 上传到 OSS
3. 将返回的 OSS URL 存入 recipes.cover_url
```

---

## 五、部署检查清单

### RDS
- [ ] 创建 RDS 实例
- [ ] 配置白名单（允许后端服务器 IP）
- [ ] 创建数据库和用户
- [ ] 执行建表 SQL
- [ ] 更新后端 DATABASE_URL

### OSS
- [ ] 创建 Bucket
- [ ] 配置跨域规则（CORS）
- [ ] 创建 RAM 用户并获取 AccessKey
- [ ] 更新后端 OSS 配置
- [ ] 测试图片上传和访问

### 后端
- [ ] 安装 `aiomysql` 和 `oss2`
- [ ] 更新 `.env` 配置
- [ ] 测试数据库连接
- [ ] 测试 OSS 上传

---

## 六、本地开发 vs 生产环境

| 组件 | 本地开发 | 生产环境 |
|------|----------|----------|
| 数据库 | SQLite | 阿里云 RDS MySQL |
| 图片存储 | 本地文件/外部URL | 阿里云 OSS |
| 配置文件 | `.env` | 环境变量/配置中心 |

切换方式：修改 `backend/.env` 中的 `DATABASE_URL` 即可。
