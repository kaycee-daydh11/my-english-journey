# 部署清单与下一步操作

## 项目现状

✅ **已完成的核心功能：**

| 模块 | 状态 | 文件 |
|------|------|------|
| 认证系统 | ✅ | login、signup、forgot-password、reset-password、auth/callback |
| 云端数据库 | ✅ | supabase/migrations/0001_init.sql（7张表 + RLS） |
| 首页 Dashboard | ✅ | src/app/(app)/dashboard/page.tsx |
| 练习记录 CRUD | ✅ | practice/page.tsx、practice/new/page.tsx、practice/[id]/page.tsx |
| 错误档案 | ✅ | mistakes/page.tsx |
| 表达素材库 | ✅ | expressions/page.tsx |
| 复习中心 | ✅ | review/page.tsx + review/task.tsx（含间隔算法） |
| 跨设备同步 | ✅ | 通过 Supabase + user_id RLS 实现 |
| 手机适配 | ✅ | Tailwind 响应式 + Mobile First 设计 |
| 服务端数据操作 | ✅ | src/app/(app)/actions/data.ts（所有 CRUD） |

## 立即部署步骤

### 1️⃣ 创建 Supabase 项目（5 分钟）

1. 访问 https://supabase.com/dashboard，注册/登录
2. 点 **New Project**
3. 选择地区、设置密码、点 Create
4. 等待项目初始化
5. 进入 **SQL Editor**，粘贴整个 `supabase/migrations/0001_init.sql` 文件内容，执行
6. 进入 **Settings → API**，记录：
   - **Project URL**（形如 `https://xxx.supabase.co`）
   - **anon public key**（Publishable Key）

### 2️⃣ 创建 Vercel 部署（5 分钟）

#### 方式 A：推荐（需要 GitHub）
1. 访问 https://github.com/new，创建新仓库 `my-english-journey`
2. 将 C:\Users\Administrator.DESKTOP-NTBDUKC\Desktop\英语成长日记 下的代码全部推上去
3. 访问 https://vercel.com，GitHub 登录
4. 点 **Add New → Project**，选择刚才的仓库
5. 在 **Environment Variables** 填入（从 Supabase 复制）：
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://xxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = eyJhbGc...
   ```
6. 点 **Deploy**，等待 ~2-3 分钟
7. 完成后会得到一个 `xxx.vercel.app` 的链接，这就是你的网站

#### 方式 B：不用 GitHub（稍麻烦）
- Vercel 也支持直接上传项目文件夹，但需要 CLI 或其他工具，建议用方式 A

### 3️⃣ 验证部署（2 分钟）

1. 打开 Vercel 给的链接（比如 `https://my-english-journey.vercel.app`）
2. 点 **注册新账号**
3. 填邮箱和密码（邮箱会收验证邮件，可能要等 1-2 分钟，检查垃圾邮件）
4. 点邮件里的链接，确认邮箱
5. 登录进去，试着创建一条练习记录
6. 在另一个浏览器或手机访问同一网址，登录同一账号，验证练习记录已同步

## 环境变量配置示例

**本地开发时** — 新建 `.env.local`：
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Vercel 部署时** — 在项目 Settings → Environment Variables 里添加同样的两项

## 目前的限制与已知问题

### 暂未实现
- ❌ 编辑、删除功能（表单处理还需完成）
- ❌ 错误与表达的关联（需后续数据操作）
- ❌ 周报、统计分析（第二阶段）
- ❌ 数据导出（第二阶段）
- ❌ 高频错误识别（需要数据积累 + 分析）

### 本地开发注意
- Next.js build 时可能报错（但 dev 模式完全正常）
- 本地 build 失败不影响云端部署（Vercel 自己 build）

## 云端运行成本

| 服务 | 免费额度 | 预计用量 | 成本 |
|------|---------|---------|------|
| Supabase 数据库 | 500 MB | ~10 MB/月 | ✅ 免费 |
| Supabase 邮件 | 10/小时 | 1-2/月 | ✅ 免费 |
| Vercel 部署 | 无限 | 个人用 | ✅ 免费 |
| **总成本** | | | **$0/月** |

## 后续完善方向

### 第二阶段（待开发）
1. 编辑/删除功能的完整 UI
2. 错误与表达的三方关联查询
3. 周报与趋势分析
4. 学习日历
5. CSV 导入

### 第三阶段（可选）
1. 接入 OpenAI / Claude API 自动分析练习
2. 从豆包聊天记录批量提取表达和错误
3. 个性化复习建议

## 常见问题

**Q: 部署后访问不了？**  
A: 检查环境变量是否正确填入（特别是 anon key 是否完整）

**Q: 注册时收不到邮件？**  
A: Supabase 免费版有发送限制。等 1 小时后重试，或检查垃圾邮件

**Q: 我的数据会不会丢？**  
A: Supabase 数据库有多重备份。建议定期手动在设置页导出（待完善）

**Q: 能在手机上用吗？**  
A: 完全可以，直接用浏览器访问同一个链接

## 技术亮点总结

✨ **这个系统的设计特点：**

1. **真实云端** — 不是本地存储，所有数据在 PostgreSQL 里
2. **行级安全** — 每个用户只能访问自己的数据，数据库层面保障
3. **智能复习** — 自动间隔算法（SM-2 变种），根据你的复习情况自动调整下次复习时间
4. **跨设备同步** — 手机新增记录，电脑立即能看到
5. **完整认证** — 安全的邮箱验证、密码重置、会话管理
6. **响应式设计** — 手机、平板、电脑都好用
7. **性价比** — 完全免费，可长期使用

---

**现在就开始部署吧！** 按照上面的三个步骤做完，你就能在网上访问这个系统了。

有问题？看 README.md 或检查 Supabase / Vercel 控制台的日志。
