# 股票数据源配置指南

Stock Runner 支持多种股票数据源，您可以根据需要选择合适的数据提供商。本文档详细介绍了每个数据源的特点、使用方法和配置要求。

## 📊 支持的数据源

### 1. 混合数据源 (Hybrid) - 推荐
**配置**: `STOCK_DATA_PROVIDER=hybrid`
- **免费**: ✅ 完全免费
- **无需API密钥**: ✅
- **支持市场**: 全球（美股、港股、A股）
- **特点**: 自动选择最佳数据源，提供最高的成功率

### 2. Yahoo Finance
**配置**: `STOCK_DATA_PROVIDER=yahoo`
- **免费**: ✅ 完全免费
- **无需API密钥**: ✅
- **支持市场**: 全球
- **限制**: 可能被反爬虫机制影响
- **特点**: 数据覆盖面广，历史数据丰富

### 3. IEX Cloud ⭐ 推荐美股数据
**网站**: https://iexcloud.io/
**配置**: `STOCK_DATA_PROVIDER=iexcloud`
**环境变量**: `IEX_CLOUD_API_KEY=your_api_key`

- **免费额度**: 每月500,000次API调用
- **需要注册**: ✅ 免费注册
- **支持市场**: 美股
- **数据质量**: ⭐⭐⭐⭐⭐ 极高
- **实时性**: 实时数据
- **特点**: 
  - 专业级美股数据
  - 丰富的公司基本面信息
  - 历史数据完整
  - API稳定可靠

**注册步骤**:
1. 访问 https://iexcloud.io/
2. 点击"Get Started Free"
3. 注册账号并验证邮箱
4. 在控制台获取API密钥

### 4. Alpha Vantage
**网站**: https://www.alphavantage.co/
**配置**: `STOCK_DATA_PROVIDER=alphavantage`
**环境变量**: `ALPHA_VANTAGE_API_KEY=your_api_key`

- **免费额度**: 每天500次API调用
- **需要注册**: ✅ 免费注册
- **支持市场**: 全球
- **数据质量**: ⭐⭐⭐⭐
- **特点**:
  - 支持技术指标计算
  - 外汇和加密货币数据
  - 基本面数据

**注册步骤**:
1. 访问 https://www.alphavantage.co/support/#api-key
2. 填写邮箱获取免费API密钥

### 5. Finnhub
**网站**: https://finnhub.io/
**配置**: `STOCK_DATA_PROVIDER=finnhub`
**环境变量**: `FINNHUB_API_KEY=your_api_key`

- **免费额度**: 每分钟60次API调用
- **需要注册**: ✅ 免费注册
- **支持市场**: 全球
- **数据质量**: ⭐⭐⭐⭐
- **特点**:
  - 新闻和分析师评级
  - 财务报表数据
  - 内部人交易数据

### 6. Polygon.io
**网站**: https://polygon.io/
**配置**: `STOCK_DATA_PROVIDER=polygon`
**环境变量**: `POLYGON_API_KEY=your_api_key`

- **免费额度**: 每分钟5次API调用
- **需要注册**: ✅ 免费注册
- **支持市场**: 美股、加密货币、外汇
- **数据质量**: ⭐⭐⭐⭐⭐
- **特点**:
  - 高精度历史数据
  - 分钟级数据
  - 期权数据

### 7. Twelve Data ⭐ 推荐全球数据
**网站**: https://twelvedata.com/
**配置**: `STOCK_DATA_PROVIDER=twelvedata`
**环境变量**: `TWELVE_DATA_API_KEY=your_api_key`

- **免费额度**: 每天800次API调用
- **需要注册**: ✅ 免费注册
- **支持市场**: 全球（包括A股、港股）
- **数据质量**: ⭐⭐⭐⭐⭐
- **特点**:
  - 支持70+国家和地区
  - 技术指标计算
  - 外汇和商品数据

### 8. Quandl (Nasdaq Data Link)
**网站**: https://data.nasdaq.com/
**配置**: `STOCK_DATA_PROVIDER=quandl`
**环境变量**: `QUANDL_API_KEY=your_api_key`

- **免费额度**: 每天50次API调用
- **需要注册**: ✅ 免费注册
- **支持市场**: 主要是美股
- **数据质量**: ⭐⭐⭐⭐⭐
- **特点**:
  - 高质量历史数据
  - 经济指标数据
  - 适合研究和分析

### 9. Tushare ⭐ 推荐中文数据源
**网站**: https://tushare.pro/
**配置**: `STOCK_DATA_PROVIDER=tushare`
**环境变量**: `TUSHARE_API_KEY=your_api_key`

- **免费额度**: 注册用户每天500次API调用
- **需要注册**: ✅ 免费注册
- **支持市场**: A股、港股、美股
- **数据质量**: ⭐⭐⭐⭐⭐
- **特点**:
  - 专业级中文财经数据
  - 丰富的基本面数据
  - 支持技术指标计算
  - 财务报表数据
  - 宏观经济数据

**注册步骤**:
1. 访问 https://tushare.pro/register
2. 注册账号并完成邮箱验证
3. 在个人中心获取API Token
4. 完成积分任务提升调用权限

### 10. AkShare ⭐ 推荐开源数据源
**网站**: https://akshare.akfamily.xyz/
**配置**: `STOCK_DATA_PROVIDER=akshare`
**环境变量**: `AKSHARE_BASE_URL=your_akshare_api_url` (可选)

- **免费**: ✅ 完全免费开源
- **无需API密钥**: ✅ (默认配置)
- **支持市场**: A股、港股、美股、期货、基金等
- **数据质量**: ⭐⭐⭐⭐
- **特点**:
  - 开源免费，数据源丰富
  - 支持多种金融产品
  - 实时和历史数据
  - 财务数据和新闻资讯
  - 技术指标计算

**使用说明**:
- 可直接使用，无需注册
- 支持本地Python服务或云端API
- 数据来源于公开网站，请遵守使用条款

### 11. 中文数据源
**新浪财经、腾讯财经、网易财经**
- **免费**: ✅ 完全免费
- **无需API密钥**: ✅
- **支持市场**: A股、港股、部分美股
- **特点**: 中文股票名称，本土化数据

## 🔧 配置方法

### 1. 环境变量配置
在项目根目录创建 `.env.local` 文件：

```bash
# 选择数据提供商 (推荐使用 hybrid)
STOCK_DATA_PROVIDER=hybrid

# API密钥配置 (根据需要配置)
IEX_CLOUD_API_KEY=your_iex_cloud_api_key
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
FINNHUB_API_KEY=your_finnhub_api_key
POLYGON_API_KEY=your_polygon_api_key
TWELVE_DATA_API_KEY=your_twelve_data_api_key
QUANDL_API_KEY=your_quandl_api_key

# 中文数据源配置
TUSHARE_API_KEY=your_tushare_token
AKSHARE_BASE_URL=http://localhost:8080/api/akshare  # 可选，默认使用内置接口
AKSHARE_API_KEY=your_akshare_api_key  # 可选
```

### 2. 在设置页面配置
1. 访问应用设置页面
2. 在"交易设置"部分配置数据源优先级
3. 根据不同市场设置不同的数据源顺序

## 📈 使用建议

### 新手推荐配置
```bash
STOCK_DATA_PROVIDER=hybrid
```
使用混合数据源，无需配置API密钥，自动选择最佳数据源。

### 专业用户推荐配置
```bash
STOCK_DATA_PROVIDER=hybrid

# 配置多个API密钥以获得最佳体验
IEX_CLOUD_API_KEY=your_key
TWELVE_DATA_API_KEY=your_key
ALPHA_VANTAGE_API_KEY=your_key

# 中文数据源（推荐A股和港股用户）
TUSHARE_API_KEY=your_tushare_token
```

### 中文用户专用配置
```bash
STOCK_DATA_PROVIDER=tushare
TUSHARE_API_KEY=your_tushare_token

# 备用数据源
STOCK_DATA_PROVIDER=akshare
```

### 不同市场的最佳选择
- **美股**: IEX Cloud > Polygon > Alpha Vantage
- **港股**: Tushare > Twelve Data > 新浪财经
- **A股**: Tushare > AkShare > 新浪财经
- **全球**: Twelve Data > Alpha Vantage > Yahoo Finance

## ⚠️ 注意事项

1. **API限制**: 免费API都有调用次数限制，请合理使用
2. **数据延迟**: 免费数据通常有15-20分钟延迟
3. **稳定性**: 混合数据源提供最高的稳定性
4. **成本**: 如需实时数据，可考虑付费套餐

## 🚀 性能优化

1. **缓存设置**: 应用自动缓存数据，减少API调用
2. **刷新频率**: 在设置页面调整刷新频率，平衡实时性和API配额
3. **数据源优先级**: 根据需要调整不同市场的数据源优先级

## 🔍 故障排除

### 常见问题
1. **401错误**: API密钥无效或已过期
2. **429错误**: 超过API调用限制
3. **503错误**: 数据源服务暂时不可用

### 解决方案
1. 检查API密钥是否正确配置
2. 降低刷新频率或等待限制重置
3. 使用混合数据源自动切换到可用的数据源

## 📞 技术支持

如果您在配置数据源时遇到问题，请：
1. 检查环境变量配置
2. 验证API密钥有效性
3. 查看浏览器控制台错误信息
4. 尝试使用混合数据源作为备选方案

---

**更新日期**: 2024年1月
**版本**: Stock Runner v1.0
