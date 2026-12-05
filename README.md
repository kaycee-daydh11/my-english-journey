# My English Journey —— 个人英语口语成长档案系统

## 项目概况

这是一个云端个人英语口语学习管理系统，帮助你记录每天的练习、跟踪反复出现的错误、积累表达素材、安排复习任务，并追踪长期进度。

**核心特性：**
- ✅ 云端存储，支持手机、电脑跨设备访问
- ✅ 自动间隔复习算法（SM-2 变种）
- ✅ 错误档案管理与复现追踪
- ✅ 表达素材库，按掌握程度分类
- ✅ 完整的用户认证与数据隔离
- ✅ 数据导出与备份

**技术栈：**
- Next.js 16（SSR + Server Components）
- Supabase（PostgreSQL + Auth）
- Tailwind CSS 4
- TypeScript

## 本地开发

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`，填入 Supabase 信息（见部署章节）：

```bash
cp .env.example .env.local
```

编辑 `.env.local`：

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_anon_key
```

### 3. 启动开发服务器

```bash
npm run dev
```

打开 http://localhost:3000，注册账号登录。

### 4. 类型检查与构建验证

```bash
npm run typecheck
npm run build
```

## 云端部署（完整步骤）

### 准备工作

需要创建三个免费账号：
1. **Supabase**（数据库 + 认证）
2. **Vercel**（前端托管）
3. **GitHub**（代码仓库）可选，但强烈推荐用 Vercel 的 GitHub 集成

### Step 1：创建 Supabase 项目

1. 访问 https://supabase.com 注册账号
2. 点 "New Project"，选择地区（建议选离用户最近的，比如 Singapore 或 Tokyo）
3. 记下 Project URL 和 anon key（Settings → API）
4. 在 SQL Editor 执行 `supabase/migrations/0001_init.sql` 建表和 RLS

### Step 2：创建 Vercel 项目

1. 访问 https://vercel.com，用 GitHub 账号登录（推荐）
2. 点 "Add New..." → "Project"
3. 选择此项目的 GitHub 仓库（或复制 Git URL 直接部署）
4. 在 Environment Variables 填入：

```
NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = your_anon_key
```

5. 点 "Deploy"，等待构建完成

### Step 3：验证部署

- 打开生成的 Vercel 域名（形如 `xxx.vercel.app`）
- 注册账号并登录
- 创建一条练习记录，查看是否能在数据库保存

## 费用说明

### 免费额度

**Supabase 免费计划：**
- 数据库容量：500 MB / 项目（此项目约 50 KB 起，够用很久）
- 月活用户：50,000 MAU（个人用户完全够）
- 月出站流量：5 GB（个人用不到）
- 邮件发送：有频率限制（注册和找回密码时会用到）

**Vercel Hobby 计划（个人/非商业）：**
- 免费部署，不限项目数
- 足够个人日常使用的流量

**总结：本项目完全可以在免费额度内长期运行，无需付费。**

### 注意事项

1. **Supabase 闲置项目暂停**：如果 7 天内没有任何活动，免费项目会自动暂停，但数据不会丢失；再次访问时会自动恢复。
2. **邮件频率限制**：Supabase 免费版每小时最多发送 10 封邮件。如果注册时收不到邮件，等待 1 小时后重试，或检查垃圾邮件文件夹。
3. **备份**：Supabase 自动保留 7 天的日志，但建议定期导出数据以防万一。

## 功能清单

### 第一阶段 MVP（已实现）

- [x] 用户认证（注册、登录、找回密码、重置密码）
- [x] 云端数据库与行级安全（RLS）
- [x] 首页 Dashboard（统计数据、今日待复习、最近练习）
- [x] 每日练习记录（新建、编辑、查看、筛选）
- [x] 个人错误档案（查看、按类别统计）
- [x] 个人表达素材库（新建、按掌握度查看）
- [x] 复习中心（待复习列表、间隔算法、自评反馈）
- [x] 手机和电脑适配
- [x] 跨设备数据同步

### 第二阶段（规划中）

- [ ] 高频错误统计与趋势分析
- [ ] 学习日历与连续打卡
- [ ] 每周学习报告
- [ ] 表达来源关联（从哪条练习学来的）
- [ ] 错误-表达-练习三方关联查询
- [ ] 自动生成复习建议

### 第三阶段（未来）

- [ ] 接入 AI API 自动分析练习
- [ ] 自动从豆包聊天记录提取表达和错误
- [ ] 识别中文直译、词汇搭配等常见错误模式
- [ ] 个性化复习计划

## 数据备份与恢复

### 导出数据

在设置页面（开发中）可导出：
- 所有练习记录（JSON）
- 错误档案（JSON）
- 表达素材（JSON）
- 复习历史（JSON）

临时方案：用 Supabase 官方 CLI 导出：

```bash
supabase db pull  # 导出当前架构
# 或手动在 Supabase 控制台导出数据为 CSV
```

### 恢复数据

从 JSON 备份恢复（待实现 UI），或通过 Supabase 控制台手动导入。

## 常见问题

### Q: 我能在手机上用吗？

**A:** 完全可以。访问 Vercel 生成的网址即可，界面已完全适配手机。

### Q: 注册时收不到邮件怎么办？

**A:** 
1. 检查垃圾邮件文件夹
2. 等待 1 小时（Supabase 免费版有发送频率限制）
3. 再试一次

### Q: 我的数据会丢失吗？

**A:** 不会。数据存在 Supabase 的 PostgreSQL 数据库里，有多重备份。但建议定期导出数据以防万一。

### Q: 我能改密码吗？

**A:** 可以。登录后去"设置"页面（开发中），或直接在 Supabase 控制台修改。

### Q: 能导入已有的练习记录吗？

**A:** 暂时不支持，但计划在第二阶段实现 CSV 导入。

## 项目结构

```
src/
  app/              # Next.js 页面与路由
    (app)/          # 受保护的应用页面（需登录）
      dashboard/    # 首页
      practice/     # 练习记录
      mistakes/     # 错误档案
      expressions/  # 表达素材库
      review/       # 复习中心
      settings/     # 设置
      actions/      # 服务端数据操作
    (auth)/         # 认证页面（无需登录）
      login/
      signup/
      forgot-password/
      reset-password/
    api/            # 路由处理器
  components/       # 可复用 UI 组件
  lib/
    supabase/       # Supabase 客户端
    constants.ts    # 数据字典
    review.ts       # 复习算法
    types.ts        # 类型定义
supabase/
  migrations/       # 数据库迁移文件
proxy.ts            # Next.js 请求拦截（会话管理）
```

## 下一步

1. **创建 Supabase 和 Vercel 账号**（见部署章节）
2. **部署到云端**
3. **注册账号并开始记录每天的练习**
4. **每周检查错误档案，看是否有反复出现的问题**
5. **等待第二阶段更新，获得更详细的学习分析**

## 许可证

个人使用。禁止商业用途或公开发布。

---

**有问题？** 检查 `.env.local` 是否配置正确，或查看 Supabase 控制台的日志。
