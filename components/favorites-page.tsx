"use client"

import { ArrowLeft, Heart } from "lucide-react"
import { MOCK_DREAMS } from "@/lib/constants"
import Image from "next/image"

interface FavoritesPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
  type: string
}

export function FavoritesPage({ onBack, onNavigate, type }: FavoritesPageProps) {
  const favoriteDreams = MOCK_DREAMS.slice(0, 4) // 模拟收藏的梦境

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">我的{type==='favorites'?'收藏':'喜欢'}</h1>
        <div className="w-10" />
      </div>

      {/* 收藏列表 */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-3">
          {favoriteDreams.map((dream) => (
            <div
              key={dream.id}
              onClick={() => onNavigate("dream-detail", dream)}
              className="bg-slate-800/50 rounded-xl overflow-hidden hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="relative h-32">
                <Image
                  src={dream.images[0] || "/placeholder.svg?height=128&width=200&text=梦境"}
                  alt={dream.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Heart className="w-5 h-5 text-red-400 fill-current" />
                </div>
              </div>
              <div className="p-3">
                <h3 className="text-white font-medium text-sm mb-1 line-clamp-1">{dream.title}</h3>
                <p className="text-slate-300 text-xs line-clamp-2">{dream.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
                  <span>❤️ {dream.likes}</span>
                  <span>💬 {dream.comments}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {favoriteDreams.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💝</div>
            <h3 className="text-white text-lg font-medium mb-2">还没有{type==='favorites'?'收藏':'喜欢'}</h3>
            <p className="text-slate-400">去发现一些有趣的梦境吧</p>
          </div>
        )}
      </div>
    </div>
  )
}
