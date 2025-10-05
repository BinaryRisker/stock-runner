/**
 * 国际化配置
 * 支持简体中文、繁体中文、英文
 */

export type Locale = 'zh-CN' | 'zh-TW' | 'en';

export interface TranslationKeys {
  // 通用
  loading: string;
  error: string;
  save: string;
  cancel: string;
  confirm: string;
  reset: string;
  add: string;
  delete: string;
  edit: string;
  search: string;
  filter: string;
  sort: string;
  all: string;
  active: string;
  inactive: string;
  total: string;
  
  // 导航
  dashboard: string;
  watchlist: string;
  aiAnalysis: string;
  alerts: string;
  
  // 首页
  professionalTradingDashboard: string;
  liveMarketData: string;
  realTimeAnalytics: string;
  aiInsights: string;
  globalMarkets: string;
  searchStocks: string;
  refreshPortfolio: string;
  marketOverview: string;
  portfolioValue: string;
  totalMarketCap: string;
  winners: string;
  positiveMovement: string;
  losers: string;
  negativeMovement: string;
  volume: string;
  totalTraded: string;
  livePositions: string;
  addPosition: string;
  noStockData: string;
  retryFetch: string;
  
  // 股票信息
  high: string;
  low: string;
  open: string;
  close: string;
  previousClose: string;
  change: string;
  changePercent: string;
  marketCap: string;
  
  // Watchlist 页面
  myWatchlist: string;
  manageAndMonitorStocks: string;
  addStock: string;
  groupFilter: string;
  quickActions: string;
  newGroup: string;
  batchDelete: string;
  searchWatchlist: string;
  up: string;
  down: string;
  avgChange: string;
  noMatchingStocks: string;
  watchlistEmpty: string;
  tryOtherKeywords: string;
  addStocksToStart: string;
  
  // Alerts 页面
  alertCenter: string;
  setAndManageAlerts: string;
  newAlert: string;
  totalAlerts: string;
  triggered: string;
  paused: string;
  priceAlert: string;
  changePercentAlert: string;
  technicalAlert: string;
  createdOn: string;
  noAlerts: string;
  noActiveAlerts: string;
  noTriggeredAlerts: string;
  createFirstAlert: string;
  tryOtherFilters: string;
  
  // AI Chat 页面
  aiIntelligentAnalysis: string;
  professionalStockAnalysisAI: string;
  quickAnalysis: string;
  technicalAnalysis: string;
  fundamentalAnalysis: string;
  investmentAdvice: string;
  popularQuestions: string;
  aiThinking: string;
  enterQuestion: string;
  pressEnterToSend: string;
  aiAssistantOnline: string;
  aiWelcomeMessage: string;
  suggestedQuestion1: string;
  suggestedQuestion2: string;
  suggestedQuestion3: string;
  suggestedQuestion4: string;
  suggestedQuestion5: string;
  suggestedQuestion6: string;
  technicalAnalysisPrompt: string;
  fundamentalAnalysisPrompt: string;
  investmentAdvicePrompt: string;
  
  // 设置页
  settings: string;
  personalizeExperience: string;
  accountSettings: string;
  username: string;
  email: string;
  accountType: string;
  freeUser: string;
  upgradeToProversion: string;
  notificationSettings: string;
  emailNotifications: string;
  emailNotificationsDesc: string;
  pushNotifications: string;
  pushNotificationsDesc: string;
  priceAlerts: string;
  priceAlertsDesc: string;
  weeklyReport: string;
  weeklyReportDesc: string;
  enable: string;
  displaySettings: string;
  themeMode: string;
  lightMode: string;
  darkMode: string;
  systemMode: string;
  stockColors: string;
  chineseStyle: string;
  redUpGreenDown: string;
  americanStyle: string;
  greenUpRedDown: string;
  defaultCurrency: string;
  chineseYuan: string;
  usDollar: string;
  hongKongDollar: string;
  timeFormat: string;
  twentyFourHour: string;
  twelveHour: string;
  tradingSettings: string;
  dataRefreshRate: string;
  autoRefresh: string;
  autoRefreshDesc: string;
  refreshInterval: string;
  refreshIntervalDesc: string;
  fiveSeconds: string;
  tenSeconds: string;
  thirtySeconds: string;
  oneMinute: string;
  fiveMinutes: string;
  highFrequency: string;
  fast: string;
  standard: string;
  energySaving: string;
  lowFrequency: string;
  dataSourcePriority: string;
  privacySettings: string;
  dataCollection: string;
  dataCollectionDesc: string;
  analytics: string;
  analyticsDesc: string;
  marketing: string;
  marketingDesc: string;
  resetToDefault: string;
  saveSettings: string;
  settingsSaved: string;
  saveSettingsFailed: string;
  confirmReset: string;
  
  // 股票分组
  stockGroups: {
    technology: string;
    hongKongStocks: string;
    consumerStocks: string;
    usStocks: string;
    aStocks: string;
    financialStocks: string;
    energyStocks: string;
    healthcareStocks: string;
    industrialStocks: string;
  };
  
  // 币种
  currency: {
    USD: string;
    CNY: string;
    HKD: string;
    EUR: string;
    GBP: string;
    JPY: string;
  };
  
  // 市场
  market: {
    US: string;
    HK: string;
    CN: string;
  };
}

export const translations: Record<Locale, TranslationKeys> = {
  'zh-CN': {
    // 通用
    loading: '加载中...',
    error: '错误',
    save: '保存',
    cancel: '取消',
    confirm: '确认',
    reset: '重置',
    add: '添加',
    delete: '删除',
    edit: '编辑',
    search: '搜索',
    filter: '筛选',
    sort: '排序',
    all: '全部',
    active: '活跃',
    inactive: '暂停',
    total: '总计',
    
    // 导航
    dashboard: '仪表板',
    watchlist: '关注列表',
    aiAnalysis: 'AI分析',
    alerts: '预警',
    
    // 首页
    professionalTradingDashboard: '专业交易仪表板',
    liveMarketData: '实时市场数据',
    realTimeAnalytics: '实时分析',
    aiInsights: 'AI洞察',
    globalMarkets: '全球市场',
    searchStocks: '搜索股票、加密货币、外汇...',
    refreshPortfolio: '刷新投资组合',
    marketOverview: '市场概览',
    portfolioValue: '投资组合价值',
    totalMarketCap: '总市值',
    winners: '上涨',
    positiveMovement: '正向变动',
    losers: '下跌',
    negativeMovement: '负向变动',
    volume: '成交量',
    totalTraded: '总成交',
    livePositions: '实时持仓',
    addPosition: '添加持仓',
    noStockData: '暂无股票数据',
    retryFetch: '重新获取',
    
    // 股票信息
    high: '最高',
    low: '最低',
    open: '开盘',
    close: '收盘',
    previousClose: '昨收',
    change: '涨跌',
    changePercent: '涨跌幅',
    marketCap: '市值',
    
    // Watchlist 页面
    myWatchlist: '我的自选股',
    manageAndMonitorStocks: '管理和监控您关注的股票',
    addStock: '添加股票',
    groupFilter: '分组筛选',
    quickActions: '快速操作',
    newGroup: '新建分组',
    batchDelete: '批量删除',
    searchWatchlist: '搜索自选股...',
    up: '上涨',
    down: '下跌',
    avgChange: '平均涨幅',
    noMatchingStocks: '未找到匹配的股票',
    watchlistEmpty: '自选股为空',
    tryOtherKeywords: '尝试使用其他关键词搜索',
    addStocksToStart: '添加一些股票到自选股开始监控',
    
    // Alerts 页面
    alertCenter: '预警中心',
    setAndManageAlerts: '设置和管理您的股票价格预警',
    newAlert: '新建预警',
    totalAlerts: '总预警',
    triggered: '已触发',
    paused: '已暂停',
    priceAlert: '价格预警',
    changePercentAlert: '涨跌幅预警',
    technicalAlert: '技术指标预警',
    createdOn: '创建于',
    noAlerts: '暂无预警',
    noActiveAlerts: '暂无活跃预警',
    noTriggeredAlerts: '暂无触发的预警',
    createFirstAlert: '创建您的第一个股票预警',
    tryOtherFilters: '尝试切换其他筛选条件',
    
    // AI Chat 页面
    aiIntelligentAnalysis: 'AI智能分析',
    professionalStockAnalysisAI: '专业的股票分析AI助手，为您提供深度投资洞察',
    quickAnalysis: '快速分析',
    technicalAnalysis: '技术分析',
    fundamentalAnalysis: '基本面分析',
    investmentAdvice: '投资建议',
    popularQuestions: '热门问题',
    aiThinking: 'AI正在思考...',
    enterQuestion: '输入您的问题，比如：分析一下苹果股票...',
    pressEnterToSend: '按 Enter 发送，Shift + Enter 换行',
    aiAssistantOnline: 'AI助手在线',
    aiWelcomeMessage: '您好！我是您的AI股票分析助手。我可以帮您分析股票的技术面、基本面，提供投资建议，并回答各种股票相关问题。请告诉我您想了解什么？',
    suggestedQuestion1: '分析一下苹果股票的技术面',
    suggestedQuestion2: '现在适合买入特斯拉吗？',
    suggestedQuestion3: '腾讯和阿里巴巴哪个更有投资价值？',
    suggestedQuestion4: '美股科技股的整体走势如何？',
    suggestedQuestion5: '如何设置合理的止损位？',
    suggestedQuestion6: '当前市场有什么投资机会？',
    technicalAnalysisPrompt: '请帮我分析一下 AAPL 的技术指标',
    fundamentalAnalysisPrompt: '分析一下腾讯的基本面情况',
    investmentAdvicePrompt: '现在有什么好的投资建议吗？',
    
    // 设置页
    settings: '设置',
    personalizeExperience: '个性化您的Stock Runner体验',
    accountSettings: '账户设置',
    username: '用户名',
    email: '邮箱',
    accountType: '账户类型',
    freeUser: '免费用户',
    upgradeToProversion: '升级到高级版',
    notificationSettings: '通知设置',
    emailNotifications: '邮件通知',
    emailNotificationsDesc: '接收重要的股票预警和更新',
    pushNotifications: '推送通知',
    pushNotificationsDesc: '实时股票价格预警推送',
    priceAlerts: '价格预警',
    priceAlertsDesc: '当股票达到设定价格时通知',
    weeklyReport: '周报',
    weeklyReportDesc: '每周投资组合表现报告',
    enable: '开启',
    displaySettings: '显示设置',
    themeMode: '主题模式',
    lightMode: '浅色模式',
    darkMode: '深色模式',
    systemMode: '跟随系统',
    stockColors: '股票涨跌颜色',
    chineseStyle: '中式配色',
    redUpGreenDown: '红涨绿跌',
    americanStyle: '美式配色',
    greenUpRedDown: '绿涨红跌',
    defaultCurrency: '默认货币',
    chineseYuan: '人民币',
    usDollar: '美元',
    hongKongDollar: '港币',
    timeFormat: '时间格式',
    twentyFourHour: '24小时制',
    twelveHour: '12小时制',
    tradingSettings: '交易设置',
    dataRefreshRate: '数据刷新频率',
    autoRefresh: '自动刷新',
    autoRefreshDesc: '启用股票数据自动刷新',
    refreshInterval: '刷新间隔',
    refreshIntervalDesc: '注意：高频刷新可能会消耗更多API配额',
    fiveSeconds: '5秒',
    tenSeconds: '10秒',
    thirtySeconds: '30秒',
    oneMinute: '1分钟',
    fiveMinutes: '5分钟',
    highFrequency: '高频',
    fast: '快速',
    standard: '标准',
    energySaving: '节能',
    lowFrequency: '低频',
    dataSourcePriority: '数据源优先级',
    privacySettings: '隐私设置',
    dataCollection: '数据收集',
    dataCollectionDesc: '允许收集使用数据以改善服务',
    analytics: '分析统计',
    analyticsDesc: '允许匿名使用统计分析',
    marketing: '营销推广',
    marketingDesc: '接收产品更新和营销信息',
    resetToDefault: '重置默认',
    saveSettings: '保存设置',
    settingsSaved: '设置已保存！',
    saveSettingsFailed: '保存设置失败，请重试',
    confirmReset: '确定要重置所有设置到默认值吗？',
    
    // 股票分组
    stockGroups: {
      technology: '科技股',
      hongKongStocks: '港股',
      consumerStocks: '消费股',
      usStocks: '美股',
      aStocks: 'A股',
      financialStocks: '金融股',
      energyStocks: '能源股',
      healthcareStocks: '医疗股',
      industrialStocks: '工业股',
    },
    
    // 币种
    currency: {
      USD: '美元',
      CNY: '人民币',
      HKD: '港币',
      EUR: '欧元',
      GBP: '英镑',
      JPY: '日元',
    },
    
    // 市场
    market: {
      US: '美股',
      HK: '港股',
      CN: 'A股',
    },
  },
  
  'zh-TW': {
    // 通用
    loading: '載入中...',
    error: '錯誤',
    save: '儲存',
    cancel: '取消',
    confirm: '確認',
    reset: '重設',
    add: '新增',
    delete: '刪除',
    edit: '編輯',
    search: '搜尋',
    filter: '篩選',
    sort: '排序',
    all: '全部',
    active: '活躍',
    inactive: '暫停',
    total: '總計',
    
    // 导航
    dashboard: '儀表板',
    watchlist: '關注清單',
    aiAnalysis: 'AI分析',
    alerts: '預警',
    
    // 首页
    professionalTradingDashboard: '專業交易儀表板',
    liveMarketData: '即時市場數據',
    realTimeAnalytics: '即時分析',
    aiInsights: 'AI洞察',
    globalMarkets: '全球市場',
    searchStocks: '搜尋股票、加密貨幣、外匯...',
    refreshPortfolio: '重新整理投資組合',
    marketOverview: '市場概覽',
    portfolioValue: '投資組合價值',
    totalMarketCap: '總市值',
    winners: '上漲',
    positiveMovement: '正向變動',
    losers: '下跌',
    negativeMovement: '負向變動',
    volume: '成交量',
    totalTraded: '總成交',
    livePositions: '即時持倉',
    addPosition: '新增持倉',
    noStockData: '暫無股票數據',
    retryFetch: '重新取得',
    
    // 股票信息
    high: '最高',
    low: '最低',
    open: '開盤',
    close: '收盤',
    previousClose: '昨收',
    change: '漲跌',
    changePercent: '漲跌幅',
    marketCap: '市值',
    
    // Watchlist 页面
    myWatchlist: '我的自選股',
    manageAndMonitorStocks: '管理和監控您關注的股票',
    addStock: '新增股票',
    groupFilter: '分組篩選',
    quickActions: '快速操作',
    newGroup: '新建分組',
    batchDelete: '批量刪除',
    searchWatchlist: '搜尋自選股...',
    up: '上漲',
    down: '下跌',
    avgChange: '平均漲幅',
    noMatchingStocks: '未找到匹配的股票',
    watchlistEmpty: '自選股為空',
    tryOtherKeywords: '嘗試使用其他關鍵詞搜尋',
    addStocksToStart: '新增一些股票到自選股開始監控',
    
    // Alerts 页面
    alertCenter: '預警中心',
    setAndManageAlerts: '設定和管理您的股票價格預警',
    newAlert: '新建預警',
    totalAlerts: '總預警',
    triggered: '已觸發',
    paused: '已暫停',
    priceAlert: '價格預警',
    changePercentAlert: '漲跌幅預警',
    technicalAlert: '技術指標預警',
    createdOn: '建立於',
    noAlerts: '暫無預警',
    noActiveAlerts: '暫無活躍預警',
    noTriggeredAlerts: '暫無觸發的預警',
    createFirstAlert: '建立您的第一個股票預警',
    tryOtherFilters: '嘗試切換其他篩選條件',
    
    // AI Chat 页面
    aiIntelligentAnalysis: 'AI智能分析',
    professionalStockAnalysisAI: '專業的股票分析AI助手，為您提供深度投資洞察',
    quickAnalysis: '快速分析',
    technicalAnalysis: '技術分析',
    fundamentalAnalysis: '基本面分析',
    investmentAdvice: '投資建議',
    popularQuestions: '熱門問題',
    aiThinking: 'AI正在思考...',
    enterQuestion: '輸入您的問題，比如：分析一下蘋果股票...',
    pressEnterToSend: '按 Enter 發送，Shift + Enter 換行',
    aiAssistantOnline: 'AI助手在線',
    aiWelcomeMessage: '您好！我是您的AI股票分析助手。我可以幫您分析股票的技術面、基本面，提供投資建議，並回答各種股票相關問題。請告訴我您想了解什麼？',
    suggestedQuestion1: '分析一下蘋果股票的技術面',
    suggestedQuestion2: '現在適合買入特斯拉嗎？',
    suggestedQuestion3: '騰訊和阿里巴巴哪個更有投資價值？',
    suggestedQuestion4: '美股科技股的整體走勢如何？',
    suggestedQuestion5: '如何設定合理的止損位？',
    suggestedQuestion6: '當前市場有什麼投資機會？',
    technicalAnalysisPrompt: '請幫我分析一下 AAPL 的技術指標',
    fundamentalAnalysisPrompt: '分析一下騰訊的基本面情況',
    investmentAdvicePrompt: '現在有什麼好的投資建議嗎？',
    
    // 设置页
    settings: '設定',
    personalizeExperience: '個性化您的Stock Runner體驗',
    accountSettings: '帳戶設定',
    username: '使用者名稱',
    email: '電子郵件',
    accountType: '帳戶類型',
    freeUser: '免費用戶',
    upgradeToProversion: '升級到進階版',
    notificationSettings: '通知設定',
    emailNotifications: '電子郵件通知',
    emailNotificationsDesc: '接收重要的股票預警和更新',
    pushNotifications: '推播通知',
    pushNotificationsDesc: '即時股票價格預警推播',
    priceAlerts: '價格預警',
    priceAlertsDesc: '當股票達到設定價格時通知',
    weeklyReport: '週報',
    weeklyReportDesc: '每週投資組合表現報告',
    enable: '開啟',
    displaySettings: '顯示設定',
    themeMode: '主題模式',
    lightMode: '淺色模式',
    darkMode: '深色模式',
    systemMode: '跟隨系統',
    stockColors: '股票漲跌顏色',
    chineseStyle: '中式配色',
    redUpGreenDown: '紅漲綠跌',
    americanStyle: '美式配色',
    greenUpRedDown: '綠漲紅跌',
    defaultCurrency: '預設貨幣',
    chineseYuan: '人民幣',
    usDollar: '美元',
    hongKongDollar: '港幣',
    timeFormat: '時間格式',
    twentyFourHour: '24小時制',
    twelveHour: '12小時制',
    tradingSettings: '交易設定',
    dataRefreshRate: '數據刷新頻率',
    autoRefresh: '自動刷新',
    autoRefreshDesc: '啟用股票數據自動刷新',
    refreshInterval: '刷新間隔',
    refreshIntervalDesc: '注意：高頻刷新可能會消耗更多API配額',
    fiveSeconds: '5秒',
    tenSeconds: '10秒',
    thirtySeconds: '30秒',
    oneMinute: '1分鐘',
    fiveMinutes: '5分鐘',
    highFrequency: '高頻',
    fast: '快速',
    standard: '標準',
    energySaving: '節能',
    lowFrequency: '低頻',
    dataSourcePriority: '數據源優先級',
    privacySettings: '隱私設定',
    dataCollection: '數據收集',
    dataCollectionDesc: '允許收集使用數據以改善服務',
    analytics: '分析統計',
    analyticsDesc: '允許匿名使用統計分析',
    marketing: '行銷推廣',
    marketingDesc: '接收產品更新和行銷資訊',
    resetToDefault: '重設預設',
    saveSettings: '儲存設定',
    settingsSaved: '設定已儲存！',
    saveSettingsFailed: '儲存設定失敗，請重試',
    confirmReset: '確定要重設所有設定到預設值嗎？',
    
    // 股票分组
    stockGroups: {
      technology: '科技股',
      hongKongStocks: '港股',
      consumerStocks: '消費股',
      usStocks: '美股',
      aStocks: 'A股',
      financialStocks: '金融股',
      energyStocks: '能源股',
      healthcareStocks: '醫療股',
      industrialStocks: '工業股',
    },
    
    // 币种
    currency: {
      USD: '美元',
      CNY: '人民幣',
      HKD: '港幣',
      EUR: '歐元',
      GBP: '英鎊',
      JPY: '日圓',
    },
    
    // 市场
    market: {
      US: '美股',
      HK: '港股',
      CN: 'A股',
    },
  },
  
  'en': {
    // 通用
    loading: 'Loading...',
    error: 'Error',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    reset: 'Reset',
    add: 'Add',
    delete: 'Delete',
    edit: 'Edit',
    search: 'Search',
    filter: 'Filter',
    sort: 'Sort',
    all: 'All',
    active: 'Active',
    inactive: 'Inactive',
    total: 'Total',
    
    // 导航
    dashboard: 'Dashboard',
    watchlist: 'Watchlist',
    aiAnalysis: 'AI Analysis',
    alerts: 'Alerts',
    
    // 首页
    professionalTradingDashboard: 'Professional Trading Dashboard',
    liveMarketData: 'Live Market Data',
    realTimeAnalytics: 'Real-time Analytics',
    aiInsights: 'AI Insights',
    globalMarkets: 'Global Markets',
    searchStocks: 'Search stocks, crypto, forex...',
    refreshPortfolio: 'Refresh Portfolio',
    marketOverview: 'Market Overview',
    portfolioValue: 'Portfolio Value',
    totalMarketCap: 'Total Market Cap',
    winners: 'Winners',
    positiveMovement: 'Positive Movement',
    losers: 'Losers',
    negativeMovement: 'Negative Movement',
    volume: 'Volume',
    totalTraded: 'Total Traded',
    livePositions: 'Live Positions',
    addPosition: 'Add Position',
    noStockData: 'No Stock Data Available',
    retryFetch: 'Retry Fetch',
    
    // 股票信息
    high: 'High',
    low: 'Low',
    open: 'Open',
    close: 'Close',
    previousClose: 'Prev Close',
    change: 'Change',
    changePercent: 'Change %',
    marketCap: 'Market Cap',
    
    // Watchlist 页面
    myWatchlist: 'My Watchlist',
    manageAndMonitorStocks: 'Manage and monitor your favorite stocks',
    addStock: 'Add Stock',
    groupFilter: 'Group Filter',
    quickActions: 'Quick Actions',
    newGroup: 'New Group',
    batchDelete: 'Batch Delete',
    searchWatchlist: 'Search watchlist...',
    up: 'Up',
    down: 'Down',
    avgChange: 'Avg Change',
    noMatchingStocks: 'No matching stocks found',
    watchlistEmpty: 'Watchlist is empty',
    tryOtherKeywords: 'Try using other keywords',
    addStocksToStart: 'Add some stocks to your watchlist to start monitoring',
    
    // Alerts 页面
    alertCenter: 'Alert Center',
    setAndManageAlerts: 'Set and manage your stock price alerts',
    newAlert: 'New Alert',
    totalAlerts: 'Total Alerts',
    triggered: 'Triggered',
    paused: 'Paused',
    priceAlert: 'Price Alert',
    changePercentAlert: 'Change % Alert',
    technicalAlert: 'Technical Alert',
    createdOn: 'Created on',
    noAlerts: 'No alerts',
    noActiveAlerts: 'No active alerts',
    noTriggeredAlerts: 'No triggered alerts',
    createFirstAlert: 'Create your first stock alert',
    tryOtherFilters: 'Try switching to other filter conditions',
    
    // AI Chat 页面
    aiIntelligentAnalysis: 'AI Intelligent Analysis',
    professionalStockAnalysisAI: 'Professional stock analysis AI assistant providing deep investment insights',
    quickAnalysis: 'Quick Analysis',
    technicalAnalysis: 'Technical Analysis',
    fundamentalAnalysis: 'Fundamental Analysis',
    investmentAdvice: 'Investment Advice',
    popularQuestions: 'Popular Questions',
    aiThinking: 'AI is thinking...',
    enterQuestion: 'Enter your question, e.g.: Analyze Apple stock...',
    pressEnterToSend: 'Press Enter to send, Shift + Enter for new line',
    aiAssistantOnline: 'AI Assistant Online',
    aiWelcomeMessage: 'Hello! I\'m your AI stock analysis assistant. I can help you analyze technical and fundamental aspects of stocks, provide investment advice, and answer various stock-related questions. What would you like to know?',
    suggestedQuestion1: 'Analyze Apple stock\'s technical indicators',
    suggestedQuestion2: 'Is it a good time to buy Tesla now?',
    suggestedQuestion3: 'Which has more investment value: Tencent or Alibaba?',
    suggestedQuestion4: 'How is the overall trend of US tech stocks?',
    suggestedQuestion5: 'How to set reasonable stop-loss levels?',
    suggestedQuestion6: 'What investment opportunities are there in the current market?',
    technicalAnalysisPrompt: 'Please help me analyze AAPL\'s technical indicators',
    fundamentalAnalysisPrompt: 'Analyze Tencent\'s fundamental situation',
    investmentAdvicePrompt: 'Do you have any good investment advice now?',
    
    // 设置页
    settings: 'Settings',
    personalizeExperience: 'Personalize your Stock Runner experience',
    accountSettings: 'Account Settings',
    username: 'Username',
    email: 'Email',
    accountType: 'Account Type',
    freeUser: 'Free User',
    upgradeToProversion: 'Upgrade to Pro',
    notificationSettings: 'Notification Settings',
    emailNotifications: 'Email Notifications',
    emailNotificationsDesc: 'Receive important stock alerts and updates',
    pushNotifications: 'Push Notifications',
    pushNotificationsDesc: 'Real-time stock price alert notifications',
    priceAlerts: 'Price Alerts',
    priceAlertsDesc: 'Notify when stocks reach set prices',
    weeklyReport: 'Weekly Report',
    weeklyReportDesc: 'Weekly portfolio performance reports',
    enable: 'Enable',
    displaySettings: 'Display Settings',
    themeMode: 'Theme Mode',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    systemMode: 'System Mode',
    stockColors: 'Stock Colors',
    chineseStyle: 'Chinese Style',
    redUpGreenDown: 'Red Up, Green Down',
    americanStyle: 'American Style',
    greenUpRedDown: 'Green Up, Red Down',
    defaultCurrency: 'Default Currency',
    chineseYuan: 'Chinese Yuan',
    usDollar: 'US Dollar',
    hongKongDollar: 'Hong Kong Dollar',
    timeFormat: 'Time Format',
    twentyFourHour: '24-hour',
    twelveHour: '12-hour',
    tradingSettings: 'Trading Settings',
    dataRefreshRate: 'Data Refresh Rate',
    autoRefresh: 'Auto Refresh',
    autoRefreshDesc: 'Enable automatic stock data refresh',
    refreshInterval: 'Refresh Interval',
    refreshIntervalDesc: 'Note: High frequency refresh may consume more API quota',
    fiveSeconds: '5 seconds',
    tenSeconds: '10 seconds',
    thirtySeconds: '30 seconds',
    oneMinute: '1 minute',
    fiveMinutes: '5 minutes',
    highFrequency: 'High Frequency',
    fast: 'Fast',
    standard: 'Standard',
    energySaving: 'Energy Saving',
    lowFrequency: 'Low Frequency',
    dataSourcePriority: 'Data Source Priority',
    privacySettings: 'Privacy Settings',
    dataCollection: 'Data Collection',
    dataCollectionDesc: 'Allow usage data collection to improve service',
    analytics: 'Analytics',
    analyticsDesc: 'Allow anonymous usage analytics',
    marketing: 'Marketing',
    marketingDesc: 'Receive product updates and marketing information',
    resetToDefault: 'Reset to Default',
    saveSettings: 'Save Settings',
    settingsSaved: 'Settings saved!',
    saveSettingsFailed: 'Failed to save settings, please try again',
    confirmReset: 'Are you sure you want to reset all settings to default values?',
    
    // 股票分组
    stockGroups: {
      technology: 'Technology Stocks',
      hongKongStocks: 'Hong Kong Stocks',
      consumerStocks: 'Consumer Stocks',
      usStocks: 'US Stocks',
      aStocks: 'A-Shares',
      financialStocks: 'Financial Stocks',
      energyStocks: 'Energy Stocks',
      healthcareStocks: 'Healthcare Stocks',
      industrialStocks: 'Industrial Stocks',
    },
    
    // 币种
    currency: {
      USD: 'US Dollar',
      CNY: 'Chinese Yuan',
      HKD: 'Hong Kong Dollar',
      EUR: 'Euro',
      GBP: 'British Pound',
      JPY: 'Japanese Yen',
    },
    
    // 市场
    market: {
      US: 'US Stocks',
      HK: 'HK Stocks',
      CN: 'CN Stocks',
    },
  },
};

export function getTranslation(locale: Locale): TranslationKeys {
  return translations[locale] || translations['en'];
}
