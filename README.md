# 内容审核平台 - 违规管理

基于 React 18 + TypeScript + Vite + Ant Design 5 的内容审核违规管理前端。

## 功能特性

- 违规工单列表（表格 / 卡片双视图，1037 条 Mock 数据）
- 多条件筛选表单（22 个字段，支持展开 / 收起）
- 批量操作：通知下线、下线、认领工单
- 列显示配置（勾选 + 拖拽排序 + localStorage 持久化，按 Tab 分别存储）
- 响应式布局：顶栏 + 左侧导航 + 页脚

## 技术栈

- React 18.3 + React Router 6
- TypeScript 5 + Vite 5
- Ant Design 5（Table、Popover、Tabs 等）
- @dnd-kit（列拖拽排序）
- dayjs

## 本地开发

```bash
npm install
npm run dev          # 启动开发服务 http://localhost:5180
npm run build        # 构建生产版本到 dist/
npm run preview      # 预览构建产物
```

## 数据库（Supabase）

项目使用 [Supabase](https://supabase.com)（PostgreSQL）作为后端数据库，包含三张表：

| 表名 | 说明 |
| --- | --- |
| `violations` | 违规工单主表（对应 `ViolationRecord` 28 字段） |
| `operation_logs` | 操作日志表（认领 / 下线 / 通知等，含 `video_id` 字段） |
| `column_settings` | 列显示配置表（按用户 + Tab 持久化，替代 localStorage） |

### 初始化

1. 在 Supabase 控制台 SQL Editor 执行 `supabase/schema.sql`（建表 + 索引 + RLS 策略）。
2. 复制 `.env.example` 为 `.env`，填入项目 URL 和 anon key：
   ```bash
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
3. 灌入种子数据（可选）：
   ```bash
   npm install
   node scripts/seed-violations.mjs
   ```

### 前端接入

- `src/lib/supabase.ts`：Supabase 客户端单例（未配置时自动回退 Mock）。
- `src/lib/db.ts`：数据访问层（违规工单 / 操作日志 / 列配置），未配置 Supabase 时为空操作，不影响现有 Mock 逻辑。

## 部署信息

当前**已下线**。如需重新部署到 CloudBase：

```bash
npm run build
# 然后通过 tcb MCP uploadFiles 上传 dist/ 到 /
```

## 目录结构

```
src/
├── main.tsx                          # 入口 + AntD ConfigProvider
├── App.tsx                           # 路由（HashRouter）
├── layouts/BasicLayout.tsx           # 顶栏 + 左侧导航 + 页脚
├── pages/ViolationManage/
│   ├── index.tsx                     # 主页面
│   ├── FilterForm.tsx                # 22 项筛选表单
│   ├── ViolationTable.tsx            # 表格视图
│   ├── ViolationCard.tsx             # 卡片视图
│   ├── ClaimTicketModal.tsx          # 认领工单弹窗
│   └── columns.tsx                   # 28 列定义
├── components/ColumnSettingDrawer/   # 列显示配置 Popover
├── hooks/useColumnSetting.ts         # 列配置持久化
├── mock/violation.ts                 # 1037 条模拟数据
└── services/ticket.ts                # 模拟接口
```