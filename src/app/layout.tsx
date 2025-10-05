import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { QueryClientProvider } from '@/components/query-provider'
import { I18nProvider } from '@/components/i18n-provider'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Stock Runner - 全球股票分析智能体',
  description: '基于AI智能体的全球股票实时监控与分析平台，支持美股、港股、A股三大市场',
  keywords: ['股票', '投资', 'AI分析', '实时行情', '技术分析'],
  authors: [{ name: 'Stock Runner Team' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f23' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const savedTheme = localStorage.getItem('theme');
                if (savedTheme === 'dark') {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                  document.body.style.backgroundColor = '#020617';
                  document.body.style.color = '#f8fafc';
                } else if (savedTheme === 'light') {
                  document.documentElement.classList.add('light');
                  document.documentElement.classList.remove('dark');
                  document.body.style.backgroundColor = 'white';
                  document.body.style.color = '#1e293b';
                } else {
                  // 跟随系统设置
                  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                    document.body.style.backgroundColor = '#020617';
                    document.body.style.color = '#f8fafc';
                  } else {
                    document.documentElement.classList.add('light');
                    document.documentElement.classList.remove('dark');
                    document.body.style.backgroundColor = 'white';
                    document.body.style.color = '#1e293b';
                  }
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`} style={{ backgroundColor: 'white' }}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider>
            <QueryClientProvider>
              <div className="relative min-h-screen bg-background text-foreground">
                {children}
              </div>
            </QueryClientProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
