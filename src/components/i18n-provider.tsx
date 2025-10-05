"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'
import { Locale, getTranslation, TranslationKeys } from '@/lib/i18n/translations'
import { exchangeRateService } from '@/lib/exchange-rates'

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: TranslationKeys
  currency: string
  setCurrency: (currency: string) => void
  formatPrice: (amount: number, originalCurrency?: string) => Promise<string>
  convertPrice: (amount: number, fromCurrency: string, toCurrency?: string) => Promise<number>
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

interface I18nProviderProps {
  children: React.ReactNode
  defaultLocale?: Locale
  defaultCurrency?: string
}

export function I18nProvider({ 
  children, 
  defaultLocale = 'zh-CN',
  defaultCurrency = 'USD'
}: I18nProviderProps) {
  const [locale, setLocale] = useState<Locale>(defaultLocale)
  const [currency, setCurrency] = useState(defaultCurrency)
  const [translations, setTranslations] = useState(getTranslation(defaultLocale))
  
  // 添加价格转换缓存，避免重复调用汇率API
  const [priceCache, setPriceCache] = useState<Map<string, { result: number; timestamp: number }>>(new Map())
  const priceCacheExpiry = 60 * 60 * 1000 // 1小时

  // 从localStorage读取设置
  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem('stockRunnerLocale') as Locale
      const savedCurrency = localStorage.getItem('stockRunnerCurrency')
      
      if (savedLocale && ['zh-CN', 'zh-TW', 'en'].includes(savedLocale)) {
        setLocale(savedLocale)
        setTranslations(getTranslation(savedLocale))
      }
      
      if (savedCurrency) {
        setCurrency(savedCurrency)
      }
    } catch (error) {
      console.error('Failed to load i18n settings:', error)
    }
  }, [])

  // 保存设置到localStorage
  useEffect(() => {
    try {
      localStorage.setItem('stockRunnerLocale', locale)
      setTranslations(getTranslation(locale))
    } catch (error) {
      console.error('Failed to save locale:', error)
    }
  }, [locale])

  useEffect(() => {
    try {
      localStorage.setItem('stockRunnerCurrency', currency)
    } catch (error) {
      console.error('Failed to save currency:', error)
    }
  }, [currency])

  // 当货币变化时清空价格缓存
  useEffect(() => {
    setPriceCache(new Map())
  }, [currency])

  // 格式化价格
  const formatPrice = async (amount: number, originalCurrency = 'USD'): Promise<string> => {
    try {
      let finalAmount = amount
      let finalCurrency = currency

      // 如果需要转换货币且货币不同
      if (originalCurrency !== currency) {
        // 检查缓存
        const cacheKey = `${amount}-${originalCurrency}-${currency}`
        const cached = priceCache.get(cacheKey)
        
        if (cached && Date.now() - cached.timestamp < priceCacheExpiry) {
          console.log(`💰 Using cached price conversion: ${amount} ${originalCurrency} -> ${cached.result} ${currency}`)
          finalAmount = cached.result
        } else {
          console.log(`🌐 Converting price: ${amount} ${originalCurrency} -> ${currency}`)
          finalAmount = await exchangeRateService.convertAmount(amount, originalCurrency, currency)
          
          // 缓存结果
          setPriceCache(prev => {
            const newCache = new Map(prev)
            newCache.set(cacheKey, { result: finalAmount, timestamp: Date.now() })
            return newCache
          })
        }
      }

      // 根据语言环境格式化
      const localeMap: Record<Locale, string> = {
        'zh-CN': 'zh-CN',
        'zh-TW': 'zh-TW',
        'en': 'en-US'
      }

      return exchangeRateService.formatAmount(finalAmount, finalCurrency, localeMap[locale])
    } catch (error) {
      console.error('Failed to format price:', error)
      // 降级处理
      const symbol = exchangeRateService.getCurrencySymbol(currency)
      return `${symbol}${amount.toFixed(2)}`
    }
  }

  // 转换价格
  const convertPrice = async (amount: number, fromCurrency: string, toCurrency?: string): Promise<number> => {
    try {
      return await exchangeRateService.convertAmount(amount, fromCurrency, toCurrency || currency)
    } catch (error) {
      console.error('Failed to convert price:', error)
      return amount
    }
  }

  // 包装setCurrency以添加调试和localStorage保存
  const handleSetCurrency = (newCurrency: string) => {
    console.log('I18nProvider: Setting currency to', newCurrency)
    setCurrency(newCurrency)
  }

  // 包装setLocale以添加调试
  const handleSetLocale = (newLocale: Locale) => {
    console.log('I18nProvider: Setting locale to', newLocale)
    setLocale(newLocale)
  }

  const value: I18nContextType = {
    locale,
    setLocale: handleSetLocale,
    t: translations,
    currency,
    setCurrency: handleSetCurrency,
    formatPrice,
    convertPrice,
  }

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}
