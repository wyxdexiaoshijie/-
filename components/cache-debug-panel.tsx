"use client"

import { useState, useEffect } from "react"
import { ContentPageCacheManager } from "@/lib/services/cacheService"
import { MusicCacheService } from "@/lib/services/musicCacheService"

interface CacheDebugPanelProps {
  isVisible?: boolean
  onToggle?: () => void
}

export function CacheDebugPanel({ isVisible = false, onToggle }: CacheDebugPanelProps) {
  const [cacheStats, setCacheStats] = useState({
    contentCache: {
      hasCache: false,
      remainingTime: -1
    },
    musicCache: {
      hasCache: false,
      remainingTime: -1,
      cacheSize: 0
    }
  })

  const updateCacheStats = () => {
    const contentCacheStats = {
      hasCache: ContentPageCacheManager.hasValidCache(),
      remainingTime: ContentPageCacheManager.getCacheRemainingTime()
    }

    const musicCacheStats = MusicCacheService.getCacheStats()

    setCacheStats({
      contentCache: contentCacheStats,
      musicCache: musicCacheStats
    })
  }

  useEffect(() => {
    if (isVisible) {
      updateCacheStats()
      const interval = setInterval(updateCacheStats, 1000) // 每秒更新
      return () => clearInterval(interval)
    }
  }, [isVisible])

  const handleClearContentCache = () => {
    ContentPageCacheManager.clearCache()
    updateCacheStats()
  }

  const handleClearMusicCache = () => {
    MusicCacheService.clearMusicCache()
    updateCacheStats()
  }

  const handleRefreshMusicCache = async () => {
    try {
      await MusicCacheService.refreshMusicData()
      updateCacheStats()
    } catch (error) {
      console.error('刷新音乐缓存失败:', error)
    }
  }

  const formatTime = (seconds: number) => {
    if (seconds < 0) return '无缓存'
    if (seconds === 0) return '已过期'
    return `${seconds}秒`
  }

  if (!isVisible) {
    return (
      <></>
      // <button
      //   onClick={onToggle}
      //   className="fixed top-4 right-4 z-50 px-3 py-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400 text-sm hover:bg-blue-500/30 transition-colors"
      // >
      //   🔧 缓存调试
      // </button>
    )
  }

  return (
    <div className="fixed top-4 right-4 z-50 w-80 bg-slate-800/95 backdrop-blur-md border border-slate-700 rounded-xl p-4 text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">🔧 缓存调试面板</h3>
        <button
          onClick={onToggle}
          className="text-slate-400 hover:text-white transition-colors"
        >
          ✕
        </button>
      </div>

      {/* 内容页缓存状态 */}
      <div className="mb-4 p-3 bg-slate-700/50 rounded-lg">
        <h4 className="text-sm font-medium mb-2 flex items-center">
          📦 内容页缓存
          <span className={`ml-2 w-2 h-2 rounded-full ${
            cacheStats.contentCache.hasCache ? 'bg-green-500' : 'bg-red-500'
          }`}></span>
        </h4>
        <div className="text-xs space-y-1">
          <div>状态: {cacheStats.contentCache.hasCache ? '有效' : '无效'}</div>
          <div>剩余时间: {formatTime(cacheStats.contentCache.remainingTime)}</div>
        </div>
        <button
          onClick={handleClearContentCache}
          className="mt-2 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded text-red-400 text-xs hover:bg-red-500/30 transition-colors"
        >
          清除缓存
        </button>
      </div>

      {/* 音乐缓存状态 */}
      <div className="mb-4 p-3 bg-slate-700/50 rounded-lg">
        <h4 className="text-sm font-medium mb-2 flex items-center">
          🎵 音乐缓存
          <span className={`ml-2 w-2 h-2 rounded-full ${
            cacheStats.musicCache.hasCache ? 'bg-green-500' : 'bg-red-500'
          }`}></span>
        </h4>
        <div className="text-xs space-y-1">
          <div>状态: {cacheStats.musicCache.hasCache ? '有效' : '无效'}</div>
          <div>剩余时间: {formatTime(cacheStats.musicCache.remainingTime)}</div>
          <div>缓存数量: {cacheStats.musicCache.cacheSize} 首</div>
        </div>
        <div className="flex space-x-2 mt-2">
          <button
            onClick={handleClearMusicCache}
            className="px-2 py-1 bg-red-500/20 border border-red-500/30 rounded text-red-400 text-xs hover:bg-red-500/30 transition-colors"
          >
            清除缓存
          </button>
          <button
            onClick={handleRefreshMusicCache}
            className="px-2 py-1 bg-blue-500/20 border border-blue-500/30 rounded text-blue-400 text-xs hover:bg-blue-500/30 transition-colors"
          >
            刷新缓存
          </button>
        </div>
      </div>

      {/* 操作说明 */}
      <div className="text-xs text-slate-400 space-y-1">
        <div>💡 缓存时长: 60秒</div>
        <div>🔄 自动刷新: 每秒更新状态</div>
        <div>🚀 预加载: 应用启动时自动加载</div>
      </div>
    </div>
  )
}

export default CacheDebugPanel
