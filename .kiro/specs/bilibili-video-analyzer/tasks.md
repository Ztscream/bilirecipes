# Implementation Plan

- [x] 1. Backend: Add video parsing API endpoint





  - [x] 1.1 Create ParseVideoRequest and ParseVideoResponse schemas in `backend/app/schemas/recipe.py`


    - Add ParseVideoRequest with url field
    - Add ParseVideoResponse with video_title, steps, ingredients, nutrition, tips
    - Add ParseErrorCode enum
    - _Requirements: 5.4, 5.5, 5.6_
  - [ ]* 1.2 Write property test for Recipe result serialization round-trip
    - **Property 7: Recipe result serialization round-trip**
    - **Validates: Requirements 5.5, 5.6**
  - [x] 1.3 Add POST /recipes/parse endpoint in `backend/app/routers/recipes.py`


    - Extract BVID from URL using BilibiliService.extract_bvid()
    - Call BilibiliService.get_video_subtitles()
    - Call LLMService.generate_recipe_steps()
    - Return structured response with video_title
    - _Requirements: 5.1, 5.2, 5.3_
  - [ ]* 1.4 Write property test for error response structure
    - **Property 6: Error response structure consistency**
    - **Validates: Requirements 5.4**

- [x] 2. Checkpoint - Ensure backend tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Frontend: Add BVID extraction utility





  - [x] 3.1 Create extractBvid function in `frontend/src/lib/utils.ts`


    - Support bilibili.com/video/BVxxxxxxxxxx format
    - Support b23.tv/BVxxxxxxxxxx short link format
    - Support standalone BVID string
    - Return null for invalid inputs
    - _Requirements: 1.2, 1.3_
  - [ ]* 3.2 Write property test for valid BVID extraction
    - **Property 1: Valid BVID extraction**
    - **Validates: Requirements 1.2**
  - [ ]* 3.3 Write property test for invalid URL rejection
    - **Property 2: Invalid URL rejection**
    - **Validates: Requirements 1.3**

- [x] 4. Frontend: Add API service function





  - [x] 4.1 Add parseVideoUrl function in `frontend/src/lib/api.ts`


    - POST to /recipes/parse with url in body
    - Handle success and error responses
    - Return ParseVideoResult type
    - _Requirements: 5.1, 5.4_

- [x] 5. Frontend: Create VideoParserModal component





  - [x] 5.1 Create VideoParserModal component in `frontend/src/components/home/VideoParserModal.tsx`


    - Implement four states: input, loading, success, error
    - Input state: URL input field with submit button
    - Loading state: spinner with status text
    - Success state: display recipe result (title, ingredients, steps, nutrition, tips)
    - Error state: error message with retry button
    - Use Design_System styling (rounded corners, warm colors, backdrop blur)
    - _Requirements: 1.1, 2.1, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4, 4.3_
  - [ ]* 5.2 Write property test for loading state prevents duplicate submissions
    - **Property 3: Loading state prevents duplicate submissions**
    - **Validates: Requirements 2.2**
  - [ ]* 5.3 Write property test for result display completeness
    - **Property 4: Result display completeness**
    - **Validates: Requirements 3.1**
  - [ ]* 5.4 Write property test for click-outside behavior
    - **Property 5: Click-outside behavior respects loading state**
    - **Validates: Requirements 4.4**

- [x] 6. Frontend: Create VideoParserButton component





  - [x] 6.1 Create VideoParserButton component in `frontend/src/components/home/VideoParserButton.tsx`


    - Use bg-gradient-warm gradient background
    - Use rounded-2xl border radius
    - Include video/play icon (SVG)
    - Add hover glow effect with glow-primary class
    - Display "视频解析" text
    - _Requirements: 4.1, 4.2, 4.5_

- [x] 7. Frontend: Integrate into HeroSection





  - [x] 7.1 Update HeroSection.tsx to include VideoParserButton and VideoParserModal


    - Add button next to the typewriter text area
    - Manage modal open/close state
    - Position button appropriately in the hero layout
    - _Requirements: 4.1_
  - [x] 7.2 Export new components from `frontend/src/components/home/index.ts`


    - Add VideoParserButton export
    - Add VideoParserModal export
    - _Requirements: 4.1_

- [x] 8. Final Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.
