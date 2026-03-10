# Implementation Plan

- [x] 1. Set up project structure and constants



  - [x] 1.1 Create crawler module directory structure


    - Create `backend/app/services/crawler/` directory
    - Create `__init__.py`, `constants.py`, `models.py` files
    - _Requirements: 4.6, 7.1-7.5_

  - [x] 1.2 Define tag taxonomy constants

    - Implement TAG_TAXONOMY dict with all 9 categories
    - Implement ALL_VALID_TAGS set for validation
    - Implement DEFAULT_KEYWORDS list
    - _Requirements: 4.6, 7.1-7.5_
  - [ ]* 1.3 Write property test for tag taxonomy validity
    - **Property 8: Tag Taxonomy Validity**
    - **Validates: Requirements 4.6**

- [x] 2. Implement data models





  - [x] 2.1 Create VideoSearchResult dataclass

    - Fields: bvid, title, description, cover_url, duration, view_count, like_count, uploader_name, uploader_mid
    - _Requirements: 1.2_
  - [x] 2.2 Create ProcessedRecipe dataclass

    - Fields: bvid, title, cover_url, duration, preview_tags
    - _Requirements: 5.2_

  - [x] 2.3 Create CrawlerConfig, CrawlerReport, CrawlerState dataclasses
    - Config: batch_size, pages_per_keyword, request_delay, dry_run, checkpoint_file
    - Report: total_processed, successful, failed, skipped_duplicates, keywords_processed, duration_seconds, errors
    - State: current_keyword_index, current_page, processed_bvids, report
    - _Requirements: 6.1, 6.3, 6.6_
  - [ ]* 2.4 Write property test for report accuracy
    - **Property 13: Summary Report Accuracy**
    - **Validates: Requirements 6.3**

- [x] 3. Implement BilibiliSearchService





  - [x] 3.1 Extend BilibiliService with search capability


    - Add SEARCH_API endpoint constant
    - Implement `search_videos(keyword, page, page_size)` method
    - Parse search results into VideoSearchResult list
    - _Requirements: 1.1, 1.2, 1.7_
  - [ ]* 3.2 Write property test for search result extraction
    - **Property 1: Search Result Extraction Completeness**
    - **Validates: Requirements 1.2**
  - [x] 3.3 Implement retry logic with exponential backoff


    - Max 3 retries with exponential delay
    - Handle rate limiting (429) and timeout errors
    - _Requirements: 1.8_
  - [ ]* 3.4 Write property test for retry behavior
    - **Property 4: Retry Behavior on Error**
    - **Validates: Requirements 1.8**

- [x] 4. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement TagGeneratorService





  - [x] 5.1 Create TagGeneratorService class


    - Initialize with LLMService and TAG_TAXONOMY
    - Implement `generate_tags(title, description, subtitle_text, duration)` method
    - Build LLM prompt for tag generation
    - _Requirements: 4.1, 4.2, 4.4_
  - [x] 5.2 Implement duration to time tag mapping


    - <= 900s → "15分钟内"
    - 901-1800s → "30分钟内"
    - 1801-3600s → "1小时内"
    - > 3600s → "1小时以上"
    - _Requirements: 4.3_
  - [ ]* 5.3 Write property test for duration mapping
    - **Property 10: Duration to Time Tag Mapping**
    - **Validates: Requirements 4.3**

  - [x] 5.4 Implement tag validation and filtering

    - Filter tags against ALL_VALID_TAGS
    - Ensure tag count is between 4 and 8
    - _Requirements: 4.6, 4.7_
  - [ ]* 5.5 Write property test for tag count constraint
    - **Property 9: Tag Count Constraint**
    - **Validates: Requirements 4.7**

- [x] 6. Implement TitleGeneratorService





  - [x] 6.1 Create TitleGeneratorService class


    - Initialize with LLMService
    - Implement `generate_title(original_title, description, subtitle_text)` method
    - Build LLM prompt for catchy title generation
    - _Requirements: 2.1, 2.2_
  - [x] 6.2 Implement title truncation and fallback


    - Truncate to MAX_TITLE_LENGTH (30 chars)
    - Fall back to original title on LLM failure
    - _Requirements: 2.2, 2.5_
  - [ ]* 6.3 Write property test for title length constraint
    - **Property 5: Title Length Constraint**
    - **Validates: Requirements 2.2**
  - [ ]* 6.4 Write property test for title fallback
    - **Property 6: Title Fallback on LLM Failure**
    - **Validates: Requirements 2.5**

- [x] 7. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement ProgressTracker






  - [x] 8.1 Create ProgressTracker class

    - Implement `save_checkpoint(state)` method
    - Implement `load_checkpoint()` method
    - Implement `clear_checkpoint()` method
    - Use JSON file for persistence
    - _Requirements: 6.6_
  - [ ]* 8.2 Write unit tests for checkpoint round trip
    - Test save and load produce equivalent state
    - Test clear removes checkpoint file

- [x] 9. Implement CrawlerService



  - [x] 9.1 Create CrawlerService class


    - Initialize with all dependencies (BilibiliSearchService, TagGeneratorService, TitleGeneratorService, OSSService, db_pool, config)
    - Implement `run(keywords)` main method
    - _Requirements: 1.1, 6.1_
  - [x] 9.2 Implement video processing pipeline

    - Check for duplicates in database
    - Fetch video details and subtitles
    - Generate title and tags
    - Upload cover to OSS
    - _Requirements: 1.3, 1.4, 2.1, 3.1, 3.2, 4.1_
  - [ ]* 9.3 Write property test for duplicate detection
    - **Property 2: Duplicate Detection**
    - **Validates: Requirements 1.4**

  - [x] 9.4 Implement batch size limiting
    - Limit videos processed per keyword to batch_size
    - _Requirements: 1.5_
  - [ ]* 9.5 Write property test for batch size limiting
    - **Property 3: Batch Size Limiting**
    - **Validates: Requirements 1.5**

  - [x] 9.6 Implement rate limiting
    - Add configurable delay between requests
    - _Requirements: 6.4_
  - [ ]* 9.7 Write property test for rate limiting
    - **Property 15: Rate Limiting**
    - **Validates: Requirements 6.4**

  - [x] 9.8 Implement dry-run mode

    - Skip database writes when dry_run=True
    - _Requirements: 6.5_
  - [ ]* 9.9 Write property test for dry-run mode
    - **Property 14: Dry Run No Side Effects**
    - **Validates: Requirements 6.5**

- [x] 10. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Implement database operations





  - [x] 11.1 Implement recipe existence check


    - Query by bvid to check if recipe exists
    - _Requirements: 1.4_
  - [x] 11.2 Implement recipe insertion


    - Insert ProcessedRecipe to recipes table
    - Handle unique constraint violations
    - _Requirements: 5.1, 5.2, 5.3_
  - [ ]* 11.3 Write property test for record completeness
    - **Property 11: Database Record Completeness**
    - **Validates: Requirements 5.2**
  - [ ]* 11.4 Write property test for BVID uniqueness
    - **Property 12: BVID Uniqueness**
    - **Validates: Requirements 5.3**

- [x] 12. Implement cover image handling






  - [x] 12.1 Implement cover download from Bilibili

    - Download image from cover_url
    - Handle download errors gracefully
    - _Requirements: 3.1, 3.4_
  - [x] 12.2 Implement cover upload to OSS


    - Upload downloaded image to OSS
    - Return OSS URL
    - _Requirements: 3.2_
  - [ ]* 12.3 Write property test for cover upload round trip
    - **Property 7: Cover Upload Round Trip**
    - **Validates: Requirements 3.1, 3.2**

- [x] 13. Implement CLI interface





  - [x] 13.1 Create CLI script with argparse


    - Implement argument parsing for all config options
    - Support --keywords, --batch-size, --pages, --delay, --dry-run, --resume
    - _Requirements: 6.1_
  - [x] 13.2 Implement progress logging


    - Log each video processing status
    - Log summary report on completion
    - _Requirements: 6.2, 6.3_
  - [x] 13.3 Implement resume from checkpoint


    - Load checkpoint if --resume flag is set
    - Continue from saved state
    - _Requirements: 6.6_

- [ ] 14. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

