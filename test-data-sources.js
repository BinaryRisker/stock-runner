/**
 * 数据源测试脚本
 * 测试每个数据源对美股、港股、A股的支持情况
 */

const axios = require('axios');

// 测试用的股票代码
const testStocks = {
  US: { symbol: 'AAPL', name: '苹果' },
  HK: { symbol: '00700', name: '腾讯控股' },
  CN: { symbol: '000001', name: '平安银行' }
};

// 数据源配置
const dataSources = {
  tushare: {
    name: 'Tushare',
    needsConfig: 'TUSHARE_API_KEY',
    supports: ['CN', 'HK', 'US'],
    free: false
  },
  akshare: {
    name: 'AkShare',
    needsConfig: 'AKSHARE_BASE_URL',
    supports: ['CN', 'HK', 'US'],
    free: true
  },
  sina: {
    name: '新浪财经',
    needsConfig: null,
    supports: ['CN', 'HK', 'US'],
    free: true
  },
  tencent: {
    name: '腾讯财经',
    needsConfig: null,
    supports: ['CN', 'HK', 'US'],
    free: true
  },
  netease: {
    name: '网易财经',
    needsConfig: null,
    supports: ['CN', 'HK'],
    free: true
  },
  alphavantage: {
    name: 'Alpha Vantage',
    needsConfig: 'ALPHA_VANTAGE_API_KEY',
    supports: ['US'],
    free: false
  },
  iexcloud: {
    name: 'IEX Cloud',
    needsConfig: 'IEX_CLOUD_API_KEY',
    supports: ['US'],
    free: false
  },
  finnhub: {
    name: 'Finnhub',
    needsConfig: 'FINNHUB_API_KEY',
    supports: ['US'],
    free: false
  },
  twelvedata: {
    name: 'Twelve Data',
    needsConfig: 'TWELVE_DATA_API_KEY',
    supports: ['US', 'HK'],
    free: false
  },
  polygon: {
    name: 'Polygon',
    needsConfig: 'POLYGON_API_KEY',
    supports: ['US'],
    free: false
  },
  yahoo: {
    name: 'Yahoo Finance',
    needsConfig: null,
    supports: ['US', 'HK'],
    free: true
  },
  tiantian: {
    name: '天天基金',
    needsConfig: 'TIANTIAN_FUND_BASE_URL',
    supports: ['CN', 'HK', 'US'],
    free: true
  }
};

async function testDataSource(market, symbol) {
  try {
    const response = await axios.get(`http://localhost:3000/api/stocks/quote?symbol=${symbol}&market=${market}`, {
      timeout: 10000
    });
    
    if (response.status === 200 && response.data) {
      const data = response.data;
      // 检查数据是否合理（不是明显的mock数据）
      const isMockData = data.price === 2025 || data.price === 0 || !data.name || data.name.includes('?');
      
      return {
        success: true,
        data: {
          symbol: data.symbol,
          name: data.name,
          price: data.price,
          change: data.change,
          volume: data.volume,
          currency: data.currency
        },
        isMockData: isMockData
      };
    }
    return { success: false, error: 'Invalid response data' };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('=== 数据源测试报告 ===\n');
  
  const results = {};
  
  // 测试每个市场
  for (const [market, stock] of Object.entries(testStocks)) {
    console.log(`测试 ${market} 市场 - ${stock.symbol} (${stock.name})`);
    const result = await testDataSource(market, stock.symbol);
    
    results[market] = result;
    
    if (result.success) {
      console.log(`✅ 成功获取数据:`);
      console.log(`   价格: ${result.data.currency}${result.data.price}`);
      console.log(`   涨跌: ${result.data.change > 0 ? '+' : ''}${result.data.change}`);
      console.log(`   成交量: ${result.data.volume.toLocaleString()}`);
      console.log(`   股票名称: ${result.data.name}`);
      
      if (result.isMockData) {
        console.log(`⚠️  警告: 疑似mock数据`);
      }
    } else {
      console.log(`❌ 获取失败: ${result.error}`);
    }
    console.log('');
  }
  
  // 生成汇总表格
  console.log('\n=== 数据源支持汇总 ===');
  console.log('| 数据源 | 美股(US) | 港股(HK) | A股(CN) | 需要配置 | 免费 |');
  console.log('|--------|----------|----------|---------|----------|------|');
  
  for (const [key, source] of Object.entries(dataSources)) {
    const us = source.supports.includes('US') ? '✅' : '❌';
    const hk = source.supports.includes('HK') ? '✅' : '❌';
    const cn = source.supports.includes('CN') ? '✅' : '❌';
    const config = source.needsConfig || '无';
    const free = source.free ? '✅' : '❌';
    
    console.log(`| ${source.name} | ${us} | ${hk} | ${cn} | ${config} | ${free} |`);
  }
  
  console.log('\n=== 当前测试结果 ===');
  console.log(`美股 (AAPL): ${results.US.success ? '✅ 可用' : '❌ 不可用'} ${results.US.isMockData ? '(疑似mock数据)' : ''}`);
  console.log(`港股 (00700): ${results.HK.success ? '✅ 可用' : '❌ 不可用'} ${results.HK.isMockData ? '(疑似mock数据)' : ''}`);
  console.log(`A股 (000001): ${results.CN.success ? '✅ 可用' : '❌ 不可用'} ${results.CN.isMockData ? '(疑似mock数据)' : ''}`);
}

main().catch(console.error);
