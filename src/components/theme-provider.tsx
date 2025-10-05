"use client"

import * as React from "react"

type Theme = "dark" | "light" | "system"

interface ThemeProviderProps {
  children: React.ReactNode
  defaultTheme?: Theme
  attribute?: string
  enableSystem?: boolean
  disableTransitionOnChange?: boolean
}

const ThemeContext = React.createContext<{
  theme: Theme
  setTheme: (theme: Theme) => void
} | undefined>(undefined)

export function useTheme() {
  const context = React.useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

export function ThemeProvider({ 
  children, 
  defaultTheme = "system", // 改为系统主题
  ...props 
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme)
  const [mounted, setMounted] = React.useState(false)

  const setTheme = React.useCallback((newTheme: Theme) => {
    setThemeState(newTheme)

    if (typeof window !== 'undefined') {
      // 保存到localStorage
      localStorage.setItem('theme', newTheme)

      if (newTheme === "dark") {
        document.documentElement.classList.add("dark")
        document.documentElement.classList.remove("light")
        document.body.style.backgroundColor = '#020617'
        document.body.style.color = '#f8fafc'
      } else if (newTheme === "light") {
        document.documentElement.classList.remove("dark")
        document.documentElement.classList.add("light")
        document.body.style.backgroundColor = 'white'
        document.body.style.color = '#1e293b'
      } else {
        // system
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
        if (prefersDark) {
          document.documentElement.classList.add("dark")
          document.documentElement.classList.remove("light")
          document.body.style.backgroundColor = '#020617'
          document.body.style.color = '#f8fafc'
        } else {
          document.documentElement.classList.remove("dark")
          document.documentElement.classList.add("light")
          document.body.style.backgroundColor = 'white'
          document.body.style.color = '#1e293b'
        }
      }
    }
  }, [])

  React.useEffect(() => {
    setMounted(true)
    
    // 从localStorage读取保存的主题
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as Theme
      if (savedTheme && ['dark', 'light', 'system'].includes(savedTheme)) {
        setTheme(savedTheme)
      } else {
        setTheme(defaultTheme)
      }
    }
  }, [defaultTheme, setTheme])

  // 始终提供 context，即使在服务端渲染期间
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
