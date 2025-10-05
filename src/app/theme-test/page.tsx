"use client"

import { useEffect, useState } from "react"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Sun, Moon } from "lucide-react"

export default function ThemeTest() {
  const { theme, setTheme } = useTheme()
  const [htmlClasses, setHtmlClasses] = useState("")
  const [bodyBg, setBodyBg] = useState("")

  // 仅在客户端读取 document，以避免 SSR 阶段 ReferenceError
  useEffect(() => {
    if (typeof document !== 'undefined') {
      setHtmlClasses(document.documentElement.className)
      setBodyBg(document.body?.style?.backgroundColor || "")
    }
  }, [theme])

  const isLight = theme === "light"
  const isDark = theme === "dark"
  const isSystem = theme === "system"

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'white' }}>
      {/* Force white background test */}
      <div
        className="min-h-screen p-8"
        style={{
          backgroundColor: 'white',
          color: '#1e293b'
        }}
      >
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Theme Switcher */}
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">主题测试页面</h1>
            <div className="flex gap-2">
              <Button
                variant={isLight ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("light")}
              >
                <Sun className="w-4 h-4 mr-2" />
                浅色
              </Button>
              <Button
                variant={isDark ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("dark")}
              >
                <Moon className="w-4 h-4 mr-2" />
                深色
              </Button>
              <Button
                variant={isSystem ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("system")}
              >
                系统
              </Button>
            </div>
          </div>

          {/* Current Theme Info */}
          <div className="p-6 border-2 border-blue-500 rounded-lg bg-white">
            <h2 className="text-xl font-semibold mb-4">当前主题状态</h2>
            <div className="space-y-2 font-mono text-sm">
              <div>Theme: <span className="font-bold">{theme}</span></div>
              <div>HTML Classes: <span className="font-bold">{htmlClasses}</span></div>
              <div>Body Background: <span className="font-bold">{bodyBg}</span></div>
            </div>
          </div>

          {/* Color Tests */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 border rounded-lg" style={{ backgroundColor: 'white' }}>
              <h3 className="text-lg font-semibold mb-4">白色背景测试</h3>
              <div className="space-y-4">
                <div className="p-4 border border-gray-300 rounded" style={{ backgroundColor: 'white' }}>
                  <p>纯白色背景 (style="background-color: white")</p>
                </div>
                <div className="p-4 bg-white border border-gray-300 rounded">
                  <p>Tailwind bg-white</p>
                </div>
                <div className="p-4 bg-background border border-gray-300 rounded">
                  <p>Tailwind bg-background</p>
                </div>
              </div>
            </div>

            <div className="p-6 border rounded-lg bg-gray-50">
              <h3 className="text-lg font-semibold mb-4">对比测试</h3>
              <div className="space-y-4">
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
                  <p>黄色背景 (问题颜色)</p>
                </div>
                <div className="p-4 bg-gray-50 border border-gray-200 rounded">
                  <p>灰色背景</p>
                </div>
                <div className="p-4 border border-gray-300 rounded" style={{ backgroundColor: '#fefefe' }}>
                  <p>几乎白色 (#fefefe)</p>
                </div>
              </div>
            </div>
          </div>

          {/* CSS Variables Display */}
          <div className="p-6 border rounded-lg bg-white">
            <h3 className="text-lg font-semibold mb-4">CSS 变量值</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-sm">
              <div className="p-3 bg-gray-50 rounded">
                <div className="font-semibold">--background:</div>
                <div id="bg-value">Loading...</div>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <div className="font-semibold">--foreground:</div>
                <div id="fg-value">Loading...</div>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <div className="font-semibold">--card:</div>
                <div id="card-value">Loading...</div>
              </div>
            </div>
          </div>

          {/* Debug Info */}
          <div className="p-6 border-2 border-red-500 rounded-lg bg-white">
            <h3 className="text-lg font-semibold mb-4 text-red-600">调试信息</h3>
            <div className="space-y-2 text-sm">
              <p>如果背景不是白色，请检查：</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>浏览器开发者工具中的 CSS 规则</li>
                <li>是否有其他样式覆盖了背景色</li>
                <li>HTML 元素的 class 属性</li>
                <li>body 元素的内联样式</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Script to display CSS variables */}
      <script dangerouslySetInnerHTML={{
        __html: `
          document.addEventListener('DOMContentLoaded', function() {
            const updateCSSVars = () => {
              const root = document.documentElement;
              const style = getComputedStyle(root);

              const bgValue = document.getElementById('bg-value');
              const fgValue = document.getElementById('fg-value');
              const cardValue = document.getElementById('card-value');

              if (bgValue) bgValue.textContent = style.getPropertyValue('--background').trim();
              if (fgValue) fgValue.textContent = style.getPropertyValue('--foreground').trim();
              if (cardValue) cardValue.textContent = style.getPropertyValue('--card').trim();
            };

            updateCSSVars();

            // Update every second to catch changes
            setInterval(updateCSSVars, 1000);
          });
        `
      }} />
    </div>
  )
}