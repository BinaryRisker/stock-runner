"use client"

import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"

export default function ThemeDebug() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: 'white' }}>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Theme Debug Page</h1>
        
        <div className="p-4 border rounded">
          <p><strong>Current Theme:</strong> {theme}</p>
          <p><strong>HTML Classes:</strong> {typeof window !== 'undefined' ? document.documentElement.className : 'N/A'}</p>
        </div>
        
        <div className="flex space-x-4">
          <Button onClick={() => setTheme('light')}>Light Theme</Button>
          <Button onClick={() => setTheme('dark')}>Dark Theme</Button>
          <Button onClick={() => setTheme('system')}>System Theme</Button>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 bg-white border rounded">
            <p className="font-semibold">Direct White Background (style="background-color: white")</p>
            <p className="text-sm text-gray-600">This should always be white</p>
          </div>
          
          <div className="p-4 bg-background border rounded">
            <p className="font-semibold text-foreground">Tailwind bg-background</p>
            <p className="text-sm text-muted-foreground">This uses CSS variables</p>
          </div>
          
          <div className="p-4 border rounded" style={{ backgroundColor: 'hsl(var(--background))' }}>
            <p className="font-semibold">Inline CSS Variable</p>
            <p className="text-sm">style="backgroundColor: hsl(var(--background))"</p>
          </div>
        </div>
        
        <div className="p-4 border rounded bg-gray-50">
          <h3 className="font-semibold mb-2">CSS Variable Values:</h3>
          <div className="font-mono text-sm space-y-1">
            <div>--background: <span id="bg-var"></span></div>
            <div>--foreground: <span id="fg-var"></span></div>
            <div>--card: <span id="card-var"></span></div>
          </div>
        </div>
      </div>
      
      <script dangerouslySetInnerHTML={{
        __html: `
          function updateVars() {
            const root = document.documentElement;
            const style = getComputedStyle(root);
            
            const bgEl = document.getElementById('bg-var');
            const fgEl = document.getElementById('fg-var');
            const cardEl = document.getElementById('card-var');
            
            if (bgEl) bgEl.textContent = style.getPropertyValue('--background');
            if (fgEl) fgEl.textContent = style.getPropertyValue('--foreground');
            if (cardEl) cardEl.textContent = style.getPropertyValue('--card');
          }
          
          document.addEventListener('DOMContentLoaded', updateVars);
          
          // Update when theme changes
          const observer = new MutationObserver(updateVars);
          observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        `
      }} />
    </div>
  )
}

