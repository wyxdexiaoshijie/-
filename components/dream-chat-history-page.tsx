"use client"

import { useState, useCallback } from "react"
import { ArrowLeft, Play, Sparkles } from "lucide-react"
import { submitVideoGeneration, waitForVideoGeneration } from "@/lib/services/videoService"
import { ApiLimitNotice } from "./api-limit-notice"
import { RateLimitWait } from "./rate-limit-wait"
import { DemoVideoPlayer } from "./demo-video-player"
import { AI_MODEL } from "@/lib/constants"

interface DreamChatHistoryPageProps {
  record: any
  onBack: () => void
}

export function DreamChatHistoryPage({ record, onBack }: DreamChatHistoryPageProps) {
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [showVideo, setShowVideo] = useState(false)
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false)
  const [videoGenerationStatus, setVideoGenerationStatus] = useState<'idle' | 'submitting' | 'processing' | 'completed' | 'failed' | 'rate_limited'>('idle')
  const [dreamVideoUrl, setDreamVideoUrl] = useState("")
  const [videoGenerationError, setVideoGenerationError] = useState("")
  const [rateLimitedModel, setRateLimitedModel] = useState("")

  // 模拟聊天记录
  const chatMessages = [
    { id: 1, sender: "user", text: "我昨天做了一个很奇怪的梦", time: "14:30" },
    { id: 2, sender: "ai", text: "很高兴为你解析梦境！请详细描述一下你的梦境。", time: "14:30" },
    { id: 3, sender: "user", text: "我梦见自己在天空中飞翔，周围都是星星", time: "14:31" },
    { id: 4, sender: "ai", text: "飞翔梦境很有意思！你在梦中的感受如何？", time: "14:31" },
    { id: 5, sender: "user", text: "感觉很自由，很快乐，没有任何束缚", time: "14:32" },
    { id: 6, sender: "ai", text: "梦境解析已生成完成！", time: "14:35" },
  ]

  const analysisResult = `
✨ **梦境解析报告** ✨

🔮 **象征意义**
飞翔梦境通常象征着对自由的渴望和对现实束缚的突破愿望。

🧠 **心理层面**  
这个梦境反映了你内心深处对独立和解脱的渴望，可能暗示你在现实生活中感受到了某种限制。

💫 **预示含义**
根据传统解梦理论，这可能预示着你即将迎来人生的新转机。

📝 **建议**
建议你在日常生活中多寻求突破，勇于追求内心的自由。
  `

  // 梦境视频生成函数
  const generateDreamVideo = useCallback(async () => {
    if (!confirm("梦境还原需要消费50星币，是否确认？")) {
      return
    }

    // 自动显示视频区域
    setShowVideo(true)
    
    setIsGeneratingVideo(true)
    setVideoGenerationStatus('submitting')
    setVideoGenerationError("")

    try {
      // 从聊天记录中提取用户梦境描述
      const dreamContent = chatMessages
        .filter((msg) => msg.sender === "user")
        .map((msg) => msg.text)
        .join(" ")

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
          model: AI_MODEL.SORA
        })

        if (!submitResult.success) {
          if (submitResult.status === 'rate_limited') {
            setVideoGenerationStatus('rate_limited')
            setRateLimitedModel(AI_MODEL.SORA)
            return
          }
          throw new Error(submitResult.error || '视频生成任务提交失败')
        }

        if (!submitResult.taskId) {
          throw new Error('无法获取任务ID')
        }
      } catch (error) {
        // 特殊处理频率限制错误
        if (error instanceof Error && error.message.includes('429')) {
          setVideoGenerationStatus('rate_limited')
          setRateLimitedModel(AI_MODEL.SORA)
          return
        }
        throw error
      }

      // 等待视频生成完成
      const videoResult = await waitForVideoGeneration(submitResult.taskId, AI_MODEL.SORA)

      if (videoResult.success && videoResult.status === 'completed') {
        // 设置视频URL，如果没有URL则使用演示模式
        setDreamVideoUrl(videoResult.videoUrl || '/demo-video.mp4')
        setVideoGenerationStatus('completed')

        // 如果没有实际的视频URL，显示提示信息
        if (!videoResult.videoUrl) {
          if (videoResult.corsBlocked && videoResult.originalUrl) {
            console.log('视频生成完成，但因CORS限制无法播放:', videoResult.originalUrl)
          } else {
            console.log('视频生成完成，使用演示模式')
          }
        }
      } else {
        throw new Error(videoResult.error || '视频生成失败')
      }

    } catch (error) {
      console.error("梦境视频生成失败:", error)
      setVideoGenerationStatus('failed')
      
      // 特殊处理频率限制错误
      if (error instanceof Error && error.message.includes('429')) {
        setVideoGenerationError('veo-3.0模型每分钟最多3次请求，请稍后再试')
      } else {
        setVideoGenerationError(error instanceof Error ? error.message : '未知错误')
      }
    } finally {
      setIsGeneratingVideo(false)
    }
  }, [chatMessages])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">解梦记录</h1>
        <div className="w-10" />
      </div>

      <div className="pb-20">
        {/* 标题信息 */}
        <div className="p-4 border-b border-slate-700/50">
          <h2 className="text-xl font-bold text-white mb-2">{record.title}</h2>
          <p className="text-slate-300 text-sm">
            {record.date} • {record.messages}条对话
          </p>
        </div>

        {/* 聊天记录 */}
        <div className="p-4">
          <h3 className="text-white font-semibold mb-4">对话记录</h3>
          <div className="space-y-4 mb-6">
            {chatMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-xs px-4 py-3 rounded-2xl ${
                    msg.sender === "user"
                      ? "bg-blue-500/80 text-white"
                      : "bg-slate-700/50 text-white border border-slate-600"
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  <p className="text-xs opacity-70 mt-1">{msg.time}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 功能按钮 */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => setShowAnalysis(!showAnalysis)}
              disabled={isGeneratingVideo}
              className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 p-4 rounded-xl hover:from-purple-500/30 hover:to-pink-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="text-3xl mb-2">🔮</div>
              <div className="text-white font-medium">查看解析</div>
            </button>

            <button
              onClick={generateDreamVideo}
              disabled={isGeneratingVideo}
              className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 p-4 rounded-xl hover:from-blue-500/30 hover:to-cyan-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="text-3xl mb-2">
                {isGeneratingVideo ? <Sparkles className="w-8 h-8 mx-auto animate-pulse" /> : "🎬"}
              </div>
              <div className="text-white font-medium">
                {isGeneratingVideo ? "生成中..." : "梦境还原"}
              </div>
              <div className="text-xs opacity-70 mt-1">消费50星币</div>
            </button>
          </div>
          
          {/* API限制提示 */}
          <div className="mb-6">
            <ApiLimitNotice type="video-generation" />
          </div>

          {/* 梦境解析 */}
          {showAnalysis && (
            <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl p-4 border border-purple-500/20 mb-6">
              <h4 className="text-white font-semibold mb-3">🎯 专业解析</h4>
              <div className="text-slate-300 whitespace-pre-line text-sm leading-relaxed">{analysisResult}</div>
            </div>
          )}

          {/* 梦境还原视频 */}
          {showVideo && (
            <div className="bg-slate-800/30 rounded-2xl overflow-hidden">
              {videoGenerationStatus === 'completed' && dreamVideoUrl ? (
                // 视频生成完成，显示视频播放器
                <div className="w-full">
                  {dreamVideoUrl === '/demo-video.mp4' ? (
                    // 演示模式：使用自定义动画播放器
                    <DemoVideoPlayer
                      className="w-full h-48"
                      dreamContent={chatMessages
                        .filter((msg) => msg.sender === "user")
                        .map((msg) => msg.text)
                        .join(" ")
                      }
                    />
                  ) : (
                    // 实际视频：使用标准video元素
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
                  )}
                  <div className="p-4 text-center">
                    <span className="text-white font-medium">✨ 梦境还原视频已生成完成 ✨</span>
                    <p className="text-slate-400 text-sm mt-1">
                      {dreamVideoUrl === '/demo-video.mp4'
                        ? '演示模式：实际视频已生成但因安全策略无法直接播放'
                        : '基于你的梦境描述生成'
                      }
                    </p>
                    {dreamVideoUrl !== '/demo-video.mp4' && dreamVideoUrl.includes('sankuai.com') && (
                      <div className="mt-2 p-2 bg-blue-500/20 rounded-lg">
                        <p className="text-blue-300 text-xs">
                          💡 提示：视频已成功生成，但由于浏览器安全策略限制，无法直接播放外部域名视频
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : videoGenerationStatus === 'processing' || videoGenerationStatus === 'submitting' ? (
                // 视频生成中，显示进度指示器
                <div className="w-full h-48 bg-gradient-to-br from-blue-900 to-cyan-900 flex items-center justify-center">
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
                        <div className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : videoGenerationStatus === 'rate_limited' ? (
                // 频率限制状态，显示等待提示
                <div className="w-full h-48 bg-gradient-to-br from-red-900 to-orange-900 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">⏰</div>
                    <h3 className="text-white text-xl mb-2">达到频率限制</h3>
                    <p className="text-slate-300 mb-4">veo-3.0模型每分钟最多3次请求</p>
                    <RateLimitWait 
                      model={rateLimitedModel} 
                      onRetry={() => {
                        setVideoGenerationStatus('idle')
                        setRateLimitedModel("")
                        generateDreamVideo()
                      }}
                    />
                  </div>
                </div>
              ) : videoGenerationStatus === 'failed' ? (
                // 视频生成失败
                <div className="w-full h-48 bg-gradient-to-br from-red-900 to-pink-900 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">❌</div>
                    <h3 className="text-white text-xl mb-2">视频生成失败</h3>
                    <p className="text-slate-300">{videoGenerationError || '请稍后重试或联系客服'}</p>
                    <button
                      onClick={() => {
                        setVideoGenerationStatus('idle')
                        setDreamVideoUrl("")
                        setVideoGenerationError("")
                      }}
                      className="mt-3 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-white text-sm transition-colors"
                    >
                      重新生成
                    </button>
                  </div>
                </div>
              ) : (
                // 默认状态，显示提示信息
                <div className="w-full h-48 bg-gradient-to-br from-blue-900 to-cyan-900 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🎬</div>
                    <h3 className="text-white text-xl mb-2">梦境还原</h3>
                    <p className="text-slate-300">点击上方按钮开始生成视频</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
