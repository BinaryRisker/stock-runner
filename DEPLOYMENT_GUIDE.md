# 🚀 Stock Runner - 部署和使用指南

## ✅ 构建状态
- **构建成功** ✅ 
- **类型检查通过** ✅
- **所有页面生成** ✅

## 📦 项目结构

```
stock-runner/
├── src/
│   ├── app/                     # Next.js App Router 页面
│   │   ├── page.tsx            # 主仪表板
│   │   ├── watchlist/          # 自选股管理
│   │   ├── ai-chat/            # AI智能分析
│   │   ├── alerts/             # 预警中心
│   │   ├── settings/           # 设置页面
│   │   ├── stock/[market]/[symbol]/ # 股票详情
│   │   └── api/                # API路由
│   ├── components/             # React组件
│   │   ├── ui/                 # 基础UI组件
│   │   ├── stock/              # 股票相关组件
│   │   ├── navbar.tsx          # 导航栏
│   │   ├── theme-provider.tsx  # 主题提供者
│   │   └── query-provider.tsx  # 查询客户端
│   ├── lib/                    # 工具库
│   │   ├── utils/              # 工具函数
│   │   ├── db/                 # 数据库层
│   │   ├── cache/              # 缓存层
│   │   ├── data-provider/      # 数据源层
│   │   └── ai/                 # AI Agent层
│   └── types/                  # TypeScript类型定义
├── prisma/                     # 数据库schema
├── public/                     # 静态资源
└── 配置文件...
```

## 🛠️ 开发环境设置

### 1. 安装依赖
```bash
npm install
```

### 2. 环境变量配置
创建 `.env.local` 文件：
```bash
# 数据库
DATABASE_URL="file:./prisma/dev.db"

# OpenAI API (用于AI功能)
OPENAI_API_KEY="your-openai-api-key"

# 应用配置
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. 数据库初始化
```bash
npm run db:push
```

### 4. 启动开发服务器
```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动

## 🌐 页面导航

| 页面 | 路径 | 功能描述 |
|------|------|----------|
| 主仪表板 | `/` | 股票概览、实时行情、统计面板 |
| 自选股 | `/watchlist` | 自选股管理、分组、搜索筛选 |
| AI分析 | `/ai-chat` | 智能对话、股票分析、投资建议 |
| 预警中心 | `/alerts` | 价格预警、技术指标预警管理 |
| 设置 | `/settings` | 主题、通知、个性化配置 |
| 股票详情 | `/stock/[market]/[symbol]` | 详细行情、图表、快速操作 |

## 🎨 界面特色

### 设计语言
- **深色优先**: 专业的金融应用风格
- **现代简约**: 清晰的信息层次和布局
- **响应式**: 完美适配桌面、平板、手机
- **流畅动画**: 丰富的交互效果和过渡

### 主题系统
- **深色模式**: 默认主题，护眼专业
- **浅色模式**: 可选的明亮主题
- **系统跟随**: 自动跟随系统主题设置

### 股票颜色
- **中式配色**: 红涨绿跌（默认）
- **美式配色**: 绿涨红跌（可选）

## 🚀 生产部署

### Vercel 部署（推荐）
1. 推送代码到 GitHub
2. 连接 Vercel 账户
3. 导入项目并配置环境变量
4. 自动部署

### 自定义服务器部署
```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

## 📊 性能指标

### 构建结果
- **主页**: 2.18 kB (123 kB First Load)
- **AI聊天**: 3.31 kB (113 kB First Load)
- **股票详情**: 3.55 kB (121 kB First Load)
- **总共享JS**: 102 kB

### 优化特性
- **静态生成**: 大部分页面预渲染
- **代码分割**: 按需加载组件
- **图片优化**: Next.js 自动优化
- **缓存策略**: 智能数据缓存

## 🔧 技术栈

### 前端
- **Next.js 15**: React全栈框架
- **TypeScript**: 类型安全开发
- **Tailwind CSS**: 原子化CSS
- **React Query**: 数据获取和缓存

### 后端
- **Next.js API Routes**: 服务端API
- **Prisma**: 数据库ORM
- **SQLite**: 轻量级数据库

### UI组件
- **自定义组件库**: 轻量级UI组件
- **Lucide React**: 精美图标
- **响应式设计**: 移动端优先

## 🎯 功能特色

### 实时数据
- ✅ 5秒自动刷新股票数据
- ✅ 实时价格变化指示
- ✅ 缓存优化和错误重试

### 用户体验
- ✅ 骨架屏加载状态
- ✅ 空状态页面设计
- ✅ 错误边界处理
- ✅ 键盘快捷键支持

### AI智能分析
- ✅ 对话式交互界面
- ✅ 预设分析模板
- ✅ 建议问题推荐
- ✅ 流式响应体验

### 股票管理
- ✅ 自选股分组管理
- ✅ 智能搜索和筛选
- ✅ 价格预警系统
- ✅ 技术指标监控

## 🐛 故障排除

### 常见问题

1. **构建失败**
   ```bash
   # 清理依赖重新安装
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **数据库连接问题**
   ```bash
   # 重新生成数据库
   npm run db:push
   ```

3. **API调用失败**
   - 检查环境变量配置
   - 确认API密钥有效性

### 开发工具
- **React Query Devtools**: 开发环境自动启用
- **TypeScript检查**: `npm run build` 时自动检查
- **Linting**: ESLint + Prettier 代码格式化

## 📈 下一步计划

### 功能扩展
- [ ] WebSocket实时数据推送
- [ ] 更多技术指标支持
- [ ] 投资组合管理
- [ ] 社交功能集成

### 性能优化
- [ ] 服务端渲染优化
- [ ] 图片懒加载
- [ ] PWA支持
- [ ] 离线功能

## 📞 支持

如果遇到问题或需要帮助：
1. 查看控制台错误信息
2. 检查网络连接
3. 确认环境变量配置
4. 重启开发服务器

## 🎉 恭喜！

您的Stock Runner应用已经成功构建并可以运行了！这是一个功能完整、界面精美的现代化股票分析平台。

**立即开始使用**:
```bash
npm run dev
```

然后访问 `http://localhost:3000` 体验您的专业股票分析应用！
