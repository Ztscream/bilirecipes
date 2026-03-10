# Requirements Document

## Introduction

本功能为BiliRecipe食谱网站增加用户头像上传和个人信息管理功能。在注册流程的性别选择页面，用户可以选择上传自定义头像（默认使用性别对应的图标）。在个人中心页面，用户可以修改个人信息，包括电话号码、头像和密码。

## Glossary

- **User**: 使用BiliRecipe网站的注册用户
- **Avatar**: 用户头像图片，用于在个人中心和其他页面展示用户身份
- **Gender Icon**: 默认的性别图标（👨/👩），当用户未上传自定义头像时显示
- **OSS**: 阿里云对象存储服务，用于存储用户上传的头像图片
- **Profile**: 用户个人资料，包含账号、昵称、性别、头像等信息

## Requirements

### Requirement 1

**User Story:** As a user, I want to upload a custom avatar during registration, so that I can personalize my profile from the start.

#### Acceptance Criteria

1. WHEN a user is on the gender selection step THEN the System SHALL display an avatar upload area above or near the gender selection options
2. WHEN a user has not uploaded a custom avatar THEN the System SHALL display the selected gender icon (👨 for male, 👩 for female) as the default avatar
3. WHEN a user clicks on the avatar area THEN the System SHALL open a file picker dialog for image selection
4. WHEN a user selects an image file THEN the System SHALL validate that the file is an image type (jpg, png, gif, webp) and size is under 5MB
5. IF a user selects an invalid file type or oversized file THEN the System SHALL display an appropriate error message and reject the upload
6. WHEN a valid image is selected THEN the System SHALL display a preview of the selected image in the avatar area
7. WHEN the avatar upload area is displayed THEN the System SHALL show a hint text indicating that avatar upload is optional

### Requirement 2

**User Story:** As a user, I want to change my personal information in the profile page, so that I can keep my account details up to date.

#### Acceptance Criteria

1. WHEN a user views the profile settings page THEN the System SHALL display a "Personal Information" settings option
2. WHEN a user clicks on the "Personal Information" option THEN the System SHALL open a modal with editable fields for phone number, avatar, and password
3. WHEN the personal information modal is opened THEN the System SHALL display the current phone number (partially masked) and current avatar

### Requirement 3

**User Story:** As a user, I want to change my phone number, so that I can update my contact information.

#### Acceptance Criteria

1. WHEN a user edits the phone number field THEN the System SHALL validate that the new phone number is 11 digits and starts with valid Chinese mobile prefixes
2. IF a user enters an invalid phone number format THEN the System SHALL display a validation error message
3. WHEN a user submits a valid new phone number THEN the System SHALL update the account phone number in the database
4. IF the new phone number is already registered to another account THEN the System SHALL display an error message indicating the phone number is already in use

### Requirement 4

**User Story:** As a user, I want to change my avatar in the profile page, so that I can update my profile picture anytime.

#### Acceptance Criteria

1. WHEN a user clicks on the avatar in the personal information modal THEN the System SHALL open a file picker for image selection
2. WHEN a user selects a valid image THEN the System SHALL upload the image to OSS and update the user's avatar URL
3. WHEN the avatar is successfully updated THEN the System SHALL display the new avatar immediately in the profile page
4. WHEN a user has a custom avatar THEN the System SHALL provide an option to reset to the default gender icon

### Requirement 5

**User Story:** As a user, I want to change my password, so that I can maintain account security.

#### Acceptance Criteria

1. WHEN a user wants to change password THEN the System SHALL require the current password for verification
2. WHEN a user enters the current password THEN the System SHALL validate it against the stored password hash
3. IF the current password is incorrect THEN the System SHALL display an error message and prevent password change
4. WHEN a user enters a new password THEN the System SHALL validate that it meets the password requirements (8+ characters, letters and numbers)
5. WHEN a user enters a valid new password THEN the System SHALL require password confirmation
6. IF the password confirmation does not match THEN the System SHALL display an error message
7. WHEN password change is successful THEN the System SHALL display a success message

### Requirement 6

**User Story:** As a system, I want to store user avatars securely, so that avatar images are reliably accessible.

#### Acceptance Criteria

1. WHEN an avatar image is uploaded THEN the System SHALL store the image in OSS under the "users/avatars" folder
2. WHEN an avatar is stored THEN the System SHALL generate a unique filename using UUID to prevent conflicts
3. WHEN an avatar URL is saved THEN the System SHALL store the full public URL in the user's avatar_url field
4. WHEN a user updates their avatar THEN the System SHALL delete the previous avatar file from OSS if it exists
