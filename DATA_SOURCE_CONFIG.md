# 数据源配置说明

## 🚀 快速开始

Stock Runner 现在已经修复了 AkShare 和 Tushare 数据源的配置问题。系统会自动 fallback 到可用的数据源。

## 📊 当前可用数据源

### 免费且立即可用
- ✅ **新浪财经 (Sina)** - 支持美股、港股、A股
- ✅ **腾讯财经 (Tencent)** - 支持美股、港股、A股  
- ✅ **网易财经 (NetEase)** - 支持A股

### 需要API Key的数据源
- 🔑 **Alpha Vantage** - 免费注册，支持美股
- 🔑 **Finnhub** - 免费注册，支持美股
- 🔑 **IEX Cloud** - 免费注册，支持美股
- 🔑 **Twelve Data** - 免费注册，支持多市场
- 🔑 **Polygon.io** - 付费API，高质量美股数据
- 🔑 **Quandl** - 免费注册，金融数据

### 需要特殊配置的数据源
- ⚙️ **AkShare** - 需要Python后端服务支持
- ⚙️ **Tushare** - 需要注册获取token

## 🔧 修复内容

### 1. AkShare 修复
```typescript
// 修复前：直接使用相对路径，导致URL解析错误
constructor(baseUrl: string = '/api/akshare', apiKey?: string)

// 修复后：验证baseUrl有效性，无效时抛出错误进行fallback
constructor(baseUrl?: string, apiKey?: string) {
  if (!baseUrl || baseUrl.startsWith('/api/akshare')) {
    throw new Error('AkShare需要有效的baseUrl配置，当前使用fallback数据源');
  }
}
```

### 2. Tushare 修复
```typescript
// 修复前：使用无效的demo token
constructor(apiKey: string = 'demo')

// 修复后：验证token有效性，无效时抛出错误进行fallback
constructor(apiKey?: string) {
  if (!apiKey || apiKey === 'demo' || apiKey.length < 10) {
    throw new Error('Tushare需要有效的API token，当前使用fallback数据源');
  }
}
```

### 3. HybridDataProvider 修复
```typescript
// 安全地创建数据源实例，处理构造函数错误
try {
  providerMap['akshare'] = new AkShareProvider(process.env.AKSHARE_BASE_URL, process.env.AKSHARE_API_KEY);
} catch (error) {
  console.warn('AkShare数据源不可用:', error.message);
  providerMap['akshare'] = null;
}

// 过滤掉null值，只使用可用的数据源
this.providers = usPreferences.map(name => providerMap[name])
  .filter((provider): provider is IStockDataProvider => provider !== null);
```

## 🎯 当前状态

- ✅ **系统正常运行**: 所有API返回200状态码
- ✅ **数据源fallback**: AkShare/Tushare不可用时自动切换到Sina/Tencent
- ✅ **错误处理**: 构造函数错误被正确捕获和处理
- ✅ **日志输出**: 不可用的数据源会输出警告信息
- ✅ **功能完整**: 美股、港股、A股数据正常获取

## 🔮 如需启用AkShare/Tushare

### AkShare配置
1. 搭建Python后端服务提供AkShare API
2. 设置环境变量：`AKSHARE_BASE_URL=http://your-akshare-service:8000`

### Tushare配置  
1. 访问 https://tushare.pro/register 注册账号
2. 获取API token
3. 设置环境变量：`TUSHARE_API_KEY=your_real_token`

## 📈 数据源优先级

当前系统会按以下顺序尝试数据源：

**美股/港股**: Sina → Tencent → AlphaVantage → IEXCloud → TwelveData → Polygon → Finnhub

**A股**: Sina → Tencent → NetEase

AkShare和Tushare配置正确后会排在最前面。
