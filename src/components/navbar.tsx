"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTheme } from "@/components/theme-provider"
import { useI18n } from "@/components/i18n-provider"
import { LanguageCurrencySwitcher } from "@/components/language-currency-switcher"
import { cn } from "@/lib/utils"
import { 
  BarChart3,
  Search,
  Star,
  MessageSquare,
  Settings,
  Moon,
  Sun,
  Menu,
  X,
  TrendingUp,
  Bell,
  User,
  Activity
} from "lucide-react"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const { t } = useI18n()

  const navigation = [
    { name: t.dashboard, href: "/", icon: BarChart3 },
    { name: t.watchlist, href: "/watchlist", icon: Star },
    { name: t.aiAnalysis, href: "/ai-chat", icon: MessageSquare },
    { name: t.alerts, href: "/alerts", icon: Bell },
    { name: t.settings, href: "/settings", icon: Settings },
  ]

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  return (
    <nav className="trading-navbar">
      <div className="container mx-auto px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo Section */}
          <Link href="/" className="flex items-center space-x-3 group flex-shrink-0">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <div className="hidden sm:block">
              <div className="text-lg font-bold text-slate-900 dark:text-white">Stock Runner</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Professional Trading</div>
              </div>
            </Link>

          {/* Desktop Navigation - 水平排列 */}
          <div className="hidden md:flex items-center space-x-1 flex-shrink-0 ml-8">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn("nav-link", isActive && "active")}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </div>

          {/* Search Bar - 水平居中 */}
          <div className="hidden lg:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="text"
                placeholder={t.searchStocks}
                className="trading-input pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:bg-white/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Right Actions - 水平排列 */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            {/* 语言和货币切换器 */}
            <LanguageCurrencySwitcher />
            
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="w-10 h-10 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
            >
              <Sun className="w-5 h-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute w-5 h-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>

            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
            >
              <User className="w-5 h-5" />
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 md:hidden text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden border-t border-white/20 py-4 space-y-2">
              {/* Mobile Search */}
              <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="text"
                placeholder="Search..."
                className="trading-input pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

            {/* Mobile Nav Items */}
              {navigation.map((item) => {
                const isActive = pathname === item.href
              const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-3 rounded-lg text-base font-medium transition-all duration-200",
                    isActive
                      ? "text-primary-foreground bg-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                    onClick={() => setIsOpen(false)}
                  >
                  <Icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
          </div>
        )}
      </div>
    </nav>
  )
}
