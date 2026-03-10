"""Recipe service for CRUD operations."""

from typing import List, Optional
from sqlalchemy import select, or_, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.recipe import Recipe
from app.schemas.recipe import RecipeCreate


class RecipeService:
    """Service class for recipe operations."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create_recipe(self, recipe_data: RecipeCreate) -> Recipe:
        """Create a new recipe.
        
        Args:
            recipe_data: Recipe creation data
            
        Returns:
            Created Recipe instance
            
        Raises:
            ValueError: If bvid already exists
        """
        # Check for duplicate bvid
        existing = await self.get_recipe_by_bvid(recipe_data.bvid)
        if existing:
            raise ValueError(f"Recipe with bvid '{recipe_data.bvid}' already exists")
        
        recipe = Recipe(
            bvid=recipe_data.bvid,
            title=recipe_data.title,
            cover_url=recipe_data.cover_url,
            duration=recipe_data.duration,
            preview_tags=recipe_data.preview_tags,
        )
        
        self.db.add(recipe)
        await self.db.commit()
        await self.db.refresh(recipe)
        return recipe

    async def get_recipe_by_id(self, recipe_id: int) -> Optional[Recipe]:
        """Get a recipe by ID.
        
        Args:
            recipe_id: Recipe ID
            
        Returns:
            Recipe instance or None if not found
        """
        result = await self.db.execute(
            select(Recipe).where(Recipe.id == recipe_id)
        )
        return result.scalar_one_or_none()
    
    async def get_recipe_by_bvid(self, bvid: str) -> Optional[Recipe]:
        """Get a recipe by Bilibili video ID.
        
        Args:
            bvid: Bilibili video ID
            
        Returns:
            Recipe instance or None if not found
        """
        result = await self.db.execute(
            select(Recipe).where(Recipe.bvid == bvid)
        )
        return result.scalar_one_or_none()
    
    async def list_recipes(
        self,
        keyword: Optional[str] = None,
        tag_groups: Optional[List[List[str]]] = None,
        page: int = 1,
        limit: int = 20,
        random_order: bool = False,
    ) -> tuple[List[Recipe], int, bool]:
        """List recipes with optional search and filtering.
        
        Args:
            keyword: Search keyword for title and tags
            tag_groups: List of tag groups. Within each group, tags are OR'd (union).
                       Between groups, results are AND'd (intersection).
            page: Page number (1-indexed)
            limit: Items per page
            random_order: If True, return recipes in random order
            
        Returns:
            Tuple of (recipes list, total count, has_more flag)
        """
        from sqlalchemy import String, and_
        
        query = select(Recipe)
        count_query = select(func.count(Recipe.id))
        
        # Apply keyword search (title or tags)
        # Cast JSON to String for SQLite compatibility
        if keyword:
            keyword_filter = or_(
                Recipe.title.ilike(f"%{keyword}%"),
                Recipe.preview_tags.cast(String).contains(keyword)
            )
            query = query.where(keyword_filter)
            count_query = count_query.where(keyword_filter)
        
        # Apply tag group filtering
        # Within each group: OR (union) - e.g., "川菜" OR "日料"
        # Between groups: AND (intersection) - e.g., (川菜 OR 日料) AND (简单 OR 中等)
        if tag_groups:
            for group in tag_groups:
                if group:
                    # Create OR condition for tags within the same group
                    group_conditions = [
                        Recipe.preview_tags.cast(String).contains(tag)
                        for tag in group
                    ]
                    group_filter = or_(*group_conditions)
                    query = query.where(group_filter)
                    count_query = count_query.where(group_filter)
        
        # Get total count
        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0
        
        # Apply pagination and ordering
        offset = (page - 1) * limit
        if random_order:
            query = query.order_by(func.random()).offset(offset).limit(limit)
        else:
            query = query.order_by(Recipe.added_at.desc()).offset(offset).limit(limit)
        
        result = await self.db.execute(query)
        recipes = list(result.scalars().all())
        
        has_more = (page * limit) < total
        
        return recipes, total, has_more
    
    async def update_recipe(
        self,
        recipe_id: int,
        **kwargs
    ) -> Optional[Recipe]:
        """Update a recipe.
        
        Args:
            recipe_id: Recipe ID
            **kwargs: Fields to update
            
        Returns:
            Updated Recipe instance or None if not found
        """
        recipe = await self.get_recipe_by_id(recipe_id)
        if not recipe:
            return None
        
        for key, value in kwargs.items():
            if hasattr(recipe, key) and key not in ('id', 'bvid', 'added_at'):
                setattr(recipe, key, value)
        
        await self.db.commit()
        await self.db.refresh(recipe)
        return recipe
    
    async def delete_recipe(self, recipe_id: int) -> bool:
        """Delete a recipe.
        
        Args:
            recipe_id: Recipe ID
            
        Returns:
            True if deleted, False if not found
        """
        recipe = await self.get_recipe_by_id(recipe_id)
        if not recipe:
            return False
        
        await self.db.delete(recipe)
        await self.db.commit()
        return True
