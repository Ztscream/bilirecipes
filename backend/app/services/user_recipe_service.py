"""User recipe service for managing saved generated recipes."""

from typing import List, Optional, Dict
from datetime import datetime
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.user_recipe import UserRecipe
from app.models.recipe import Recipe
from app.models.user import User


class UserRecipeService:
    """Service class for user recipe operations."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def save_generated_recipe(
        self,
        user_id: int,
        recipe_id: int,
        generated_recipe: Dict,
    ) -> tuple[Optional[UserRecipe], Optional[str]]:
        """Save a generated recipe to user's history.
        
        Args:
            user_id: The user's ID
            recipe_id: The recipe's ID
            generated_recipe: The generated recipe data (steps, nutrition, tips)
            
        Returns:
            Tuple of (UserRecipe, None) on success, or (None, error_message) on failure
            
        **Feature: bilirecipe-web, Property 15: User Recipe Relationship Persistence**
        _Requirements: 5.5, 8.3_
        """
        # Verify recipe exists
        recipe_result = await self.db.execute(
            select(Recipe).where(Recipe.id == recipe_id)
        )
        recipe = recipe_result.scalar_one_or_none()
        if not recipe:
            return None, "食谱不存在"
        
        # Create user recipe relationship
        user_recipe = UserRecipe(
            user_id=user_id,
            recipe_id=recipe_id,
            generated_recipe=generated_recipe,
            saved_at=datetime.utcnow(),
        )
        
        self.db.add(user_recipe)
        await self.db.commit()
        await self.db.refresh(user_recipe)
        
        return user_recipe, None

    async def get_user_recipes(
        self,
        user_id: int,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[List[Dict], int]:
        """Get user's saved recipes ordered by saved_at descending.
        
        Args:
            user_id: The user's ID
            page: Page number (1-indexed)
            limit: Items per page
            
        Returns:
            Tuple of (list of saved recipes with recipe details, total count)
            
        **Feature: bilirecipe-web, Property 16: User Recipes Ordering**
        _Requirements: 6.4, 8.4_
        """
        # Count total
        count_query = select(UserRecipe).where(UserRecipe.user_id == user_id)
        count_result = await self.db.execute(count_query)
        total = len(count_result.scalars().all())
        
        # Get paginated results ordered by saved_at descending
        offset = (page - 1) * limit
        query = (
            select(UserRecipe)
            .options(selectinload(UserRecipe.recipe))
            .where(UserRecipe.user_id == user_id)
            .order_by(desc(UserRecipe.saved_at))
            .offset(offset)
            .limit(limit)
        )
        
        result = await self.db.execute(query)
        user_recipes = result.scalars().all()
        
        # Transform to response format
        recipes_data = []
        for ur in user_recipes:
            recipe = ur.recipe
            recipes_data.append({
                "id": ur.id,
                "recipe_id": ur.recipe_id,
                "title": recipe.title if recipe else "",
                "cover_url": recipe.cover_url if recipe else "",
                "generated_recipe": ur.generated_recipe,
                "saved_at": ur.saved_at,
            })
        
        return recipes_data, total
    
    async def get_user_recipe_by_id(
        self,
        user_id: int,
        user_recipe_id: int,
    ) -> Optional[UserRecipe]:
        """Get a specific saved recipe by ID.
        
        Args:
            user_id: The user's ID
            user_recipe_id: The user recipe ID
            
        Returns:
            UserRecipe instance or None if not found
        """
        result = await self.db.execute(
            select(UserRecipe)
            .options(selectinload(UserRecipe.recipe))
            .where(
                UserRecipe.id == user_recipe_id,
                UserRecipe.user_id == user_id
            )
        )
        return result.scalar_one_or_none()
