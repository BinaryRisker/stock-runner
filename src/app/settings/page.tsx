"use client"

import React, { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Settings,
  User,
  Bell,
  Palette,
  Globe,
  Shield,
  Database,
  Smartphone,
  Mail,
  Moon,
  Sun,
  Monitor,
  Check
} from "lucide-react"
import { useTheme } from "@/components/theme-provider"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sms: false,
      priceAlerts: true,
      newsUpdates: false,
      weeklyReport: true
    },
    display: {
      stockColors: 'cn', // 'cn' for Chinese style (red up, green down), 'us' for US style
      currency: 'CNY',
      language: 'zh-CN',
      timeFormat: '24h'
    },
    privacy: {
      dataCollection: true,
      analytics: true,
      marketing: false
    },
    trading: {
      refreshInterval: 30000, // 刷新间隔（毫秒）
      autoRefresh: true,
      dataSources: {
        US: ['sina', 'alphavantage', 'finnhub'], // 美股数据源优先级
        HK: ['sina', 'tencent', 'alphavantage'], // 港股数据源优先级
        CN: ['sina', 'tencent', 'netease'] // A股数据源优先级
      }
    }
  })

  const updateSetting = (category: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [key]: value
      }
    }))
  }

  const saveSettings = () => {
    try {
      localStorage.setItem('stockRunnerSettings', JSON.stringify(settings))
      alert('设置已保存！')
    } catch (error) {
      console.error('保存设置失败:', error)
      alert('保存设置失败，请重试')
    }
  }

  const resetSettings = () => {
    if (confirm('确定要重置所有设置到默认值吗？')) {
      const defaultSettings = {
        notifications: {
          email: true,
          push: true,
          sms: false,
          priceAlerts: true,
          newsUpdates: false,
          weeklyReport: true
        },
        display: {
          stockColors: 'cn',
          currency: 'CNY',
          language: 'zh-CN',
          timeFormat: '24h'
        },
        privacy: {
          dataCollection: true,
          analytics: true,
          marketing: false
        },
        trading: {
          refreshInterval: 30000,
          autoRefresh: true,
          dataSources: {
            US: ['sina', 'alphavantage', 'finnhub'],
            HK: ['sina', 'tencent', 'alphavantage'],
            CN: ['sina', 'tencent', 'netease']
          }
        }
      }
      setSettings(defaultSettings)
      localStorage.removeItem('stockRunnerSettings')
    }
  }

  // 加载保存的设置
  React.useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('stockRunnerSettings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        setSettings(prev => ({ ...prev, ...parsed }))
      }
    } catch (error) {
      console.error('加载设置失败:', error)
    }
  }, [])

  const themeOptions = [
    { value: 'light' as const, label: '浅色模式', icon: Sun },
    { value: 'dark' as const, label: '深色模式', icon: Moon },
    { value: 'system' as const, label: '跟随系统', icon: Monitor }
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* 页面标题 */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Settings className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              设置
            </h1>
            <p className="text-muted-foreground">
              个性化您的Stock Runner体验
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* 账户设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>账户设置</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">用户名</label>
                  <Input placeholder="输入用户名" defaultValue="投资者" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">邮箱</label>
                  <Input placeholder="输入邮箱地址" defaultValue="user@example.com" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <h4 className="font-medium">账户类型</h4>
                  <p className="text-sm text-muted-foreground">当前为免费用户</p>
                </div>
                <Button variant="outline">
                  升级到高级版
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 通知设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>通知设置</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'email', label: '邮件通知', desc: '接收重要的股票预警和更新', icon: Mail },
                { key: 'push', label: '推送通知', desc: '实时股票价格预警推送', icon: Smartphone },
                { key: 'priceAlerts', label: '价格预警', desc: '当股票达到设定价格时通知', icon: Bell },
                { key: 'weeklyReport', label: '周报', desc: '每周投资组合表现报告', icon: Database }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-sm text-muted-foreground">{item.desc}</div>
                    </div>
                  </div>
                  <Button
                    variant={settings.notifications[item.key as keyof typeof settings.notifications] ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSetting('notifications', item.key, !settings.notifications[item.key as keyof typeof settings.notifications])}
                  >
                    {settings.notifications[item.key as keyof typeof settings.notifications] ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      "开启"
                    )}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 显示设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="h-5 w-5" />
                <span>显示设置</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 主题设置 */}
              <div>
                <h4 className="font-medium mb-3">主题模式</h4>
                <div className="grid grid-cols-3 gap-3">
                  {themeOptions.map((option) => (
                    <button
                      key={option.value}
                      className={`flex flex-col items-center space-y-2 p-4 rounded-lg border-2 transition-colors ${
                        theme === option.value 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setTheme(option.value)}
                    >
                      <option.icon className="h-6 w-6" />
                      <span className="text-sm font-medium">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 股票颜色设置 */}
              <div>
                <h4 className="font-medium mb-3">股票涨跌颜色</h4>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    className={`flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${
                      settings.display.stockColors === 'cn' 
                        ? 'border-primary bg-primary/10' 
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSetting('display', 'stockColors', 'cn')}
                  >
                    <div>
                      <div className="font-medium">中式配色</div>
                      <div className="text-sm text-muted-foreground">红涨绿跌</div>
                    </div>
                    <div className="flex space-x-1">
                      <div className="w-3 h-3 bg-red-500 rounded"></div>
                      <div className="w-3 h-3 bg-green-500 rounded"></div>
                    </div>
                  </button>
                  <button
                    className={`flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${
                      settings.display.stockColors === 'us' 
                        ? 'border-primary bg-primary/10' 
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSetting('display', 'stockColors', 'us')}
                  >
                    <div>
                      <div className="font-medium">美式配色</div>
                      <div className="text-sm text-muted-foreground">绿涨红跌</div>
                    </div>
                    <div className="flex space-x-1">
                      <div className="w-3 h-3 bg-green-500 rounded"></div>
                      <div className="w-3 h-3 bg-red-500 rounded"></div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 其他显示设置 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">默认货币</label>
                  <select 
                    className="w-full p-2 rounded-md border border-input bg-background"
                    value={settings.display.currency}
                    onChange={(e) => updateSetting('display', 'currency', e.target.value)}
                  >
                    <option value="CNY">人民币 (CNY)</option>
                    <option value="USD">美元 (USD)</option>
                    <option value="HKD">港币 (HKD)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">时间格式</label>
                  <select 
                    className="w-full p-2 rounded-md border border-input bg-background"
                    value={settings.display.timeFormat}
                    onChange={(e) => updateSetting('display', 'timeFormat', e.target.value)}
                  >
                    <option value="24h">24小时制</option>
                    <option value="12h">12小时制</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 交易设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>交易设置</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 刷新频率设置 */}
              <div>
                <h4 className="font-medium mb-3">数据刷新频率</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">自动刷新</div>
                      <div className="text-sm text-muted-foreground">启用股票数据自动刷新</div>
                    </div>
                    <Button
                      variant={settings.trading.autoRefresh ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateSetting('trading', 'autoRefresh', !settings.trading.autoRefresh)}
                    >
                      {settings.trading.autoRefresh ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        "开启"
                      )}
                    </Button>
                  </div>
                  
                  {settings.trading.autoRefresh && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">刷新间隔</label>
                      <select 
                        className="w-full p-2 rounded-md border border-input bg-background"
                        value={settings.trading.refreshInterval}
                        onChange={(e) => updateSetting('trading', 'refreshInterval', parseInt(e.target.value))}
                      >
                        <option value={5000}>5秒（高频）</option>
                        <option value={10000}>10秒（快速）</option>
                        <option value={30000}>30秒（标准）</option>
                        <option value={60000}>1分钟（节能）</option>
                        <option value={300000}>5分钟（低频）</option>
                      </select>
                      <div className="text-xs text-muted-foreground mt-1">
                        注意：高频刷新可能会消耗更多API配额
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 数据源优先级设置 */}
              <div>
                <h4 className="font-medium mb-3">数据源优先级</h4>
                <div className="space-y-4">
                  {Object.entries(settings.trading.dataSources).map(([market, sources]) => (
                    <div key={market} className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className={`market-badge ${
                          market === 'US' ? 'market-badge-us' :
                          market === 'HK' ? 'market-badge-hk' : 'market-badge-cn'
                        }`}>
                          {market === 'US' ? '美股' : market === 'HK' ? '港股' : 'A股'}
                        </span>
                        <span className="text-sm text-muted-foreground">数据源优先级</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {sources.map((source, index) => (
                          <div key={source} className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/50">
                            <div className="flex items-center space-x-3">
                              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold border border-primary/20">
                                {index + 1}
                              </div>
                              <div>
                                <div className="font-medium capitalize">{source}</div>
                                <div className="text-xs text-muted-foreground">
                                  {source === 'sina' ? '新浪财经' :
                                   source === 'tencent' ? '腾讯财经' :
                                   source === 'netease' ? '网易财经' :
                                   source === 'alphavantage' ? 'Alpha Vantage' :
                                   source === 'finnhub' ? 'Finnhub' : source}
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={index === 0}
                                onClick={() => {
                                  const newSources = [...sources];
                                  [newSources[index - 1], newSources[index]] = [newSources[index], newSources[index - 1]];
                                  updateSetting('trading', 'dataSources', {
                                    ...settings.trading.dataSources,
                                    [market]: newSources
                                  });
                                }}
                              >
                                ↑
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={index === sources.length - 1}
                                onClick={() => {
                                  const newSources = [...sources];
                                  [newSources[index], newSources[index + 1]] = [newSources[index + 1], newSources[index]];
                                  updateSetting('trading', 'dataSources', {
                                    ...settings.trading.dataSources,
                                    [market]: newSources
                                  });
                                }}
                              >
                                ↓
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 隐私设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>隐私设置</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'dataCollection', label: '数据收集', desc: '允许收集使用数据以改善服务' },
                { key: 'analytics', label: '分析统计', desc: '允许匿名使用统计分析' },
                { key: 'marketing', label: '营销推广', desc: '接收产品更新和营销信息' }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{item.label}</div>
                    <div className="text-sm text-muted-foreground">{item.desc}</div>
                  </div>
                  <Button
                    variant={settings.privacy[item.key as keyof typeof settings.privacy] ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSetting('privacy', item.key, !settings.privacy[item.key as keyof typeof settings.privacy])}
                  >
                    {settings.privacy[item.key as keyof typeof settings.privacy] ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      "开启"
                    )}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 保存按钮 */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-border">
            <Button 
              variant="outline" 
              onClick={resetSettings}
              className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              重置默认
            </Button>
            <Button 
              onClick={saveSettings}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg"
            >
              保存设置
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
