"use client"

import React, { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useI18n } from "@/components/i18n-provider"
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
  const { t } = useI18n()
  const [userProfile, setUserProfile] = useState({ name: '', email: '' })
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
        US: ['akshare', 'tushare', 'sina', 'tencent', 'alphavantage', 'iexcloud', 'twelvedata', 'polygon', 'finnhub'], // 美股数据源优先级
        HK: ['akshare', 'tushare', 'sina', 'tencent', 'iexcloud', 'twelvedata', 'alphavantage'], // 港股数据源优先级
        CN: ['akshare', 'tushare', 'sina', 'tencent', 'netease'] // A股数据源优先级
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

  const saveSettings = async () => {
    try {
      localStorage.setItem('stockRunnerSettings', JSON.stringify(settings))
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings, profile: userProfile }),
      })
      alert(t.settingsSaved)
    } catch (error) {
      console.error('保存设置失败:', error)
      alert(t.saveSettingsFailed)
    }
  }

  const resetSettings = () => {
    if (confirm(t.confirmReset)) {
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
            US: ['akshare', 'tushare', 'sina', 'tencent', 'alphavantage', 'iexcloud', 'twelvedata', 'polygon', 'finnhub'],
            HK: ['akshare', 'tushare', 'sina', 'tencent', 'iexcloud', 'twelvedata', 'alphavantage'],
            CN: ['akshare', 'tushare', 'sina', 'tencent', 'netease']
          }
        }
      }
      setSettings(defaultSettings)
      setUserProfile({ name: '', email: '' })
      localStorage.removeItem('stockRunnerSettings')
    }
  }

  // 加载保存的设置
  React.useEffect(() => {
    try {
      const load = async () => {
        const res = await fetch('/api/settings', { cache: 'no-store' })
        const data = await res.json()
        const fromDb = data?.settings
        const profile = data?.profile
        if (profile) {
          setUserProfile({ name: profile.name || '', email: profile.email || '' })
        }
        const savedSettings = localStorage.getItem('stockRunnerSettings')
        const parsedLocal = savedSettings ? JSON.parse(savedSettings) : null
        const merged = fromDb ? { ...parsedLocal, ...fromDb } : parsedLocal
        if (merged) setSettings(prev => ({ ...prev, ...merged }))
      }
      load()
    } catch (error) {
      console.error(t.saveSettingsFailed, error)
    }
  }, [])

  const themeOptions = [
    { value: 'light' as const, label: t.lightMode, icon: Sun },
    { value: 'dark' as const, label: t.darkMode, icon: Moon },
    { value: 'system' as const, label: t.systemMode, icon: Monitor }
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
              {t.settings}
            </h1>
            <p className="text-muted-foreground">
              {t.personalizeExperience}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* 账户设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>{t.accountSettings}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">{t.username}</label>
                  <Input 
                    placeholder={t.username} 
                    value={userProfile.name}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">{t.email}</label>
                  <Input 
                    placeholder={t.email} 
                    value={userProfile.email}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <h4 className="font-medium">{t.accountType}</h4>
                  <p className="text-sm text-muted-foreground">{t.freeUser}</p>
                </div>
                <Button variant="outline">
                  {t.upgradeToProversion}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 通知设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>{t.notificationSettings}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'email', label: t.emailNotifications, desc: t.emailNotificationsDesc, icon: Mail },
                { key: 'push', label: t.pushNotifications, desc: t.pushNotificationsDesc, icon: Smartphone },
                { key: 'priceAlerts', label: t.priceAlerts, desc: t.priceAlertsDesc, icon: Bell },
                { key: 'weeklyReport', label: t.weeklyReport, desc: t.weeklyReportDesc, icon: Database }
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
                      t.enable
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
                <span>{t.displaySettings}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 主题设置 */}
              <div>
                <h4 className="font-medium mb-3">{t.themeMode}</h4>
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
                <h4 className="font-medium mb-3">{t.stockColors}</h4>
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
                      <div className="font-medium">{t.chineseStyle}</div>
                      <div className="text-sm text-muted-foreground">{t.redUpGreenDown}</div>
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
                      <div className="font-medium">{t.americanStyle}</div>
                      <div className="text-sm text-muted-foreground">{t.greenUpRedDown}</div>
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
                  <label className="text-sm font-medium mb-2 block">{t.defaultCurrency}</label>
                  <select 
                    className="w-full p-2 rounded-md border border-input bg-background"
                    value={settings.display.currency}
                    onChange={(e) => updateSetting('display', 'currency', e.target.value)}
                  >
                    <option value="CNY">{t.chineseYuan} (CNY)</option>
                    <option value="USD">{t.usDollar} (USD)</option>
                    <option value="HKD">{t.hongKongDollar} (HKD)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">{t.timeFormat}</label>
                  <select 
                    className="w-full p-2 rounded-md border border-input bg-background"
                    value={settings.display.timeFormat}
                    onChange={(e) => updateSetting('display', 'timeFormat', e.target.value)}
                  >
                    <option value="24h">{t.twentyFourHour}</option>
                    <option value="12h">{t.twelveHour}</option>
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
                <span>{t.tradingSettings}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 刷新频率设置 */}
              <div>
                <h4 className="font-medium mb-3">{t.dataRefreshRate}</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{t.autoRefresh}</div>
                      <div className="text-sm text-muted-foreground">{t.autoRefreshDesc}</div>
                    </div>
                    <Button
                      variant={settings.trading.autoRefresh ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateSetting('trading', 'autoRefresh', !settings.trading.autoRefresh)}
                    >
                      {settings.trading.autoRefresh ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        t.enable
                      )}
                    </Button>
                  </div>
                  
                  {settings.trading.autoRefresh && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">{t.refreshInterval}</label>
                      <select 
                        className="w-full p-2 rounded-md border border-input bg-background"
                        value={settings.trading.refreshInterval}
                        onChange={(e) => updateSetting('trading', 'refreshInterval', parseInt(e.target.value))}
                      >
                        <option value={5000}>{t.fiveSeconds}（{t.highFrequency}）</option>
                        <option value={10000}>{t.tenSeconds}（{t.fast}）</option>
                        <option value={30000}>{t.thirtySeconds}（{t.standard}）</option>
                        <option value={60000}>{t.oneMinute}（{t.energySaving}）</option>
                        <option value={300000}>{t.fiveMinutes}（{t.lowFrequency}）</option>
                      </select>
                      <div className="text-xs text-muted-foreground mt-1">
                        {t.refreshIntervalDesc}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 数据源优先级设置 */}
              <div>
                <h4 className="font-medium mb-3">{t.dataSourcePriority}</h4>
                <div className="space-y-4">
                  {Object.entries(settings.trading.dataSources).map(([market, sources]) => (
                    <div key={market} className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className={`market-badge ${
                          market === 'US' ? 'market-badge-us' :
                          market === 'HK' ? 'market-badge-hk' : 'market-badge-cn'
                        }`}>
                          {t.market[market as keyof typeof t.market]}
                        </span>
                        <span className="text-sm text-muted-foreground">{t.dataSourcePriority}</span>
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
                                  {source === 'akshare' ? 'AkShare (免费)' :
                                   source === 'tushare' ? 'Tushare (免费)' :
                                   source === 'sina' ? '新浪财经' :
                                   source === 'tencent' ? '腾讯财经' :
                                   source === 'netease' ? '网易财经' :
                                   source === 'alphavantage' ? 'Alpha Vantage' :
                                   source === 'iexcloud' ? 'IEX Cloud' :
                                   source === 'twelvedata' ? 'Twelve Data' :
                                   source === 'polygon' ? 'Polygon.io' :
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
                <span>{t.privacySettings}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'dataCollection', label: t.dataCollection, desc: t.dataCollectionDesc },
                { key: 'analytics', label: t.analytics, desc: t.analyticsDesc },
                { key: 'marketing', label: t.marketing, desc: t.marketingDesc }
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
                      t.enable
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
              {t.resetToDefault}
            </Button>
            <Button 
              onClick={saveSettings}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg"
            >
              {t.saveSettings}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
