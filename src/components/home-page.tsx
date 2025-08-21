"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, Plus, Star, MessageSquare, Sparkles } from "lucide-react"

import { EnhancedFeatures, QuickActions } from "./enhanced-features"
import { dreamAPI } from "@/lib/services/apiService"

interface Dream {
  _id: string;
  title: string;
  images: string[];
  description: string;
  content: string;
  likes: number;
  comments: number;
  author: string;
  authorId: {
    _id: string;
    username: string;
    avatar: string;
  };
  tags: string[];
  interpretation: string;
  isFollowing: boolean;
  createdAt: string;
  updatedAt: string;
}

interface HomePageProps {
  onNavigate: (page: string, data?: any) => void
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [contentType, setContentType] = useState<"hot" | "following">("hot")
  const [showEnhancedFeatures, setShowEnhancedFeatures] = useState(false)
  const [dreams, setDreams] = useState<Dream[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 获取梦境数据
  useEffect(() => {
    const fetchDreams = async () => {
      try {
        setLoading(true)
        const response = await dreamAPI.getDreams({ limit: 20 })
        if (response.success) {
          setDreams(response.dreams || [])
        } else {
          setError('获取梦境数据失败')
        }
      } catch (err) {
        setError('网络请求失败')
        console.error('获取梦境数据错误:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchDreams()
  }, [])

  const filteredDreams = useMemo(() => {
    // 确保dreams是数组
    const safeDreams = Array.isArray(dreams) ? dreams : []

    if (!searchQuery.trim()) {
      return contentType === "hot" ? safeDreams : safeDreams.filter((dream) => dream.isFollowing)
    }

    return safeDreams.filter(
      (dream) =>
        dream.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dream.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dream.tags && Array.isArray(dream.tags) && dream.tags.some((tag) => tag?.toLowerCase().includes(searchQuery.toLowerCase()))),
    )
  }, [searchQuery, contentType, dreams])

  const leftColumnDreams = filteredDreams?.filter((_, index) => index % 2 === 0)||[]
  const rightColumnDreams = filteredDreams?.filter((_, index) => index % 2 === 1)||[]

  // 处理梦境点击
  const handleDreamClick = (dream: Dream) => {
    // 转换数据格式以兼容现有接口
    const dreamData = {
      id: dream._id,
      title: dream.title,
      images: dream.images,
      description: dream.description,
      content: dream.content,
      likes: dream.likes,
      comments: dream.comments,
      author: dream.author,
      tags: dream.tags,
      interpretation: dream.interpretation,
      isFollowing: dream.isFollowing,
    }
    onNavigate("dream-detail", dreamData)
  }

  if (loading) {
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white">加载中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h3 className="text-white text-lg font-medium mb-2">加载失败</h3>
          <p className="text-slate-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            重新加载
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20 relative">
      {/* 顶部区域 */}
      <div className="relative p-4 bg-gradient-to-b from-slate-900/80 to-transparent">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">星梦解析</h1>
              <p className="text-sm text-slate-300">探索梦境的奥秘</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowEnhancedFeatures(!showEnhancedFeatures)}
              className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700/50 transition-colors"
            >
              <Sparkles className="w-5 h-5 text-yellow-400" />
            </button>
            <button
              onClick={() => onNavigate("upload-dream")}
              className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700/50 transition-colors"
            >
              <Plus className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* 增强功能面板 */}
        {showEnhancedFeatures && (
          <div className="mb-6">
            <EnhancedFeatures onNavigate={onNavigate} userInfo={null} />
          </div>
        )}

        {/* 快捷操作 */}
        <QuickActions onNavigate={onNavigate} />

        {/* 搜索框 */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="搜索梦境解析..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        {/* 内容类型切换 */}
        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => setContentType("hot")}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              contentType === "hot" ? "bg-blue-500 text-white" : "bg-slate-800/50 text-slate-300 hover:text-white"
            }`}
          >
            🔥 热门梦境
          </button>
          <button
            onClick={() => setContentType("following")}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              contentType === "following"
                ? "bg-purple-500 text-white"
                : "bg-slate-800/50 text-slate-300 hover:text-white"
            }`}
          >
            👥 关注分享
          </button>
        </div>

        {/* 功能入口 */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => onNavigate("tree-hole")}
            className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 p-4 rounded-xl flex items-center justify-center space-x-2 hover:scale-105 transition-transform"
          >
            <MessageSquare className="w-5 h-5 text-white" />
            <span className="text-white font-medium">树洞</span>
          </button>
          <button
            onClick={() => onNavigate("star-map")}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-xl flex items-center justify-center space-x-2 hover:scale-105 transition-transform"
          >
            <Star className="w-5 h-5 text-white" />
            <span className="text-white font-medium">星图</span>
          </button>
        </div>
      </div>

      {/* 梦境列表 - 小红书风格瀑布流布局 */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            {searchQuery ? `搜索结果 (${filteredDreams?.length || 0})` : contentType === "hot" ? "热门梦境" : "关注分享"}
          </h2>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-blue-400 text-sm hover:text-blue-300 transition-colors"
            >
              清除搜索
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {/* 左列 */}
          <div className="flex-1 space-y-3">
            {leftColumnDreams?.map((dream, index) => (
              <div
                key={dream._id}
                onClick={() => handleDreamClick(dream)}
                className="bg-slate-800/50 rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300 cursor-pointer shadow-lg backdrop-blur-sm border border-slate-700/30"
              >
                <div className="relative">
                  <img
                    src={dream.images[0] || "/placeholder.svg?height=200&width=180&text=梦境"}
                    alt={dream.title}
                    width={180}
                    height={index % 3 === 0 ? 240 : index % 3 === 1 ? 200 : 180} // 不同高度
                    className="w-full object-cover"
                    style={{
                      height: `${160 + (index % 4) * 40}px`, // 动态高度：160, 200, 240, 280
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = "/placeholder.svg?height=200&width=180&text=梦境"
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* 标签 */}
                  <div className="absolute top-3 left-3">
                    <span className="bg-blue-500/90 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm font-medium">
                      #{dream.tags[0] || '梦境'}
                    </span>
                  </div>

                  {/* 底部信息 */}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2 drop-shadow-lg leading-tight">
                      {dream.title}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-white/90 flex items-center space-x-1 text-xs">
                          <span>❤️</span>
                          <span>{dream.likes}</span>
                        </span>
                        <span className="text-white/90 flex items-center space-x-1 text-xs">
                          <span>💬</span>
                          <span>{dream.comments}</span>
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-5 h-5 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">👤</span>
                        </div>
                        <span className="text-white/80 text-xs font-medium">{dream.author}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 右列 */}
          <div className="flex-1 space-y-3">
            {rightColumnDreams.map((dream, index) => (
              <div
                key={dream._id}
                onClick={() => handleDreamClick(dream)}
                className="bg-slate-800/50 rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300 cursor-pointer shadow-lg backdrop-blur-sm border border-slate-700/30"
              >
                <div className="relative">
                  <img
                    src={dream.images[0] || "/placeholder.svg?height=200&width=180&text=梦境"}
                    alt={dream.title}
                    width={180}
                    height={index % 3 === 0 ? 200 : index % 3 === 1 ? 260 : 180} // 不同高度
                    className="w-full object-cover"
                    style={{
                      height: `${180 + (index % 4) * 35}px`, // 动态高度：180, 215, 250, 285
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = "/placeholder.svg?height=200&width=180&text=梦境"
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* 标签 */}
                  <div className="absolute top-3 left-3">
                    <span className="bg-purple-500/90 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm font-medium">
                      #{dream.tags[0] || '梦境'}
                    </span>
                  </div>

                  {/* 底部信息 */}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2 drop-shadow-lg leading-tight">
                      {dream.title}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-white/90 flex items-center space-x-1 text-xs">
                          <span>❤️</span>
                          <span>{dream.likes}</span>
                        </span>
                        <span className="text-white/90 flex items-center space-x-1 text-xs">
                          <span>💬</span>
                          <span>{dream.comments}</span>
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-5 h-5 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">👤</span>
                        </div>
                        <span className="text-white/80 text-xs font-medium">{dream.author}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {(filteredDreams?.length || 0) === 0 && searchQuery && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-white text-lg font-medium mb-2">没有找到相关梦境</h3>
            <p className="text-slate-400">试试其他关键词吧</p>
          </div>
        )}

        {(filteredDreams?.length || 0) === 0 && !searchQuery && !loading && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💭</div>
            <h3 className="text-white text-lg font-medium mb-2">暂无梦境数据</h3>
            <p className="text-slate-400">成为第一个分享梦境的人吧</p>
            <button
              onClick={() => onNavigate("upload-dream")}
              className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              上传梦境
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
