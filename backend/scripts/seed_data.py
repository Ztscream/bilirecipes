"""
Seed script to upload static recipe data to OSS and RDS.
Run with: python -m scripts.seed_data
"""

import asyncio
import json
import oss2
import httpx
import uuid
from datetime import datetime

import aiomysql

import os

# Configuration from environment variables
OSS_ACCESS_KEY_ID = os.getenv("OSS_ACCESS_KEY_ID", "your_oss_access_key_id")
OSS_ACCESS_KEY_SECRET = os.getenv("OSS_ACCESS_KEY_SECRET", "your_oss_access_key_secret")
OSS_ENDPOINT = os.getenv("OSS_ENDPOINT", "oss-cn-nanjing.aliyuncs.com")
OSS_BUCKET_NAME = os.getenv("OSS_BUCKET_NAME", "zts1101")

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", 3306))
DB_USER = os.getenv("DB_USER", "zts")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "bilirecipes")

# Static recipe data from frontend
FEATURED_RECIPES = [
    {
        "bvid": "BV1featured01",
        "title": "经典红烧肉",
        "original_url": "https://images.unsplash.com/photo-1623689046286-01c0c1e93d1e?w=1200&q=80",
        "duration": 2700,  # 45 minutes
        "preview_tags": ["中式", "家常菜", "45分钟"],
    },
    {
        "bvid": "BV1featured02",
        "title": "意式奶油培根面",
        "original_url": "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=1200&q=80",
        "duration": 1200,  # 20 minutes
        "preview_tags": ["西式", "意大利", "20分钟"],
    },
    {
        "bvid": "BV1featured03",
        "title": "日式抹茶蛋糕",
        "original_url": "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=1200&q=80",
        "duration": 3600,  # 60 minutes
        "preview_tags": ["日式", "甜点", "60分钟"],
    },
]

GRID_RECIPES = [
    {
        "bvid": "BV1grid001",
        "title": "蒜蓉西兰花",
        "original_url": "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=600&q=80",
        "duration": 900,  # 15 minutes
        "preview_tags": ["素食", "简单"],
    },
    {
        "bvid": "BV1grid002",
        "title": "番茄炒蛋",
        "original_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80",
        "duration": 600,  # 10 minutes
        "preview_tags": ["家常", "快手"],
    },
    {
        "bvid": "BV1grid003",
        "title": "宫保鸡丁",
        "original_url": "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600&q=80",
        "duration": 1800,  # 30 minutes
        "preview_tags": ["川菜", "中等"],
    },
    {
        "bvid": "BV1grid004",
        "title": "清蒸鲈鱼",
        "original_url": "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&q=80",
        "duration": 1500,  # 25 minutes
        "preview_tags": ["粤菜", "海鲜"],
    },
    {
        "bvid": "BV1grid005",
        "title": "麻婆豆腐",
        "original_url": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&q=80",
        "duration": 1200,  # 20 minutes
        "preview_tags": ["川菜", "素食"],
    },
    {
        "bvid": "BV1grid006",
        "title": "糖醋排骨",
        "original_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80",
        "duration": 2700,  # 45 minutes
        "preview_tags": ["家常", "肉类"],
    },
    {
        "bvid": "BV1grid007",
        "title": "蛋炒饭",
        "original_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80",
        "duration": 600,  # 10 minutes
        "preview_tags": ["快手", "主食"],
    },
    {
        "bvid": "BV1grid008",
        "title": "红烧茄子",
        "original_url": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80",
        "duration": 1200,  # 20 minutes
        "preview_tags": ["素食", "家常"],
    },
]

ALL_RECIPES = FEATURED_RECIPES + GRID_RECIPES


def upload_image_to_oss(source_url: str, folder: str = "recipes/covers") -> str | None:
    """Download image from URL and upload to OSS."""
    try:
        print(f"  Downloading: {source_url[:60]}...")
        response = httpx.get(source_url, timeout=30, follow_redirects=True)
        response.raise_for_status()
        
        content_type = response.headers.get("content-type", "image/jpeg")
        ext = "jpg"
        if "png" in content_type:
            ext = "png"
        elif "webp" in content_type:
            ext = "webp"
        
        filename = f"{uuid.uuid4().hex}.{ext}"
        object_key = f"{folder}/{filename}"
        
        auth = oss2.Auth(OSS_ACCESS_KEY_ID, OSS_ACCESS_KEY_SECRET)
        bucket = oss2.Bucket(auth, OSS_ENDPOINT, OSS_BUCKET_NAME)
        
        print(f"  Uploading to OSS: {object_key}")
        bucket.put_object(object_key, response.content, headers={"Content-Type": content_type})
        
        oss_url = f"https://{OSS_BUCKET_NAME}.{OSS_ENDPOINT}/{object_key}"
        print(f"  ✅ Uploaded: {oss_url}")
        return oss_url
    except Exception as e:
        print(f"  ❌ Failed: {e}")
        return None


async def insert_recipe_to_db(pool, recipe: dict, cover_url: str):
    """Insert recipe into database."""
    async with pool.acquire() as conn:
        async with conn.cursor() as cursor:
            # Check if recipe already exists
            await cursor.execute(
                "SELECT id FROM recipes WHERE bvid = %s",
                (recipe["bvid"],)
            )
            existing = await cursor.fetchone()
            
            if existing:
                print(f"  ⏭️  Recipe already exists: {recipe['title']}")
                return existing[0]
            
            # Insert new recipe
            tags_json = json.dumps(recipe["preview_tags"], ensure_ascii=False)
            await cursor.execute(
                """
                INSERT INTO recipes (bvid, title, cover_url, duration, preview_tags, added_at)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (
                    recipe["bvid"],
                    recipe["title"],
                    cover_url,
                    recipe["duration"],
                    tags_json,
                    datetime.utcnow(),
                )
            )
            await conn.commit()
            recipe_id = cursor.lastrowid
            print(f"  ✅ Inserted recipe ID {recipe_id}: {recipe['title']}")
            return recipe_id


async def main():
    print("=" * 60)
    print("BiliRecipe Data Seeding Script")
    print("=" * 60)
    
    # Create database connection pool
    print("\n📦 Connecting to database...")
    pool = await aiomysql.create_pool(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        db=DB_NAME,
        charset="utf8mb4",
        autocommit=False,
    )
    print("✅ Database connected")
    
    print(f"\n📤 Processing {len(ALL_RECIPES)} recipes...\n")
    
    success_count = 0
    for i, recipe in enumerate(ALL_RECIPES, 1):
        print(f"[{i}/{len(ALL_RECIPES)}] {recipe['title']}")
        
        # Upload image to OSS
        oss_url = upload_image_to_oss(recipe["original_url"])
        
        if oss_url:
            # Insert to database
            await insert_recipe_to_db(pool, recipe, oss_url)
            success_count += 1
        else:
            print(f"  ⚠️  Skipping database insert due to OSS upload failure")
        
        print()
    
    pool.close()
    await pool.wait_closed()
    
    print("=" * 60)
    print(f"✅ Completed! {success_count}/{len(ALL_RECIPES)} recipes processed")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())
