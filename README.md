1. 项目概述
BiliRecipe 是一个全栈 Web 应用程序，旨在提供现代、沉浸式的食谱发现体验。它利用 Bilibili 生态系统，允许用户通过 AI 将烹饪视频解析为结构化、个性化的食谱。

2. 技术栈
前端
框架: Next.js 15 (App Router)
样式: Tailwind CSS
动画: GSAP (GreenSock Animation Platform) + ScrollTrigger，实现高性能、基于滚动的动画。
滚动: Lenis，实现流畅的惯性滚动。
图标: Lucide React
UI 组件: shadcn/ui (基于 Radix UI)
后端
框架: FastAPI (Python)
数据库:
主数据库: MySQL (RDS)
ORM: SQLAlchemy 配合 aiomysql (异步)
AI 集成: 阿里云 DashScope (通义千问 qwen-max 模型)，用于从视频字幕生成食谱。
存储: 阿里云对象存储 (OSS)，用于存储食谱封面和用户头像。
身份验证: JWT (JSON Web Tokens)，使用 python-jose。
3. 核心功能
沉浸式发现: 首页包含类 3D 的 HERO 区域、视差效果的精选卡片以及无限滚动的瀑布流网格。
视频转食谱 (AI 解析器): 用户粘贴 B站链接，系统获取字幕，通过 LLM 处理并生成包含食材、步骤、营养信息和小贴士的结构化食谱。
个性化定制: 用户引导流程收集口味偏好和饮食禁忌，这些信息将作为 AI 食谱生成器的上下文。
流畅体验: 全局集成平滑滚动和针对运动优化的动画。
响应式设计: 完全适配移动端和桌面端布局。
4. 系统架构
项目采用前后端分离架构：

前端: 高度交互的 Next.js 应用，通过 RESTful API 与后端通信，利用 React Hooks 和 localStorage 管理本地状态。
后端: 结构清晰的 FastAPI 服务，分为路由 (Routers)、服务 (Services)、模型 (Models) 和架构 (Schemas) 层。
外部服务: 集成了 Bilibili (内容获取)、阿里云 (AI 能力与存储)。
5. 部署与安全
安全: 使用 bcrypt 进行密码哈希处理，基于 JWT 的身份验证。
可扩展性: 设计用于现代云架构部署（如 Vercel 部署前端，Cloud Run 或 AWS 部署后端）。