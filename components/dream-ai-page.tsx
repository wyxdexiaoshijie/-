"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Send, Mic, Sparkles, Plus } from "lucide-react"
import { openAICustom, createStreamingAIHandler } from "@/lib/utils"
import { createMessageArray } from "@/lib/prompts"
import { submitVideoGeneration, waitForVideoGeneration } from "@/lib/services/videoService"
import { ApiLimitNotice } from "./api-limit-notice"
import { AI_MODEL } from "@/lib/constants"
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
        time: new Date().toLocaleString(),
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
  const [isGenerating, setIsGenerating] = useState(false)
  const [videoGenerationStatus, setVideoGenerationStatus] = useState<'idle' | 'submitting' | 'processing' | 'completed' | 'failed'>('idle')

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

  // 生成 AI 回复的函数
  const generateAIResponse = async (userMessage: string, currentChatRounds: number) => {
    setIsGenerating(true)
    
    try {
      // 构建对话历史
      const conversationHistory = messages
        .filter(msg => msg.sender === "user" || msg.sender === "ai")
        .map(msg => ({
          role: msg.sender === "user" ? "user" as const : "assistant" as const,
          content: msg.text
        }))
        .concat({
          role: "user" as const,
          content: userMessage
        })

      // 使用统一的prompt系统
      const messagesForAI = createMessageArray('DREAM_INTERPRETATION', userMessage, conversationHistory.slice(0, -1));

      // 创建流式处理工具
      const streamingHandler = createStreamingAIHandler(
        (content: string, isStreaming: boolean) => {
          // 实时更新消息显示
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            
            if (lastMessage && lastMessage.sender === "ai" && lastMessage.isStreaming) {
              // 更新现有消息
              lastMessage.text = content;
            } else {
              // 创建新的流式消息
              newMessages.push({
                id: newMessages.length + 1,
                text: content,
                sender: "ai",
                time: new Date().toLocaleString(),
                isStreaming: true
              });
            }
            
            return newMessages;
          });
        },
        (finalContent: string) => {
          // 流式输出完成后，移除流式标记
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.isStreaming) {
              lastMessage.text = finalContent;
              delete lastMessage.isStreaming;
            }
            return newMessages;
          });
        }
      );

      // 调用 AI 大模型
      const result = await openAICustom(
        AI_MODEL.GPT_35_TURBO , // 可以根据需要调整模型
        messagesForAI,
        {
          stream: true,
          onStreamChunk: streamingHandler.handleChunk
        }
      );

      // 流式输出完成
      streamingHandler.handleComplete();

      // 检查是否需要显示分析选项
      if (currentChatRounds >= 4) {
        setShowAnalysisOptions(true)
      }

    } catch (error) {
      console.error("AI 调用失败:", error)
      // 添加错误消息
      const errorMessage = {
        id: messages.length + 1,
        text: "抱歉，AI 服务暂时不可用，请稍后再试。",
        sender: "ai",
        time: new Date().toLocaleString(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsGenerating(false)
    }
  }

  const sendMessage = async () => {
    if (!message.trim() || isGenerating) return

    const newMessage = {
      id: messages.length + 1,
      text: message,
      sender: "user",
      time: new Date().toLocaleString(),
    }

    const newMessages = [...messages, newMessage]
    setMessages(newMessages)
    setMessage("")
    const newChatRounds = chatRounds + 1
    setChatRounds(newChatRounds)

    // 调用 AI 生成回复
    await generateAIResponse(message, newChatRounds)
  }

  const generateDreamAnalysis = async () => {
    setShowAnalysisOptions(false)
    setIsGenerating(true)

    try {
      // 构建梦境分析提示词
      const dreamContent = messages
        .filter((m) => m.sender === "user")
        .map((m) => m.text)
        .join(" ")

      const analysisPrompt = `请为以下梦境内容生成专业的解析报告：

          梦境内容：${dreamContent}

          请按照以下格式生成解析报告：

          ✨ **梦境解析报告** ✨

          🔮 **象征意义**
          [分析梦境中各个元素的象征含义]

          🧠 **心理层面**
          [从心理学角度分析梦境反映的内心状态]

          💫 **预示含义**  
          [根据传统解梦理论分析可能的预示]

          📝 **建议**
          [给出具体的建议和指导]

          请确保解析专业、有深度，并且对用户有实际帮助。`

      const messagesForAnalysis = [
        { role: "system", content: "你是一个专业的梦境分析师，请根据用户提供的梦境内容生成详细的解析报告。" },
        { role: "user", content: analysisPrompt }
      ]

      let analysis = ""
      
      await openAICustom(
        "gpt-3.5-turbo",
        messagesForAnalysis,
        {
          stream: true,
          onStreamChunk: (chunk: string) => {
            analysis += chunk
            setAnalysisResult(analysis)
          }
        }
      )

      const analysisMessage = {
        id: messages.length + 100,
        text: "梦境解析已生成完成！",
        sender: "ai",
        time: new Date().toLocaleString(),
      }

      setMessages((prev) => [...prev, analysisMessage])

    } catch (error) {
      console.error("梦境解析生成失败:", error)
      setAnalysisResult("抱歉，梦境解析生成失败，请稍后再试。")
    } finally {
      setIsGenerating(false)
    }
  }

  const generateDreamVideo = async () => {
    setShowAnalysisOptions(false)
    setIsGenerating(true)
    setVideoGenerationStatus('submitting')

    try {
      // 构建梦境视频生成提示词
      const dreamContent = messages
        .filter((m) => m.sender === "user")
        .map((m) => m.text)
        .join(" ")

      // const videoPrompt = `请为以下梦境内容生成视频场景描述：

      //     梦境内容：${dreamContent}

      //     请生成一个详细的视频场景描述，包括：
      //     1. 场景设置和氛围
      //     2. 主要视觉元素
      //     3. 色彩搭配建议
      //     4. 音乐风格建议
      //     5. 特效建议

      //     这将用于AI视频生成。`

      // const messagesForVideo = [
      //   { role: "system", content: "你是一个专业的视频制作顾问，请根据梦境内容生成详细的视频制作指导。" },
      //   { role: "user", content: videoPrompt }
      // ]

      let videoDescription = ""
      
      // await openAICustom(
      //   "gpt-3.5-turbo",
      //   messagesForVideo,
      //   {
      //     stream: true,
      //     onStreamChunk: (chunk: string) => {
      //       videoDescription += chunk
      //     }
      //   }
      // )

      // 添加状态更新消息
      const statusMessage = {
        id: messages.length + 101,
        text: "正在生成梦境视频，请稍候...",
        sender: "ai",
        time: new Date().toLocaleString(),
      }
      setMessages((prev) => [...prev, statusMessage])

      // 构建视频生成的提示词
      const videoGenerationPrompt = dreamContent

      // const videoGenerationPrompt = `基于以下梦境内容生成一个富有想象力的视频：

      //   梦境内容：${dreamContent}

      //   视频要求：
      //   - 场景要体现梦境的奇幻和神秘感
      //   - 色彩要丰富且富有层次
      //   - 画面要流畅自然
      //   - 时长约10-15秒
      //   - 风格要唯美梦幻`

      // 提交视频生成任务
      setVideoGenerationStatus('processing')
      
      let submitResult;
      try {
        submitResult = await submitVideoGeneration({
          prompt: videoGenerationPrompt,
          // model: 'veo-3.0-generate-preview'
          model: AI_MODEL.VEO_3_GEN
        })

        if (!submitResult.success || !submitResult.taskId) {
          throw new Error(submitResult.error || '视频生成任务提交失败')
        }
      } catch (error) {
        // 特殊处理频率限制错误
        if (error instanceof Error && error.message.includes('429')) {
          throw new Error('veo-3.0模型每分钟最多3次请求，请稍后再试')
        }
        throw error
      }

      // 更新状态消息
      const updatingMessage = {
        id: messages.length + 102,
        text: `视频生成任务已提交，任务ID: ${submitResult.taskId}\n正在等待生成完成...`,
        sender: "ai",
        time: new Date().toLocaleString(),
      }
      setMessages((prev) => [...prev, updatingMessage])

      // 等待视频生成完成
      const videoResult = await waitForVideoGeneration(submitResult.taskId, 'veo-2.0-generate-001')

      if (videoResult.success && videoResult.status === 'completed' && videoResult.videoUrl) {
        // 设置视频URL
        setDreamVideoUrl(videoResult.videoUrl)
        setVideoGenerationStatus('completed')
        
        const successMessage = {
          id: messages.length + 103,
          text: `🎉 梦境视频生成完成！\n\n视频制作指导：\n${videoDescription}\n\n视频已准备就绪，可以观看了！`,
          sender: "ai",
          time: new Date().toLocaleString(),
        }
        setMessages((prev) => [...prev, successMessage])
      } else {
        throw new Error(videoResult.error || '视频生成失败')
      }

    } catch (error) {
      console.error("梦境视频生成失败:", error)
      setVideoGenerationStatus('failed')
      const errorMessage = {
        id: messages.length + 101,
        text: `抱歉，梦境视频生成失败：${error instanceof Error ? error.message : '未知错误'}`,
        sender: "ai",
        time: new Date().toLocaleString(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsGenerating(false)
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
                  time: new Date().toLocaleString(),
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
              {msg.isStreaming && (
                <div className="mt-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              )}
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
                disabled={isGenerating}
                className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-xl text-white hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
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
                disabled={isGenerating}
                className="bg-gradient-to-r from-pink-500 to-red-500 p-4 rounded-xl text-white hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="text-2xl mb-1">🎬</div>
                <div className="font-medium">梦境还原</div>
                <div className="text-xs opacity-90">消费50星币</div>
                <div className="text-xs opacity-70 mt-1">⚠️ 每分钟限制</div>
              </button>
            </div>
            
            {/* API限制提示 */}
            <div className="mt-4">
              <ApiLimitNotice type="video-generation" />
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
      {(dreamVideoUrl || videoGenerationStatus !== 'idle') && (
        <div className="px-4 mb-4">
          <div className="bg-slate-800/50 rounded-2xl overflow-hidden">
            {videoGenerationStatus === 'completed' && dreamVideoUrl && dreamVideoUrl.startsWith('http') ? (
              // 视频生成完成，显示视频播放器
              <div className="w-full">
                <video
                  className="w-full h-48 object-cover"
                  controls
                  autoPlay
                  muted
                  loop
                  poster="/placeholder.jpg"
                >
                  <source src={dreamVideoUrl} type="video/mp4" />
                  <source src={dreamVideoUrl} type="video/webm" />
                  您的浏览器不支持视频播放。
                </video>
                <div className="p-3 text-center">
                  <span className="text-white text-sm">✨ 梦境还原视频已生成完成 ✨</span>
                </div>
              </div>
            ) : videoGenerationStatus === 'processing' || videoGenerationStatus === 'submitting' ? (
              // 视频生成中，显示进度指示器
              <div className="w-full h-48 bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4 animate-pulse">🎬</div>
                  <h3 className="text-white text-xl mb-2">
                    {videoGenerationStatus === 'submitting' ? '正在提交视频生成任务...' : '正在生成梦境视频...'}
                  </h3>
                  <p className="text-slate-300">
                    {videoGenerationStatus === 'submitting' ? '请稍候，正在准备生成任务' : 'AI正在创作中，这可能需要几分钟时间'}
                  </p>
                  <div className="mt-4">
                    <div className="w-16 h-1 bg-white/30 rounded-full mx-auto overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </div>
            ) : videoGenerationStatus === 'failed' ? (
              // 视频生成失败
              <div className="w-full h-48 bg-gradient-to-br from-red-900 to-pink-900 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">❌</div>
                  <h3 className="text-white text-xl mb-2">视频生成失败</h3>
                  <p className="text-slate-300">请稍后重试或联系客服</p>
                  <button
                    onClick={() => {
                      setVideoGenerationStatus('idle')
                      setDreamVideoUrl("")
                    }}
                    className="mt-3 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-white text-sm transition-colors"
                  >
                    重新生成
                  </button>
                </div>
              </div>
            ) : (
              // 默认界面
              <div className="w-full h-48 bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">🎬</div>
                  <h3 className="text-white text-xl mb-2">梦境还原演示</h3>
                  <p className="text-slate-300">基于你的梦境描述生成</p>
                </div>
              </div>
            )}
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
            disabled={isGenerating}
            className="flex-1 px-4 py-3 bg-slate-700 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            onKeyPress={(e) => e.key === "Enter" && !isGenerating && sendMessage()}
          />
          <button
            onClick={sendMessage}
            disabled={isGenerating || !message.trim()}
            className="p-3 bg-purple-500 rounded-full hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
        {isGenerating && (
          <div className="mt-2 text-center">
            <span className="text-slate-400 text-sm">AI 正在思考中...</span>
          </div>
        )}
      </div>
    </div>
  )
}
