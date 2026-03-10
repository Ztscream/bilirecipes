# Implementation Plan

- [x] 1. Update User model and database schema





  - [x] 1.1 Add avatar_url field to User model


    - Add `avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)` to User model
    - Update UserResponse schema to include avatar_url field
    - _Requirements: 6.3_
  - [ ]* 1.2 Write property test for phone masking
    - **Property 3: Phone Number Masking**
    - **Validates: Requirements 2.3**

- [x] 2. Implement backend avatar upload functionality





  - [x] 2.1 Create avatar upload endpoint


    - Add POST /users/avatar endpoint to users router
    - Implement file validation (type and size)
    - Upload to OSS under "users/avatars" folder with UUID filename
    - Update user's avatar_url in database
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 2.2 Create avatar delete/reset endpoint
    - Add DELETE /users/avatar endpoint
    - Delete existing avatar from OSS if exists
    - Set user's avatar_url to null
    - _Requirements: 4.4, 6.4_
  - [ ]* 2.3 Write property tests for file validation
    - **Property 2: File Validation**
    - **Validates: Requirements 1.4, 1.5**
  - [ ]* 2.4 Write property tests for avatar storage
    - **Property 11: Avatar Storage Path and URL Format**
    - **Property 12: Avatar Filename Uniqueness**
    - **Validates: Requirements 6.1, 6.2, 6.3**

- [x] 3. Implement backend phone update functionality





  - [x] 3.1 Create phone update endpoint


    - Add PUT /users/phone endpoint to users router
    - Validate phone number format
    - Check for duplicate phone numbers
    - Update user's account field in database
    - _Requirements: 3.1, 3.3, 3.4_
  - [ ]* 3.2 Write property tests for phone validation and update
    - **Property 4: Phone Number Validation**
    - **Property 5: Phone Update Persistence**
    - **Property 6: Duplicate Phone Detection**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4**

- [x] 4. Implement backend password change functionality





  - [x] 4.1 Create password change endpoint


    - Add PUT /users/password endpoint to users router
    - Verify current password against stored hash
    - Validate new password format
    - Update password hash in database
    - _Requirements: 5.1, 5.2, 5.4_
  - [ ]* 4.2 Write property tests for password functionality
    - **Property 8: Password Verification**
    - **Property 9: Password Validation**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**

- [x] 5. Checkpoint - Backend tests





  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Create frontend AvatarUpload component






  - [x] 6.1 Implement AvatarUpload component

    - Create reusable component at frontend/src/components/ui/AvatarUpload.tsx
    - Support file picker, preview, and default gender icon display
    - Implement client-side file validation
    - Add hint text for optional upload
    - _Requirements: 1.1, 1.2, 1.3, 1.6, 1.7_
  - [ ]* 6.2 Write property tests for frontend file validation
    - **Property 2: File Validation (frontend)**
    - **Validates: Requirements 1.4, 1.5**

- [x] 7. Integrate avatar upload into GenderStep





  - [x] 7.1 Modify GenderStep component


    - Add AvatarUpload component above gender selection
    - Update OnboardingData interface to include avatarFile
    - Pass avatar file to registration API
    - _Requirements: 1.1, 1.2, 1.7_
  - [x] 7.2 Update registration flow to handle avatar


    - Modify onboarding page to upload avatar after registration
    - Update API call sequence to upload avatar if provided
    - _Requirements: 1.6, 4.2_

- [x] 8. Create PersonalInfoModal component






  - [x] 8.1 Implement PersonalInfoModal component

    - Create modal at frontend/src/components/profile/PersonalInfoModal.tsx
    - Add phone number field with masked display
    - Add avatar upload/change section
    - Add password change section with current/new/confirm fields
    - _Requirements: 2.1, 2.2, 2.3_
  - [ ]* 8.2 Write property tests for password confirmation
    - **Property 10: Password Confirmation Matching**
    - **Validates: Requirements 5.6**

- [x] 9. Integrate PersonalInfoModal into Profile page





  - [x] 9.1 Add Personal Information option to settings


    - Add new settings button for "个人信息"
    - Wire up modal open/close state
    - _Requirements: 2.1, 2.2_
  - [x] 9.2 Implement phone update functionality


    - Connect phone update form to PUT /users/phone API
    - Handle success and error states
    - Update profile display after successful change
    - _Requirements: 3.1, 3.3, 3.4_

  - [x] 9.3 Implement avatar update functionality

    - Connect avatar upload to POST /users/avatar API
    - Add reset to default option calling DELETE /users/avatar
    - Update profile display after successful change
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 9.4 Implement password change functionality

    - Connect password form to PUT /users/password API
    - Handle validation and error states
    - Show success message on completion
    - _Requirements: 5.1, 5.4, 5.5, 5.6, 5.7_

- [x] 10. Update profile page avatar display






  - [x] 10.1 Display custom avatar or default icon

    - Modify profile page to show avatar_url if exists
    - Fall back to gender icon if no custom avatar
    - _Requirements: 1.2, 4.3_
  - [ ]* 10.2 Write property test for default avatar display
    - **Property 1: Default Avatar Gender Icon Display**
    - **Validates: Requirements 1.2**

- [x] 11. Final Checkpoint - All tests passing





  - Ensure all tests pass, ask the user if questions arise.
