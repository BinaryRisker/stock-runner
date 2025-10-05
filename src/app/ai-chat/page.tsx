"use client"

import { useState, useRef, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useI18n } from "@/components/i18n-provider"
import { cn } from "@/lib/utils"
import { 
  MessageSquare,
  Send,
  Bot,
  User,
  Sparkles,
  TrendingUp,
  BarChart3,
  Lightbulb,
  Loader2
} from "lucide-react"

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  isLoading?: boolean
}

const suggestedQuestions = [
  "suggestedQuestion1",
  "suggestedQuestion2", 
  "suggestedQuestion3",
  "suggestedQuestion4",
  "suggestedQuestion5",
  "suggestedQuestion6"
]

const quickActions = [
  { label: "technicalAnalysis", icon: BarChart3, prompt: "technicalAnalysisPrompt" },
  { label: "fundamentalAnalysis", icon: TrendingUp, prompt: "fundamentalAnalysisPrompt" },
  { label: "investmentAdvice", icon: Lightbulb, prompt: "investmentAdvicePrompt" },
]

export default function AIChatPage() {
  const { t } = useI18n()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: t.aiWelcomeMessage,
      timestamp: Date.now()
    }
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 发送消息
  const handleSendMessage = async (content: string = input) => {
    if (!content.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now()
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // 添加加载消息
    const loadingMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isLoading: true
    }
    setMessages(prev => [...prev, loadingMessage])

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content.trim(),
          history: messages.filter(m => !m.isLoading).slice(-10) // 只发送最近10条消息
        }),
      })

      if (!response.ok) {
        throw new Error('网络请求失败')
      }

      const data = await response.json()
      
      // 移除加载消息，添加AI回复
      setMessages(prev => {
        const withoutLoading = prev.filter(m => !m.isLoading)
        const aiMessage: Message = {
          id: (Date.now() + 2).toString(),
          role: 'assistant',
          content: data.response || '抱歉，我现在无法回答您的问题，请稍后再试。',
          timestamp: Date.now()
        }
        return [...withoutLoading, aiMessage]
      })
    } catch (error) {
      console.error('发送消息失败:', error)
      
      // 移除加载消息，添加错误消息
      setMessages(prev => {
        const withoutLoading = prev.filter(m => !m.isLoading)
        const errorMessage: Message = {
          id: (Date.now() + 2).toString(),
          role: 'assistant',
          content: '抱歉，发生了一些错误，请稍后再试。您也可以尝试刷新页面。',
          timestamp: Date.now()
        }
        return [...withoutLoading, errorMessage]
      })
    } finally {
      setIsLoading(false)
    }
  }

  // 处理键盘事件
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // 使用建议问题
  const handleSuggestedQuestion = (questionKey: string) => {
    const question = t[questionKey as keyof typeof t] as string
    handleSendMessage(question)
  }

  // 快速操作
  const handleQuickAction = (promptKey: string) => {
    const prompt = t[promptKey as keyof typeof t] as string
    handleSendMessage(prompt)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* 页面标题 */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Sparkles className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t.aiIntelligentAnalysis}
            </h1>
            <p className="text-muted-foreground">
              {t.professionalStockAnalysisAI}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 左侧工具栏 */}
          <div className="lg:col-span-1 space-y-6">
            {/* 快速操作 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.quickAnalysis}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleQuickAction(action.prompt)}
                    disabled={isLoading}
                  >
                    <action.icon className="h-4 w-4 mr-2" />
                    {t[action.label as keyof typeof t] as string}
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* 建议问题 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.popularQuestions}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {suggestedQuestions.map((questionKey, index) => (
                  <button
                    key={index}
                    className="w-full text-left p-2 rounded-md text-sm hover:bg-accent transition-colors"
                    onClick={() => handleSuggestedQuestion(questionKey)}
                    disabled={isLoading}
                  >
                    {t[questionKey as keyof typeof t] as string}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* 右侧聊天区域 */}
          <div className="lg:col-span-3">
            <Card className="h-[calc(100vh-200px)] flex flex-col">
              {/* 消息区域 */}
              <CardContent className="flex-1 overflow-y-auto p-0">
                <div className="space-y-4 p-6">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex space-x-3",
                        message.role === 'user' ? "justify-end" : "justify-start"
                      )}
                    >
                      {message.role === 'assistant' && (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                          <Bot className="h-4 w-4 text-primary-foreground" />
                        </div>
                      )}
                      
                      <div
                        className={cn(
                          "max-w-[80%] rounded-lg px-4 py-2",
                          message.role === 'user'
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        )}
                      >
                        {message.isLoading ? (
                          <div className="flex items-center space-x-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span className="text-sm">{t.aiThinking}</span>
                          </div>
                        ) : (
                          <div className="text-sm whitespace-pre-wrap">
                            {message.content}
                          </div>
                        )}
                        
                        <div className="text-xs opacity-70 mt-1">
                          {new Date(message.timestamp).toLocaleTimeString('zh-CN')}
                        </div>
                      </div>

                      {message.role === 'user' && (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                          <User className="h-4 w-4 text-secondary-foreground" />
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </CardContent>

              {/* 输入区域 */}
              <div className="border-t p-4">
                <div className="flex space-x-2">
                  <Input
                    ref={inputRef}
                    placeholder={t.enterQuestion}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    onClick={() => handleSendMessage()}
                    disabled={!input.trim() || isLoading}
                    size="icon"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                  <span>{t.pressEnterToSend}</span>
                  <Badge variant="secondary" className="text-xs">
                    <Sparkles className="h-3 w-3 mr-1" />
                    {t.aiAssistantOnline}
                  </Badge>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
