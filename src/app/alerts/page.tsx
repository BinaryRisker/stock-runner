"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useI18n } from "@/components/i18n-provider"
import { 
  Bell,
  Plus,
  Settings,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit,
  Trash2
} from "lucide-react"

interface Alert {
  id: string
  symbol: string
  market: string
  name: string
  type: 'price' | 'change_percent' | 'technical'
  condition: string
  value: number
  isActive: boolean
  triggered: boolean
  createdAt: Date
}

const mockAlerts: Alert[] = [
  {
    id: '1',
    symbol: 'AAPL',
    market: 'US',
    name: '苹果公司',
    type: 'price',
    condition: '>=',
    value: 180,
    isActive: true,
    triggered: false,
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    symbol: 'TSLA',
    market: 'US',
    name: '特斯拉',
    type: 'change_percent',
    condition: '>=',
    value: 5,
    isActive: true,
    triggered: true,
    createdAt: new Date('2024-01-10')
  },
  {
    id: '3',
    symbol: '00700',
    market: 'HK',
    name: '腾讯控股',
    type: 'price',
    condition: '<=',
    value: 300,
    isActive: false,
    triggered: false,
    createdAt: new Date('2024-01-08')
  }
]

export default function AlertsPage() {
  const { t } = useI18n()
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const [filter, setFilter] = useState<'all' | 'active' | 'triggered'>('all')

  const filteredAlerts = alerts.filter(alert => {
    switch (filter) {
      case 'active':
        return alert.isActive && !alert.triggered
      case 'triggered':
        return alert.triggered
      default:
        return true
    }
  })

  const stats = {
    total: alerts.length,
    active: alerts.filter(a => a.isActive && !a.triggered).length,
    triggered: alerts.filter(a => a.triggered).length,
    inactive: alerts.filter(a => !a.isActive).length
  }

  const getAlertTypeLabel = (type: Alert['type']) => {
    switch (type) {
      case 'price':
        return t.priceAlert
      case 'change_percent':
        return t.changePercentAlert
      case 'technical':
        return t.technicalAlert
    }
  }

  const getConditionLabel = (condition: string, value: number, type: Alert['type']) => {
    const operator = condition === '>=' ? '≥' : condition === '<=' ? '≤' : condition
    if (type === 'change_percent') {
      return `${operator} ${value}%`
    }
    return `${operator} ${value}`
  }

  const toggleAlert = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, isActive: !alert.isActive } : alert
    ))
  }

  const deleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id))
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center space-x-3">
              <Bell className="h-8 w-8 text-orange-500" />
              <span>{t.alertCenter}</span>
            </h1>
            <p className="text-muted-foreground mt-1">
              {t.setAndManageAlerts}
            </p>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            {t.newAlert}
          </Button>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{t.totalAlerts}</span>
              </div>
              <div className="text-2xl font-bold mt-1">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm text-muted-foreground">{t.active}</span>
              </div>
              <div className="text-2xl font-bold mt-1 text-green-500">{stats.active}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <span className="text-sm text-muted-foreground">{t.triggered}</span>
              </div>
              <div className="text-2xl font-bold mt-1 text-orange-500">{stats.triggered}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{t.paused}</span>
              </div>
              <div className="text-2xl font-bold mt-1 text-muted-foreground">{stats.inactive}</div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* 筛选器 */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium">{t.filter}：</span>
                <div className="flex space-x-2">
                  {[
                    { key: 'all', label: t.all },
                    { key: 'active', label: t.active },
                    { key: 'triggered', label: t.triggered }
                  ].map(({ key, label }) => (
                    <Button
                      key={key}
                      variant={filter === key ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setFilter(key as any)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 预警列表 */}
          <div className="space-y-4">
            {filteredAlerts.length > 0 ? (
              filteredAlerts.map((alert) => (
                <Card key={alert.id} className={cn(
                  "transition-all",
                  alert.triggered && "border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-950/20"
                )}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full",
                          alert.triggered ? "bg-orange-100 dark:bg-orange-900" : "bg-primary/10"
                        )}>
                          {alert.triggered ? (
                            <AlertTriangle className="h-5 w-5 text-orange-600" />
                          ) : (
                            <Bell className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-1">
                            <h3 className="font-semibold text-foreground">
                              {alert.symbol}
                            </h3>
                            <Badge variant="secondary">
                              {alert.market === 'US' ? t.market.US : alert.market === 'HK' ? t.market.HK : t.market.CN}
                            </Badge>
                            <Badge variant={alert.triggered ? "destructive" : alert.isActive ? "default" : "secondary"}>
                              {alert.triggered ? t.triggered : alert.isActive ? t.active : t.paused}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {alert.name}
                          </p>
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="font-medium">
                              {getAlertTypeLabel(alert.type)}
                            </span>
                            <span className="text-muted-foreground">
                              {getConditionLabel(alert.condition, alert.value, alert.type)}
                            </span>
                            <span className="text-muted-foreground">
                              {t.createdOn} {alert.createdAt.toLocaleDateString('zh-CN')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleAlert(alert.id)}
                        >
                          {alert.isActive ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => deleteAlert(alert.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Bell className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    {filter === 'all' ? t.noAlerts : 
                     filter === 'active' ? t.noActiveAlerts : t.noTriggeredAlerts}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {filter === 'all' ? t.createFirstAlert : t.tryOtherFilters}
                  </p>
                  {filter === 'all' && (
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      {t.newAlert}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
