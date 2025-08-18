"use client"

import { ArrowLeft, MessageCircle, Calendar } from "lucide-react"
import { MOCK_DREAM_HISTORY } from "@/lib/constants"

interface DreamHistoryPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function DreamHistoryPage({ onBack, onNavigate }: DreamHistoryPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">梦境历史</h1>
        <div className="w-10" />
      </div>

      <div className="p-4">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">💭</div>
          <h2 className="text-xl font-bold text-white mb-2">解梦记录</h2>
          <p className="text-slate-300">与小美解梦的对话历史</p>
        </div>

        <div className="space-y-4">
          {MOCK_DREAM_HISTORY.map((record) => (
            <div
              key={record.id}
              onClick={() => onNavigate("dream-chat-history", record)}
              className="p-4 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-medium mb-1">{record.title}</h3>
                  <p className="text-slate-300 text-sm mb-2 line-clamp-2">{record.summary}</p>
                  <div className="flex items-center space-x-4 text-xs text-slate-400">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{record.date}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageCircle className="w-3 h-3" />
                      <span>{record.messages}条对话</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {MOCK_DREAM_HISTORY.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-white text-lg font-medium mb-2">还没有解梦记录</h3>
            <p className="text-slate-400">去和小美聊聊你的梦境吧</p>
          </div>
        )}
      </div>
    </div>
  )
}
