"use client"

import { Globe, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useState } from "react"
import { useI18n } from "@/components/i18n-provider"
import { Locale } from "@/lib/i18n/translations"

const currencies = [
  { code: 'USD', symbol: '$', name: { 'zh-CN': '美元', 'zh-TW': '美元', 'en': 'US Dollar' } },
  { code: 'CNY', symbol: '¥', name: { 'zh-CN': '人民币', 'zh-TW': '人民幣', 'en': 'Chinese Yuan' } },
  { code: 'HKD', symbol: 'HK$', name: { 'zh-CN': '港币', 'zh-TW': '港幣', 'en': 'Hong Kong Dollar' } },
  { code: 'EUR', symbol: '€', name: { 'zh-CN': '欧元', 'zh-TW': '歐元', 'en': 'Euro' } },
  { code: 'GBP', symbol: '£', name: { 'zh-CN': '英镑', 'zh-TW': '英鎊', 'en': 'British Pound' } },
  { code: 'JPY', symbol: '¥', name: { 'zh-CN': '日元', 'zh-TW': '日圓', 'en': 'Japanese Yen' } },
]

const languages = [
  { code: 'zh-CN' as Locale, name: '简体中文', flag: '🇨🇳' },
  { code: 'zh-TW' as Locale, name: '繁體中文', flag: '🇹🇼' },
  { code: 'en' as Locale, name: 'English', flag: '🇺🇸' },
]

export function LanguageCurrencySwitcher() {
  const { locale, setLocale, currency, setCurrency, t } = useI18n()
  const [showLanguages, setShowLanguages] = useState(false)
  const [showCurrencies, setShowCurrencies] = useState(false)

  const currentLanguage = languages.find(lang => lang.code === locale)
  const currentCurrency = currencies.find(curr => curr.code === currency)

  return (
    <div className="flex items-center space-x-2">
      {/* 语言切换器 */}
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          onClick={() => setShowLanguages(!showLanguages)}
        >
          <Globe className="w-4 h-4 mr-1" />
          <span className="text-xs">{currentLanguage?.name}</span>
          <ChevronDown className="w-3 h-3 ml-1" />
        </Button>

        {showLanguages && (
          <Card className="absolute top-full right-0 mt-1 z-50 min-w-[120px] shadow-lg">
            <CardContent className="p-1">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  className={`w-full text-left px-3 py-2 text-sm rounded hover:bg-accent transition-colors ${
                    locale === lang.code ? 'bg-accent' : ''
                  }`}
                  onClick={() => {
                    console.log('Setting locale to:', lang.code)
                    setLocale(lang.code)
                    setShowLanguages(false)
                  }}
                >
                  <span className="mr-2">{lang.flag}</span>
                  {lang.name}
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* 货币切换器 */}
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          onClick={() => setShowCurrencies(!showCurrencies)}
        >
          <span className="text-xs font-mono">{currentCurrency?.symbol}{currentCurrency?.code}</span>
          <ChevronDown className="w-3 h-3 ml-1" />
        </Button>

        {showCurrencies && (
          <Card className="absolute top-full right-0 mt-1 z-50 min-w-[140px] shadow-lg">
            <CardContent className="p-1">
              {currencies.map((curr) => (
                <button
                  key={curr.code}
                  className={`w-full text-left px-3 py-2 text-sm rounded hover:bg-accent transition-colors ${
                    currency === curr.code ? 'bg-accent' : ''
                  }`}
                  onClick={() => {
                    console.log('Setting currency to:', curr.code)
                    setCurrency(curr.code)
                    setShowCurrencies(false)
                  }}
                >
                  <span className="font-mono mr-2">{curr.symbol}</span>
                  {curr.name[locale]}
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
