# Implementation Plan

- [-] 1. Project Setup and Infrastructure







  - [x] 1.1 Initialize Next.js 15 project with App Router and TypeScript









    - Create project with `create-next-app`
    - Configure TypeScript, ESLint, Prettier
    - Set up Tailwind CSS and shadcn/ui
    - _Requirements: 9.1-9.4_
  - [x] 1.2 Initialize FastAPI backend project








    - Create project structure with routers, services, models directories
    - Configure SQLAlchemy with SQLite for development
    - Set up Pydantic schemas for request/response validation
    - _Requirements: 7.1-7.3, 8.1-8.4_
  - [x] 1.3 Set up Lenis and GSAP integration





    - Install @studio-freight/lenis and gsap packages
    - Create LenisProvider context with lerp 0.07 configuration
    - Configure GSAP ScrollTrigger synchronization
    - _Requirements: 10.1-10.4_

- [x] 2. Database Models and API Response Format





  - [x] 2.1 Implement database models (User, Recipe, UserRecipe)


    - Create SQLAlchemy models with JSON fields for preferences
    - Implement password hashing utility
    - Set up database migrations
    - _Requirements: 8.1-8.3_
  - [ ]* 2.2 Write property test for API response format
    - **Property 10: API Success Response Format**
    - **Property 11: API Validation Error Response Format**
    - **Property 12: API Server Error Response Format**
    - **Validates: Requirements 7.1, 7.2, 7.3**
  - [x] 2.3 Implement unified API response wrapper


    - Create success_response and error_response functions
    - Define error code constants (1001-1999, 5000-5999)
    - _Requirements: 7.1-7.3_

- [x] 3. Authentication System





  - [x] 3.1 Implement password validation service


    - Create validate_password function (8+ chars, letters + numbers)
    - _Requirements: 1.2_
  - [ ]* 3.2 Write property test for password validation
    - **Property 1: Password Validation Rejects Weak Passwords**
    - **Validates: Requirements 1.2**
  - [x] 3.3 Implement user registration API


    - POST /auth/register endpoint
    - Store user with hashed password, preferences as JSON
    - Handle duplicate account detection
    - _Requirements: 1.1, 1.6, 1.7, 8.1_
  - [ ]* 3.4 Write property test for duplicate account detection
    - **Property 2: Duplicate Account Detection**
    - **Validates: Requirements 1.7**
  - [ ]* 3.5 Write property test for user data persistence
    - **Property 13: User Data Persistence Round-Trip**
    - **Validates: Requirements 8.1**
  - [x] 3.6 Implement user login API

    - POST /auth/login endpoint
    - Validate credentials and return JWT token
    - _Requirements: 2.1, 2.2_
  - [ ]* 3.7 Write property tests for authentication
    - **Property 3: Valid Credentials Authentication**
    - **Property 4: Invalid Credentials Rejection**
    - **Validates: Requirements 2.1, 2.2**
  - [x] 3.8 Implement session management middleware


    - JWT token validation middleware
    - Token refresh mechanism
    - _Requirements: 2.4_
  - [ ]* 3.9 Write property test for session persistence
    - **Property 5: Session Persistence**
    - **Validates: Requirements 2.4**

- [x] 4. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Recipe Data Management





  - [x] 5.1 Implement recipe CRUD service


    - Create, read recipes with bvid uniqueness
    - Store preview_tags as JSON array
    - _Requirements: 8.2_
  - [ ]* 5.2 Write property test for recipe data persistence
    - **Property 14: Recipe Data Persistence Round-Trip**
    - **Validates: Requirements 8.2**
  - [x] 5.3 Implement recipe list API with search


    - GET /recipes endpoint with keyword search
    - Search in title and tags
    - Pagination support
    - _Requirements: 4.1_
  - [ ]* 5.4 Write property test for search functionality
    - **Property 6: Search Returns Matching Results**
    - **Validates: Requirements 4.1**
  - [x] 5.5 Implement recipe filtering


    - Filter by time, difficulty, ingredient, other tags
    - _Requirements: 4.3_
  - [ ]* 5.6 Write property test for filter functionality
    - **Property 7: Filter Returns Correct Subset**
    - **Validates: Requirements 4.3**
  - [x] 5.7 Implement recipe detail API


    - GET /recipes/{id} endpoint
    - _Requirements: 5.1_

- [x] 6. User Recipe History





  - [x] 6.1 Implement save generated recipe API


    - POST /users/me/recipes endpoint
    - Store user_id, recipe_id, generated_recipe JSON
    - _Requirements: 5.5, 8.3_
  - [ ]* 6.2 Write property test for user recipe persistence
    - **Property 15: User Recipe Relationship Persistence**
    - **Validates: Requirements 8.3**

  - [x] 6.3 Implement user recipe history API

    - GET /users/me/recipes endpoint
    - Order by saved_at descending
    - _Requirements: 6.4, 8.4_
  - [ ]* 6.4 Write property test for recipe ordering
    - **Property 16: User Recipes Ordering**
    - **Validates: Requirements 8.4**

- [x] 7. Tag Matching Service






  - [x] 7.1 Implement tag matching utility

    - Compare recipe preview_tags with user taste_style
    - Return matched tags array
    - _Requirements: 5.2_
  - [ ]* 7.2 Write property test for tag matching
    - **Property 8: Tag Matching Identifies User Preferences**
    - **Validates: Requirements 5.2**

- [x] 8. Checkpoint - Ensure all backend tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Frontend Authentication Pages
  - [x] 9.1 Create onboarding page layout with step navigation
    - Multi-step form with progress indicator
    - Blur background with food image
    - _Requirements: 1.1-1.6_
  - [x] 9.2 Implement phone number input step
    - Phone validation, verification code button
    - _Requirements: 1.1_
  - [x] 9.3 Implement password and nickname step
    - Password strength indicator
    - Random food-themed nickname default
    - _Requirements: 1.2, 1.3_
  - [x] 9.4 Implement gender selection step
    - Two large cards (男/女)
    - Card selection animation
    - _Requirements: 1.3, 1.4_
  - [x] 9.5 Implement taste style selection step
    - 12 cuisine style cards with images
    - Multi-select with floating selected tags
    - _Requirements: 1.4, 1.5_
  - [x] 9.6 Implement restriction selection step
    - Restriction cards with warning icons
    - _Requirements: 1.5_
  - [x] 9.7 Implement completion animation step
    - Lottie chef animation
    - Auto-redirect to home page
    - _Requirements: 1.6_
  - [x] 9.8 Create login page

    - Phone and password inputs
    - Error handling for invalid credentials
    - _Requirements: 2.1, 2.2_

- [x] 10. Frontend Home Page





  - [x] 10.1 Create home page layout with sections


    - Hero, stacked cards, masonry grid sections
    - _Requirements: 3.1_
  - [x] 10.2 Implement Hero section with GSAP animation


    - Full-screen blur background (20px initial)
    - "HELLO" title Z-axis scale animation
    - Blur reduction to 5px over 1.5s
    - _Requirements: 12.1-12.4_

  - [x] 10.3 Implement stacked cards section

    - 3 featured cards at 90vh height
    - Pin and yPercent animation on scroll out
    - Image parallax at 70% text speed
    - _Requirements: 3.2, 13.1, 13.3, 15.1_
  - [x] 10.4 Implement masonry grid section


    - 2-3 column responsive layout
    - Blur-to-clear card entry animation
    - Infinite scroll loading
    - _Requirements: 3.3, 3.4, 13.2, 13.4, 15.2_


  - [x] 10.5 Implement reduced-motion support
    - Detect prefers-reduced-motion
    - Disable/minimize animations when enabled
    - _Requirements: 3.5_

- [x] 11. Frontend Search Page





  - [x] 11.1 Create search page layout


    - Fixed search bar with pre-filled keyword
    - Filter bar with 4 dropdown buttons
    - _Requirements: 4.1, 4.2_

  - [x] 11.2 Implement filter dropdowns

    - Time, difficulty, ingredient, other filters
    - Panel animation on expand
    - Reset and apply buttons
    - _Requirements: 4.2, 4.3, 4.4_


  - [x] 11.3 Implement search results list





    - Recipe cards with blur reveal animation
    - Active filter tags display
    - Empty state with suggestions
    - _Requirements: 4.1, 4.3, 4.5_

- [x] 12. Frontend Recipe Detail Page





  - [x] 12.1 Create recipe detail page layout


    - Full-screen cover image
    - Title and preview tags section
    - _Requirements: 5.1_

  - [x] 12.2 Implement tag highlighting

    - Orange highlight for matched preference tags
    - Checkmark icon on matched tags
    - _Requirements: 5.2_


  - [x] 12.3 Implement step generation UI
    - "生成详细步骤" button
    - Loading overlay with chef animation
    - Progress message

    - _Requirements: 5.3_
  - [x] 12.4 Implement generated steps display

    - Numbered step cards with time ranges
    - Blur reveal animation
    - Save button
    - _Requirements: 5.4, 5.5_
  - [x] 12.5 Implement error handling UI


    - Error message display
    - Retry button
    - _Requirements: 5.6_

- [x] 13. Frontend Profile Page




  - [x] 13.1 Create profile page layout


    - Avatar, nickname, masked contact info
    - Settings list with arrows
    - _Requirements: 6.1_
  - [x] 13.2 Implement preference settings modal

    - Display and edit taste_style
    - _Requirements: 6.2_

  - [x] 13.3 Implement restriction settings modal
    - Display and edit restrictions

    - _Requirements: 6.3_
  - [x] 13.4 Implement recipe history grid
    - Saved recipes with count

    - Grid layout with blur reveal
    - _Requirements: 6.4_
  - [x] 13.5 Implement logout flow
    - Confirmation dialog
    - Session clear and redirect
    - _Requirements: 6.5, 6.6_

- [x] 14. Auto-Flow Mode



  - [x] 14.1 Implement auto-flow toggle


    - Keyboard shortcut or button trigger
    - 40px/s constant scroll speed
    - _Requirements: 11.1_

  - [x] 14.2 Implement auto-flow indicator

    - Visible indicator when active
    - _Requirements: 11.2_


  - [x] 14.3 Implement manual scroll pause

    - Pause on user scroll
    - Resume after 2s inactivity
    - _Requirements: 11.3, 11.4_

- [x] 15. Theme and Color System





  - [x] 15.1 Implement light/dark mode CSS variables


    - Light: #FAF9F7 bg, #333333 text, #FF6B35 accent
    - Dark: #121212 bg, #FFFFFF text, #FF8A65 accent
    - _Requirements: 9.1, 9.2, 14.1, 14.2_

  - [x] 15.2 Implement system preference detection
    - prefers-color-scheme media query
    - 300ms color transition

    - _Requirements: 14.1, 14.2, 14.4_
  - [x] 15.3 Implement image overlay for contrast

    - Gradient overlay on text-over-image
    - WCAG AA compliance
    - _Requirements: 14.3_

- [x] 16. LLM Integration (Backend)





  - [x] 16.1 Implement Bilibili subtitle fetcher


    - Async fetch video info and subtitle URL
    - Parse subtitle JSON
    - _Requirements: 5.3, 5.4_

  - [x] 16.2 Implement LLM proxy service

    - HTTP client to Qwen API
    - Prompt construction with user preferences
    - Response parsing
    - _Requirements: 5.3, 5.4_

  - [x] 16.3 Implement recipe generation endpoint

    - POST /recipes/{id}/generate
    - Combine subtitle + preferences + LLM
    - Error handling with retry
    - _Requirements: 5.3, 5.4, 5.6_

- [ ] 17. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
