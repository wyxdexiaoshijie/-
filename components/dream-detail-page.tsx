"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share,
  Play,
  Pause,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Volume2,
} from "lucide-react"
import { MOCK_COMMENTS } from "@/lib/constants"
import Image from "next/image"

interface DreamDetailPageProps {
  dream: any
  onBack: () => void
}

export function DreamDetailPage({ dream, onBack }: DreamDetailPageProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isLiked, setIsLiked] = useState(false)
  const [showComments, setShowComments] = useState(true)
  const [comments, setComments] = useState(MOCK_COMMENTS)
  const [newComment, setNewComment] = useState("")
  const [showShareModal, setShowShareModal] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [videoDuration, setVideoDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(1)
  const [showControls, setShowControls] = useState(true)
  const [videoError, setVideoError] = useState(false)
  const controlsTimeoutRef = useRef<NodeJS.Timeout>()
  const [videoUrl, setVideoUrl] = useState<string>("")
  const [isLoadingVideo, setIsLoadingVideo] = useState(false)
  const [videoTitle, setVideoTitle] = useState("")

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  // 获取随机视频资源
  const fetchRandomVideo = async () => {
    try {
      setIsLoadingVideo(true)

      // 首先尝试从数据库获取已完成的梦境视频
      const response = await fetch('/api/dream-videos?status=completed&limit=50')
      const data = await response.json()

      if (data.success && data.data && data.data.length > 0) {
        // 随机选择一个视频
        const randomIndex = Math.floor(Math.random() * data.data.length)
        const selectedVideo = data.data[randomIndex]

        if (selectedVideo.videoUrl) {
          setVideoUrl(selectedVideo.videoUrl)
          setVideoTitle(selectedVideo.dreamTitle || '梦境还原')
          console.log('使用数据库中的视频:', selectedVideo.dreamTitle)
          return
        }
      }

      // 如果数据库中没有视频，直接使用演示模式避免CORS问题
      const demoVideos = [
        {
          url: '', // 空URL，使用演示模式
          title: '梦境还原 - 奇幻世界'
        },
        {
          url: '', // 空URL，使用演示模式
          title: '梦境还原 - 象之梦'
        },
        {
          url: '', // 空URL，使用演示模式
          title: '梦境还原 - 火焰之舞'
        },
        {
          url: '', // 空URL，使用演示模式
          title: '梦境还原 - 龙之传说'
        }
      ]

      const randomDemoVideo = demoVideos[Math.floor(Math.random() * demoVideos.length)]
      setVideoUrl(randomDemoVideo.url)
      setVideoTitle(randomDemoVideo.title)
      setVideoError(true) // 设置为演示模式
      console.log('使用演示模式视频:', randomDemoVideo.title)

    } catch (error) {
      console.error('获取视频资源失败:', error)
      // 设置为演示模式，避免CORS问题
      setVideoUrl('')
      setVideoTitle('梦境还原 - 演示模式')
      setVideoError(true)
    } finally {
      setIsLoadingVideo(false)
    }
  }

  // 组件挂载时获取视频资源
  useEffect(() => {
    fetchRandomVideo()
  }, [])

  const toggleVideo = () => {
    if (videoError) {
      setIsVideoPlaying(!isVideoPlaying)
      return
    }

    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play().catch((error) => {
          console.warn("Video play failed:", error)
          setVideoError(true)
          setIsVideoPlaying(!isVideoPlaying)
        })
      }
      setIsVideoPlaying(!isVideoPlaying)
    }
  }

  const handleTimeUpdate = () => {
    if (videoRef.current && !videoError) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current && !videoError) {
      setVideoDuration(videoRef.current.duration)
    }
  }

  const handleVideoError = () => {
    console.warn("Video loading failed, switching to demo mode")
    setVideoError(true)
    setVideoDuration(120)
    setVideoUrl('')
    setVideoTitle('梦境还原 - 演示模式')
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const newTime = (clickX / rect.width) * (videoDuration || 120)

    if (videoRef.current && !videoError) {
      videoRef.current.currentTime = newTime
    }
    setCurrentTime(newTime)
  }

  const toggleFullscreen = async () => {
    const videoModal = document.querySelector(".video-modal") as HTMLElement

    if (!isFullscreen) {
      try {
        if (videoModal?.requestFullscreen) {
          await videoModal.requestFullscreen()
        }
      } catch (error) {
        console.error("Failed to enter fullscreen:", error)
      }
    } else {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen()
        }
      } catch (error) {
        console.error("Failed to exit fullscreen:", error)
      }
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number.parseFloat(e.target.value)
    setVolume(newVolume)
    if (videoRef.current) {
      videoRef.current.volume = newVolume
    }
  }

  const formatVideoTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const changePlaybackRate = () => {
    const rates = [0.5, 1, 1.25, 1.5, 2]
    const currentIndex = rates.indexOf(playbackRate)
    const nextRate = rates[(currentIndex + 1) % rates.length]
    setPlaybackRate(nextRate)
    if (videoRef.current && !videoError) {
      videoRef.current.playbackRate = nextRate
    }
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % dream.images.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + dream.images.length) % dream.images.length)
  }

  const addComment = () => {
    if (!newComment.trim()) return

    const comment = {
      id: comments.length + 1,
      user: "我",
      avatar: "/user-avatar-1.png",
      content: newComment,
      time: Date.now().toString(),
      likes: 0,
    }

    setComments([...comments, comment])
    setNewComment("")
  }

  const handleMouseMove = () => {
    setShowControls(true)
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current)
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isVideoPlaying) {
        setShowControls(false)
      }
    }, 3000)
  }

  const handleShare = (platform: string) => {
    const shareText = `我在星梦解析发现了一个很棒的梦境解析：${dream.title}`
    const shareUrl = `https://stardream.app/dream/${dream.id}`

    switch (platform) {
      case "wechat":
        alert(`分享到微信好友\n标题：${dream.title}\n内容：${shareText}`)
        break
      case "moments":
        alert(`分享到朋友圈\n标题：${dream.title}\n内容：${shareText}`)
        break
      case "qq":
        alert(`分享到QQ好友\n标题：${dream.title}\n内容：${shareText}`)
        break
      case "copy":
        navigator.clipboard.writeText(`${shareText}\n${shareUrl}`)
        alert("链接已复制到剪贴板")
        break
    }
    setShowShareModal(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">梦境详情</h1>
        <button
          onClick={() => setShowShareModal(true)}
          className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
        >
          <Share className="w-6 h-6 text-white" />
        </button>
      </div>

      <div className="pb-20">
        {/* 轮播图区域 */}
        <div className="relative h-64 bg-black">
          <Image
            src={dream.images[currentImageIndex] || "/placeholder.svg?height=256&width=400&text=梦境"}
            alt={dream.title}
            fill
            className="object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = "/placeholder.svg?height=256&width=400&text=梦境"
            }}
          />

          {/* 轮播控制 */}
          {dream.images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* 指示器 */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {dream.images.map((_: any, index: number) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentImageIndex ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* 梦境还原按钮 */}
          <button
            onClick={() => setIsVideoModalOpen(true)}
            className="absolute bottom-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 rounded-full flex items-center space-x-2 hover:scale-105 transition-transform shadow-lg"
          >
            <Play className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">梦境还原</span>
          </button>
        </div>

        {/* 内容区域 */}
        <div className="p-4">
          {/* 标题和作者 */}
          <div className="mb-4">
            <h2 className="text-xl font-bold text-white mb-2">{dream.title}</h2>
            <div className="flex items-center space-x-3 text-slate-300 text-sm">
              <span>by {dream.author}</span>
              <span>•</span>
              <span>2小时前</span>
            </div>
          </div>

          {/* 标签 */}
          <div className="flex flex-wrap gap-2 mb-4">
            {dream.tags?.map((tag: string) => (
              <span
                key={tag}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* 梦境描述 */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white mb-3">梦境描述</h3>
            <p className="text-slate-300 leading-relaxed">{dream.content}</p>
          </div>

          {/* 专业解析 */}
          <div className="mb-6 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/20">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center space-x-2">
              <span>🔮</span>
              <span>专业解析</span>
            </h3>
            <p className="text-slate-300 leading-relaxed">{dream.interpretation}</p>
          </div>

          {/* 互动按钮 */}
          <div className="flex items-center justify-between py-4 border-t border-slate-700">
            <button
              onClick={() => setIsLiked(!isLiked)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-colors ${
                isLiked ? "bg-red-500/20 text-red-400" : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
              <span>{dream.likes + (isLiked ? 1 : 0)}</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-700/50 text-slate-300 rounded-full hover:bg-slate-600/50 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{comments.length}</span>
            </button>

            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-700/50 text-slate-300 rounded-full hover:bg-slate-600/50 transition-colors"
            >
              <Share className="w-5 h-5" />
              <span>分享</span>
            </button>
          </div>

          {/* 评论区域 */}
          {showComments && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-white mb-4">用户评论</h3>
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex space-x-3 p-4 bg-slate-800/30 rounded-xl">
                    <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                      <Image
                        src={comment.avatar || "/placeholder.svg?height=40&width=40&text=头像"}
                        alt={comment.user}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.src = "/placeholder.svg?height=40&width=40&text=头像"
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-white font-medium text-sm">{comment.user}</span>
                        <span className="text-slate-400 text-xs">{comment.time}</span>
                      </div>
                      <p className="text-slate-300 text-sm mb-2">{comment.content}</p>
                      <button className="flex items-center space-x-1 text-slate-400 text-xs hover:text-slate-300 transition-colors">
                        <Heart className="w-3 h-3" />
                        <span>{comment.likes}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 评论输入框 */}
              <div className="mt-4 flex space-x-3">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="写下你的想法..."
                  className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => e.key === "Enter" && addComment()}
                />
                <button
                  onClick={addComment}
                  className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
                  disabled={!newComment.trim()}
                >
                  发送
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 分享弹窗 */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full border border-slate-600">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white font-semibold">分享到</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="p-2 hover:bg-slate-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleShare("wechat")}
                className="flex flex-col items-center space-y-2 p-4 bg-green-500/20 border border-green-500/30 rounded-xl hover:bg-green-500/30 transition-colors"
              >
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">微</span>
                </div>
                <span className="text-white text-sm">微信好友</span>
              </button>

              <button
                onClick={() => handleShare("moments")}
                className="flex flex-col items-center space-y-2 p-4 bg-orange-500/20 border border-orange-500/30 rounded-xl hover:bg-orange-500/30 transition-colors"
              >
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">圈</span>
                </div>
                <span className="text-white text-sm">朋友圈</span>
              </button>

              <button
                onClick={() => handleShare("qq")}
                className="flex flex-col items-center space-y-2 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-colors"
              >
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">Q</span>
                </div>
                <span className="text-white text-sm">QQ好友</span>
              </button>

              <button
                onClick={() => handleShare("copy")}
                className="flex flex-col items-center space-y-2 p-4 bg-slate-600/20 border border-slate-600/30 rounded-xl hover:bg-slate-600/30 transition-colors"
              >
                <div className="w-12 h-12 bg-slate-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">📋</span>
                </div>
                <span className="text-white text-sm">复制链接</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 增强的视频弹框 */}
      {isVideoModalOpen && (
        <div
          className="video-modal fixed inset-0 bg-gradient-to-br from-slate-900/95 via-purple-900/90 to-slate-900/95 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onMouseMove={handleMouseMove}
        >
          <div
            className={`bg-slate-800/90 backdrop-blur-md rounded-2xl overflow-hidden border border-slate-700/50 shadow-2xl transition-all duration-300 ${
              isFullscreen ? "w-full h-full max-w-none max-h-none" : "max-w-4xl w-full max-h-[80vh]"
            }`}
          >
            {/* 弹框头部 */}
            <div
              className={`flex items-center justify-between p-4 border-b border-slate-700/50 transition-opacity duration-300 ${
                isFullscreen && !showControls ? "opacity-0" : "opacity-100"
              }`}
            >
              <h3 className="text-white font-semibold">{videoTitle || `梦境还原 - ${dream.title}`}</h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleFullscreen}
                  className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
                  title={isFullscreen ? "退出全屏" : "全屏播放"}
                >
                  <Maximize className="w-5 h-5 text-white" />
                </button>
                <button
                  onClick={() => {
                    setIsVideoModalOpen(false)
                    setIsVideoPlaying(false)
                    setVideoError(false)
                    if (videoRef.current) {
                      videoRef.current.pause()
                    }
                  }}
                  className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>

            {/* 视频区域 */}
            <div className="relative bg-gradient-to-br from-slate-800 via-purple-900/30 to-slate-800">
              {videoError ? (
                // 模拟视频播放界面
                <div
                  className={`w-full bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center ${isFullscreen ? "h-screen" : "h-auto max-h-[60vh] min-h-[300px]"}`}
                >
                  <div className="text-center">
                    <div className="text-6xl mb-4">🎬</div>
                    <h3 className="text-white text-xl mb-2">梦境还原演示</h3>
                    <p className="text-slate-300">基于你的梦境描述生成</p>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  {isLoadingVideo && (
                    <div className={`w-full bg-slate-800 flex items-center justify-center ${isFullscreen ? "h-screen" : "h-auto max-h-[60vh] min-h-[300px]"}`}>
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                        <p className="text-white">正在加载视频资源...</p>
                      </div>
                    </div>
                  )}
                  {!isLoadingVideo && videoUrl && (
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      className={`w-full object-contain ${isFullscreen ? "h-screen" : "h-auto max-h-[60vh]"}`}
                      onPlay={() => setIsVideoPlaying(true)}
                      onPause={() => setIsVideoPlaying(false)}
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onError={handleVideoError}
                      controls={false}
                      onClick={toggleVideo}
                    />
                  )}
                </div>
              )}

              {/* 视频控制层 */}
              <div
                className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 ${
                  showControls ? "opacity-100" : "opacity-0"
                }`}
              >
                {/* 中央播放按钮 */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <button
                    onClick={toggleVideo}
                    className="p-4 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 hover:scale-110"
                  >
                    {isVideoPlaying ? (
                      <Pause className="w-8 h-8 text-white" />
                    ) : (
                      <Play className="w-8 h-8 text-white" />
                    )}
                  </button>
                </div>

                {/* 底部控制栏 */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  {/* 进度条 */}
                  <div className="flex items-center space-x-3 text-white text-sm mb-3">
                    <span className="min-w-[40px]">{formatVideoTime(currentTime)}</span>
                    <div
                      className="flex-1 bg-white/20 rounded-full h-2 cursor-pointer relative group"
                      onClick={handleSeek}
                    >
                      <div
                        className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-300 relative"
                        style={{ width: `${videoDuration ? (currentTime / videoDuration) * 100 : 0}%` }}
                      >
                        <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                    <span className="min-w-[40px]">{formatVideoTime(videoDuration)}</span>
                  </div>

                  {/* 控制按钮 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={toggleVideo}
                        className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                      >
                        {isVideoPlaying ? (
                          <Pause className="w-5 h-5 text-white" />
                        ) : (
                          <Play className="w-5 h-5 text-white" />
                        )}
                      </button>

                      <button
                        onClick={changePlaybackRate}
                        className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors text-white text-sm font-medium"
                      >
                        {playbackRate}x
                      </button>

                      {/* 音量控制 */}
                      <div className="flex items-center space-x-2">
                        <Volume2 className="w-4 h-4 text-white" />
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={volume}
                          onChange={handleVolumeChange}
                          className="w-16 h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
                        />
                      </div>
                    </div>

                    <button
                      onClick={toggleFullscreen}
                      className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                    >
                      <Maximize className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 视频描述 */}
            {!isFullscreen && (
              <div className="p-4 bg-slate-800/50">
                <p className="text-slate-300 text-sm">
                  {videoError
                    ? "演示模式：根据梦境描述生成的视觉化还原，帮助您更好地理解梦境的象征意义。"
                    : "根据梦境描述生成的视觉化还原，帮助您更好地理解梦境的象征意义。"}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
