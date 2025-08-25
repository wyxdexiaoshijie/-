"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Send, Mic, Sparkles, Plus } from "lucide-react"

interface DreamAIPageProps {
  onNavigate: (page: string, data?: any) => void
  // 添加缓存相关的props
  cachedMessages?: any[]
  cachedChatRounds?: number
  cachedShowAnalysisOptions?: boolean
  cachedAnalysisResult?: string
  cachedDreamVideoUrl?: string
  onUpdateCache?: (data: any) => void
}

export function DreamAIPage({
  onNavigate,
  cachedMessages,
  cachedChatRounds,
  cachedShowAnalysisOptions,
  cachedAnalysisResult,
  cachedDreamVideoUrl,
  onUpdateCache,
}: DreamAIPageProps) {
  const [message, setMessage] = useState("")
  const [chatRounds, setChatRounds] = useState(cachedChatRounds || 0)
  const [messages, setMessages] = useState(
    cachedMessages || [
      {
        id: 1,
        text: "你好！我是小美解梦，很高兴为你解析梦境的奥秘 ✨ 请告诉我你做了什么梦？",
        sender: "ai",
        time: "刚刚",
      },
    ],
  )

  const guidingQuestions = [
    "梦中的环境是什么样的？",
    "你在梦中的情绪如何？",
    "梦中还有其他人吗？",
    "这个梦让你想到了什么？",
  ]

  const [showAnalysisOptions, setShowAnalysisOptions] = useState(cachedShowAnalysisOptions || false)
  const [analysisResult, setAnalysisResult] = useState(cachedAnalysisResult || "")
  const [dreamVideoUrl, setDreamVideoUrl] = useState(cachedDreamVideoUrl || "")

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 使用 useCallback 来缓存更新函数，避免无限循环
  const updateCache = useCallback(() => {
    if (onUpdateCache) {
      onUpdateCache({
        messages,
        chatRounds,
        showAnalysisOptions,
        analysisResult,
        dreamVideoUrl,
      })
    }
  }, [messages, chatRounds, showAnalysisOptions, analysisResult, dreamVideoUrl, onUpdateCache])

  // 只在状态真正改变时更新缓存，并且移除 onUpdateCache 依赖
  useEffect(() => {
    // 只有当状态与缓存不同时才更新
    const hasChanged =
      JSON.stringify(messages) !== JSON.stringify(cachedMessages) ||
      chatRounds !== cachedChatRounds ||
      showAnalysisOptions !== cachedShowAnalysisOptions ||
      analysisResult !== cachedAnalysisResult ||
      dreamVideoUrl !== cachedDreamVideoUrl

    if (hasChanged && onUpdateCache) {
      onUpdateCache({
        messages,
        chatRounds,
        showAnalysisOptions,
        analysisResult,
        dreamVideoUrl,
      })
    }
  }, [messages, chatRounds, showAnalysisOptions, analysisResult, dreamVideoUrl])

  const sendMessage = () => {
    if (!message.trim()) return
    
    const newMessage = {
      id: messages.length + 1,
      text: message,
      sender: "user",
      time: "刚刚",
    }

    const newMessages = [...messages, newMessage]
    setMessages(newMessages)
    setMessage("")
    setChatRounds((prev) => prev + 1)

    // AI回复
    setTimeout(() => {
      let aiResponse = ""

      if (chatRounds < 4) {
        aiResponse = `很有趣的梦境！${guidingQuestions[chatRounds] || "请继续描述更多细节。"}`
      } else if (chatRounds === 4) {
        aiResponse = "我已经收集了足够的信息。现在你可以选择："
        setShowAnalysisOptions(true)
      } else {
        aiResponse = "请选择你需要的服务："
        setShowAnalysisOptions(true)
      }

      const aiMessage = {
        id: newMessages.length + 1,
        text: aiResponse,
        sender: "ai",
        time: "刚刚",
      }

      setMessages((prev) => [...prev, aiMessage])
    }, 1000)
  }

  const generateDreamAnalysis = () => {
    setShowAnalysisOptions(false)

    // 模拟AI生成解析
    setTimeout(() => {
      const analysis = `
✨ **梦境解析报告** ✨

根据你的梦境描述，结合《周公解梦》和现代心理学理论，为你提供专业解析：

🔮 **象征意义**
${messages
  .filter((m) => m.sender === "user")
  .map((m) => m.text)
  .join(" ")}

🧠 **心理层面**
这个梦境反映了你内心深处的情感状态和潜意识愿望。

💫 **预示含义**
根据传统解梦理论，这可能预示着...

📝 **建议**
建议你在日常生活中多注意...
      `

      setAnalysisResult(analysis)

      const analysisMessage = {
        id: messages.length + 100,
        text: "梦境解析已生成完成！",
        sender: "ai",
        time: "刚刚",
      }

      setMessages((prev) => [...prev, analysisMessage])
    }, 2000)
  }

  const generateDreamVideo = async () => {
    setShowAnalysisOptions(false)

    // 构建梦境视频生成提示词
    const dreamContent = messages
      .filter((m) => m.sender === "user")
      .map((m) => m.text)
      .join(" ")

    const videoGenerationPrompt = `基于以下梦境内容生成一个富有想象力的视频：

梦境内容：${dreamContent}

视频要求：
- 场景要体现梦境的奇幻和神秘感
- 色彩要丰富且富有层次
- 画面要流畅自然
- 时长约10-15秒
- 风格要唯美梦幻`

    try {
      // 使用全局任务管理器添加任务
      const taskId = await addTask(videoGenerationPrompt, AI_MODEL.SORA)

      const statusMessage = {
        id: messages.length + 101,
        text: `🎬 梦境视频生成任务已提交到全局任务管理器！\n\n任务ID: ${taskId}\n\n你可以点击右下角的视频按钮查看生成进度，即使离开当前页面也能随时查看状态。`,
        sender: "ai",
        time: "刚刚",
      }

      setMessages((prev) => [...prev, statusMessage])
    } catch (error) {
      console.error("视频生成任务提交失败:", error)
      const errorMessage = {
        id: messages.length + 101,
        text: `抱歉，视频生成任务提交失败：${error instanceof Error ? error.message : '未知错误'}`,
        sender: "ai",
        time: "刚刚",
      }
      setMessages((prev) => [...prev, errorMessage])
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 flex flex-col pb-20">
      {/* 头部 */}
      <div className="bg-slate-800/50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-medium">小美解梦</h1>
              <p className="text-slate-300 text-sm">专业梦境分析师</p>
            </div>
          </div>
          <button
            onClick={() => {
              setMessages([
                {
                  id: 1,
                  text: "你好！我是小美解梦，很高兴为你解析梦境的奥秘 ✨ 请告诉我你做了什么梦？",
                  sender: "ai",
                  time: "刚刚",
                },
              ])
              setChatRounds(0)
              setShowAnalysisOptions(false)
              setAnalysisResult("")
              setDreamVideoUrl("")
            }}
            className="p-2 bg-blue-500/20 rounded-full hover:bg-blue-500/30 transition-colors"
          >
            <Plus className="w-6 h-6 text-white" />
          </button>
        </div>

        {chatRounds >= 5 && (
          <div className="mt-3 p-3 bg-gradient-to-r from-gold-500 to-yellow-500 rounded-lg">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-white" />
              <span className="text-white font-medium">大梦解析已激活</span>
            </div>
          </div>
        )}
      </div>

      {/* 聊天消息区域 */}
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-xs px-4 py-3 rounded-2xl ${
                msg.sender === "user" ? "bg-blue-500 text-white" : "bg-slate-700 text-white"
              }`}
            >
              <p className="text-sm">{msg.text}</p>
              <p className="text-xs opacity-70 mt-1">{msg.time}</p>
            </div>
          </div>
        ))}
        {/* 自动滚动锚点 */}
        <div ref={messagesEndRef} />
      </div>

      {/* 引导补充按钮 */}
      {chatRounds > 0 && chatRounds < 5 && (
        <div className="px-4 mb-4">
          <div className="flex flex-wrap gap-2">
            {guidingQuestions.slice(0, 3).map((question, index) => (
              <button
                key={index}
                onClick={() => setMessage(question)}
                className="px-3 py-2 bg-slate-700/50 text-slate-300 text-sm rounded-full border border-slate-600 hover:bg-slate-600/50 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 梦境解析选择按钮 */}
      {showAnalysisOptions && (
        <div className="px-4 mb-4">
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl p-4 border border-purple-500/20">
            <h3 className="text-white font-medium mb-3 text-center">🎯 选择你需要的服务</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  if (confirm("梦境解析需要消费30星币，是否确认？")) {
                    generateDreamAnalysis()
                  }
                }}
                className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-xl text-white hover:scale-105 transition-transform"
              >
                <div className="text-2xl mb-1">🔮</div>
                <div className="font-medium">梦境解析</div>
                <div className="text-xs opacity-90">消费30星币</div>
              </button>

              <button
                onClick={() => {
                  if (confirm("梦境还原需要消费50星币，是否确认？")) {
                    generateDreamVideo()
                  }
                }}
                className="bg-gradient-to-r from-pink-500 to-red-500 p-4 rounded-xl text-white hover:scale-105 transition-transform"
              >
                <div className="text-2xl mb-1">🎬</div>
                <div className="font-medium">梦境还原</div>
                <div className="text-xs opacity-90">消费50星币</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 梦境解析结果 */}
      {analysisResult && (
        <div className="px-4 mb-4">
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-4 border border-purple-500/30">
            <div className="text-white whitespace-pre-line text-sm leading-relaxed">{analysisResult}</div>
          </div>
        </div>
      )}

      {/* 梦境还原视频 */}
      {dreamVideoUrl && (
        <div className="px-4 mb-4">
          <div className="bg-slate-800/50 rounded-2xl overflow-hidden">
            <div className="w-full h-48 bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">🎬</div>
                <h3 className="text-white text-xl mb-2">梦境还原演示</h3>
                <p className="text-slate-300">基于你的梦境描述生成</p>
              </div>
            </div>
            <div className="p-3 text-center">
              <span className="text-white text-sm">✨ 你的梦境还原视频 ✨</span>
            </div>
          </div>
        </div>
      )}

      {/* 输入区域 */}
      <div className="p-4 bg-slate-800/50">
        <div className="flex items-center space-x-3">
          <button className="p-3 bg-slate-700 rounded-full">
            <Mic className="w-5 h-5 text-white" />
          </button>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="描述你的梦境..."
            className="flex-1 px-4 py-3 bg-slate-700 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            className="p-3 bg-purple-500 rounded-full hover:bg-purple-600 transition-colors"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}
