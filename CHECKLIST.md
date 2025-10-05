# Stock Runner MVP - Checklist

验证项目是否正确设置的完整检查清单。

## 安装检查

### 1. 环境准备
- [ ] Node.js 20+ 已安装
- [ ] pnpm 或 npm 已安装
- [ ] Git 已安装（可选）

### 2. 项目文件
- [ ] 所有文件已从仓库克隆/下载
- [ ] package.json 存在
- [ ] prisma/schema.prisma 存在
- [ ] src/ 目录包含所有文件

### 3. 依赖安装
- [ ] 运行 `npm install` 或 `pnpm install`
- [ ] node_modules/ 目录已创建
- [ ] 无安装错误

### 4. 环境变量配置
- [ ] .env.local 文件已创建（从 .env.local.example 复制）
- [ ] DATABASE_URL 已设置
- [ ] OPENAI_API_KEY 已设置（必需）
- [ ] 其他配置项已检查

### 5. 数据库初始化
- [ ] 运行 `npm run db:generate`
- [ ] 运行 `npm run db:push`
- [ ] prisma/data/stock-runner.db 文件已创建
- [ ] 无数据库错误

## 功能检查

### 6. 开发服务器
- [ ] 运行 `npm run dev`
- [ ] 服务器在 http://localhost:3000 启动
- [ ] 无启动错误
- [ ] 控制台显示 "✅ SQLite database connected"

### 7. 健康检查 API
```bash
curl http://localhost:3000/api/health
```
- [ ] 返回 200 状态码
- [ ] status: "healthy"
- [ ] database: true
- [ ] cache: true
- [ ] ai: true (如果配置了 OPENAI_API_KEY)

### 8. 股票数据 API

#### 8.1 股票报价
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=US"
```
- [ ] 返回股票数据
- [ ] 包含 price, change, volume 等字段
- [ ] cached 字段正确

#### 8.2 历史数据
```bash
curl "http://localhost:3000/api/stocks/history?symbol=AAPL&market=US&range=1mo"
```
- [ ] 返回历史 OHLC 数据
- [ ] data 数组不为空
- [ ] 包含 time, open, high, low, close, volume

#### 8.3 股票搜索
```bash
curl "http://localhost:3000/api/stocks/search?q=Apple"
```
- [ ] 返回搜索结果
- [ ] results 数组包含相关股票
- [ ] 包含 symbol, name, type, exchange

### 9. 自选股 API

#### 9.1 获取自选股
```bash
curl "http://localhost:3000/api/watchlist"
```
- [ ] 返回自选股列表（可能为空）
- [ ] 数据结构正确

#### 9.2 添加自选股
```bash
curl -X POST http://localhost:3000/api/watchlist \
  -H "Content-Type: application/json" \
  -d '{"symbol":"AAPL","market":"US"}'
```
- [ ] 成功添加
- [ ] 返回包含 quote 的完整数据

#### 9.3 删除自选股
```bash
curl -X DELETE "http://localhost:3000/api/watchlist?id=1"
```
- [ ] 成功删除（如果存在）

### 10. 预警 API

#### 10.1 创建预警
```bash
curl -X POST http://localhost:3000/api/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "symbol":"AAPL",
    "market":"US",
    "alertType":"price",
    "condition":{"operator":">=","value":200}
  }'
```
- [ ] 成功创建预警
- [ ] 返回预警对象

#### 10.2 获取预警
```bash
curl "http://localhost:3000/api/alerts"
```
- [ ] 返回预警列表
- [ ] 数据结构正确

### 11. AI 功能

#### 11.1 AI 聊天
```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello, what can you do?"}'
```
- [ ] 返回 AI 响应
- [ ] response 字段包含回复
- [ ] 如果失败，检查 OPENAI_API_KEY

#### 11.2 股票分析
```bash
curl -X POST http://localhost:3000/api/ai/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "symbol":"AAPL",
    "market":"US",
    "analysisType":"technical"
  }'
```
- [ ] 返回技术分析
- [ ] analysis 字段包含详细分析

#### 11.3 聊天历史
```bash
curl "http://localhost:3000/api/ai/chat?limit=10"
```
- [ ] 返回聊天历史
- [ ] 包含之前的对话

## 多市场测试

### 12. 美股市场
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=MSFT&market=US"
```
- [ ] Microsoft 数据正确返回

### 13. 港股市场
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=0700&market=HK"
```
- [ ] 腾讯控股数据正确返回
- [ ] 价格以 HKD 计价

### 14. A股市场
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=600519&market=CN"
```
- [ ] 贵州茅台数据正确返回
- [ ] 价格以 CNY 计价

## 缓存测试

### 15. 缓存功能
1. 第一次请求：
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=US"
```
- [ ] cached: false

2. 5秒内第二次请求：
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=US"
```
- [ ] cached: true
- [ ] 响应时间更快

## 错误处理测试

### 16. 无效参数
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=INVALID&market=US"
```
- [ ] 返回错误信息
- [ ] HTTP 状态码 4xx 或 5xx

### 17. 缺少必需参数
```bash
curl "http://localhost:3000/api/stocks/quote?market=US"
```
- [ ] 返回 400 错误
- [ ] 错误信息明确

### 18. 无效市场代码
```bash
curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=INVALID"
```
- [ ] 返回 400 错误

## 性能测试

### 19. 响应时间
- [ ] 健康检查 < 100ms
- [ ] 股票报价（缓存命中）< 50ms
- [ ] 股票报价（缓存未命中）< 2s
- [ ] AI 聊天 < 10s（取决于 OpenAI）

### 20. 并发测试
```bash
for i in {1..10}; do
  curl "http://localhost:3000/api/stocks/quote?symbol=AAPL&market=US" &
done
wait
```
- [ ] 所有请求成功
- [ ] 无超时或崩溃

## 数据库测试

### 21. Prisma Studio
```bash
npm run db:studio
```
- [ ] Prisma Studio 在浏览器中打开
- [ ] 可以查看所有表
- [ ] 可以查看和编辑数据

### 22. 数据持久化
1. 添加自选股
2. 重启服务器
3. 再次获取自选股
- [ ] 数据仍然存在

## 代码质量检查

### 23. TypeScript 编译
```bash
npx tsc --noEmit
```
- [ ] 无 TypeScript 错误

### 24. ESLint 检查
```bash
npm run lint
```
- [ ] 无严重的 lint 错误

### 25. 构建测试
```bash
npm run build
```
- [ ] 构建成功
- [ ] 无构建错误
- [ ] .next/ 目录已创建

## 文档检查

### 26. 文档完整性
- [ ] README.md 存在且内容完整
- [ ] QUICK_START.md 存在
- [ ] PROJECT_STRUCTURE.md 存在
- [ ] API_DOCS.md 存在
- [ ] PROJECT_COMPLETION.md 存在

### 27. 代码注释
- [ ] 所有主要函数有注释
- [ ] 接口定义有说明
- [ ] 复杂逻辑有解释

## 扩展性测试

### 28. 切换数据库提供者（测试扩展性）
1. 在代码中找到 `createDatabase()`
2. 查看工厂模式实现
- [ ] 支持 sqlite 和 postgresql 切换
- [ ] 通过环境变量控制

### 29. 切换缓存提供者（测试扩展性）
1. 在代码中找到 `createCache()`
2. 查看工厂模式实现
- [ ] 支持 memory 和 redis 切换
- [ ] 通过环境变量控制

### 30. 切换数据源提供者（测试扩展性）
1. 在代码中找到 `createStockDataProvider()`
2. 查看工厂模式实现
- [ ] 支持 yahoo 和其他提供者切换
- [ ] 通过环境变量控制

## 最终验证

### 31. 完整测试脚本
```bash
chmod +x test-api.sh
./test-api.sh
```
- [ ] 所有测试通过
- [ ] 无错误输出

### 32. 生产构建
```bash
npm run build
npm run start
```
- [ ] 生产模式启动成功
- [ ] 所有 API 正常工作

### 33. 日志检查
- [ ] 控制台无错误日志
- [ ] 数据库连接成功日志
- [ ] 缓存初始化日志

## 问题排查

如果检查项未通过，请参考：

### 数据库问题
```bash
rm prisma/data/stock-runner.db
npm run db:push
```

### Prisma Client 问题
```bash
npm run db:generate
```

### 缓存问题
- 重启开发服务器（缓存在内存中）

### API 问题
- 检查 .env.local 配置
- 查看控制台错误日志
- 确认网络连接

### AI 功能问题
- 验证 OPENAI_API_KEY 正确
- 检查 OpenAI 账户余额
- 确认 ENABLE_AI_CHAT="true"

---

## 检查完成

当所有项目都打勾后，你的 Stock Runner MVP 已经完全就绪！

### 下一步：
1. 开始开发前端 UI
2. 添加更多 AI Agent
3. 实现预警通知系统
4. 部署到生产环境

---

**检查者：** _____________
**日期：** _____________
**状态：** [ ] 通过 [ ] 需要修复
