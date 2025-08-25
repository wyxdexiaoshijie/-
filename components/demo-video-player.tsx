"use client"

import { useState, useEffect } from 'react'
import { Play, Pause } from 'lucide-react'

interface DemoVideoPlayerProps {
  className?: string
  dreamContent?: string
}

export function DemoVideoPlayer({ className = "", dreamContent }: DemoVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration] = useState(15) // 15秒演示视频

  useEffect(() => {
    if (!isPlaying) return

    const timer = setInterval(() => {
      setCurrentTime(prev => {
        if (prev >= duration) {
          return 0 // 循环播放
        }
        return prev + 0.1
      })
    }, 100)

    return () => clearInterval(timer)
  }, [isPlaying, duration])

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progress = (currentTime / duration) * 100

  return (
    <div className={`relative bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 rounded-lg overflow-hidden ${className}`}>
      {/* 动画背景 */}
      <div className="absolute inset-0">
        {/* 星空背景 */}
        <div className="absolute inset-0 bg-black/20">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        {/* 飞翔效果 */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className={`absolute w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full shadow-lg ${
              isPlaying ? 'animate-bounce' : ''
            }`}
            style={{
              left: `${20 + (progress * 0.6)}%`,
              top: `${30 + Math.sin(currentTime) * 10}%`,
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 0 20px rgba(255, 255, 0, 0.5)'
            }}
          >
            {/* 人物轮廓 */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-b from-blue-300 to-blue-500 opacity-80" />
          </div>

          {/* 云朵效果 */}
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`absolute bg-white/20 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
              style={{
                width: `${60 + i * 20}px`,
                height: `${30 + i * 10}px`,
                left: `${10 + i * 30}%`,
                top: `${60 + i * 10}%`,
                animationDelay: `${i * 0.5}s`
              }}
            />
          ))}
        </div>

        {/* 梦境文字效果 */}
        {dreamContent && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-black/50 backdrop-blur-sm rounded-lg p-3">
              <p className="text-white text-sm opacity-80 line-clamp-2">
                {dreamContent}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 播放控制层 */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 bg-black/20">
        <button
          onClick={togglePlay}
          className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-8 h-8 text-white" />
          ) : (
            <Play className="w-8 h-8 text-white ml-1" />
          )}
        </button>
      </div>

      {/* 进度条 */}
      <div className="absolute bottom-0 left-0 right-0 bg-black/30 p-2">
        <div className="flex items-center space-x-2 text-white text-xs">
          <span>{formatTime(currentTime)}</span>
          <div className="flex-1 bg-white/20 rounded-full h-1 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-400 to-purple-400 transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  )
}
