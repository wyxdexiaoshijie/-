"use client"

import { useState } from "react"
import { ArrowLeft, Play } from "lucide-react"

interface DreamChatHistoryPageProps {
  record: any
  onBack: () => void
}

export function DreamChatHistoryPage({ record, onBack }: DreamChatHistoryPageProps) {
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [showVideo, setShowVideo] = useState(false)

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
              className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 p-4 rounded-xl hover:from-purple-500/30 hover:to-pink-500/30 transition-colors"
            >
              <div className="text-3xl mb-2">🔮</div>
              <div className="text-white font-medium">查看解析</div>
            </button>

            <button
              onClick={() => setShowVideo(!showVideo)}
              className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 p-4 rounded-xl hover:from-blue-500/30 hover:to-cyan-500/30 transition-colors"
            >
              <div className="text-3xl mb-2">🎬</div>
              <div className="text-white font-medium">梦境还原</div>
            </button>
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
              <div className="relative">
                <video
                  src="https://www.learningcontainer.com/wp-content/uploads/2020/05/sample-mp4-file.mp4"
                  controls
                  className="w-full h-48 object-cover"
                  poster="/placeholder.svg?height=192&width=300&text=梦境还原"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-center justify-center">
                  <button className="p-4 bg-white/20 backdrop-blur-sm rounded-full">
                    <Play className="w-8 h-8 text-white" />
                  </button>
                </div>
              </div>
              <div className="p-4 text-center">
                <span className="text-white font-medium">✨ 梦境还原视频 ✨</span>
                <p className="text-slate-400 text-sm mt-1">基于你的梦境描述生成</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
