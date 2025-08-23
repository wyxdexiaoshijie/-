"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Share,
  SkipBack,
  SkipForward,
} from "lucide-react"

interface VideoDetailPageProps {
  video: any
  onBack: () => void
}

export function VideoDetailPage({ video, onBack }: VideoDetailPageProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [showControls, setShowControls] = useState(true)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showSpeedMenu, setShowSpeedMenu] = useState(false)
  const [videoError, setVideoError] = useState(video?.videoError || !video?.videoUrl && !video?.url)
  const controlsTimeoutRef = useRef<NodeJS.Timeout>()
  const playPromiseRef = useRef<Promise<void> | null>(null)

  // 使用传入的视频URL，如果没有则显示演示模式
  const videoUrl = video?.videoUrl || video?.url || ""

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleTimeUpdate = () => setCurrentTime(video.currentTime)
    const handleLoadedMetadata = () => setDuration(video.duration)
    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)
    const handleEnded = () => setIsPlaying(false)
    const handleError = () => {
      console.warn("Video loading failed:", video.error)
      setVideoError(true)
      setIsPlaying(false)
    }
    const handleCanPlay = () => {
      setVideoError(false)
    }

    video.addEventListener("timeupdate", handleTimeUpdate)
    video.addEventListener("loadedmetadata", handleLoadedMetadata)
    video.addEventListener("play", handlePlay)
    video.addEventListener("pause", handlePause)
    video.addEventListener("ended", handleEnded)
    video.addEventListener("error", handleError)
    video.addEventListener("canplay", handleCanPlay)

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate)
      video.removeEventListener("loadedmetadata", handleLoadedMetadata)
      video.removeEventListener("play", handlePlay)
      video.removeEventListener("pause", handlePause)
      video.removeEventListener("ended", handleEnded)
      video.removeEventListener("error", handleError)
      video.removeEventListener("canplay", handleCanPlay)

      if (playPromiseRef.current) {
        playPromiseRef.current.catch(() => {
          // Ignore AbortError on cleanup
        })
      }
    }
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  const togglePlay = async () => {
    const video = videoRef.current
    if (!video || videoError) return

    try {
      if (isPlaying) {
        video.pause()
      } else {
        if (playPromiseRef.current) {
          await playPromiseRef.current.catch(() => {})
        }

        if (video.isConnected) {
          playPromiseRef.current = video.play()
          await playPromiseRef.current
          playPromiseRef.current = null
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.warn("Video play failed:", error)
        setVideoError(true)
      }
      playPromiseRef.current = null
    }
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current && duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const newTime = (clickX / rect.width) * duration
      videoRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number.parseFloat(e.target.value)
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
    if (videoRef.current) {
      videoRef.current.volume = newVolume
    }
  }

  const toggleMute = () => {
    if (videoRef.current) {
      const newMuted = !isMuted
      setIsMuted(newMuted)
      videoRef.current.muted = newMuted
      if (newMuted) {
        videoRef.current.volume = 0
      } else {
        videoRef.current.volume = volume
      }
    }
  }

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      try {
        await videoRef.current?.requestFullscreen()
      } catch (error) {
        console.error("Failed to enter fullscreen:", error)
      }
    } else {
      try {
        await document.exitFullscreen()
      } catch (error) {
        console.error("Failed to exit fullscreen:", error)
      }
    }
  }

  const changePlaybackRate = (rate: number) => {
    setPlaybackRate(rate)
    if (videoRef.current) {
      videoRef.current.playbackRate = rate
    }
    setShowSpeedMenu(false)
  }

  const skipTime = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, Math.min(duration, currentTime + seconds))
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleMouseMove = () => {
    setShowControls(true)
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current)
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && isFullscreen) {
        setShowControls(false)
      }
    }, 3000)
  }

  const handleShare = (platform: string) => {
    const shareText = `我在星梦解析发现了一个很棒的视频：${video.title}`
    const shareUrl = `https://stardream.app/video/${video.id}`

    switch (platform) {
      case "wechat":
        alert(`分享到微信好友\n标题：${video.title}\n内容：${shareText}`)
        break
      case "moments":
        alert(`分享到朋友圈\n标题：${video.title}\n内容：${shareText}`)
        break
      case "qq":
        alert(`分享到QQ好友\n标题：${video.title}\n内容：${shareText}`)
        break
      case "copy":
        navigator.clipboard.writeText(`${shareText}\n${shareUrl}`)
        alert("链接已复制到剪贴板")
        break
    }
    setShowShareModal(false)
  }

  return (
    <div className="min-h-screen bg-black relative" onMouseMove={handleMouseMove}>
      {!isFullscreen && (
        <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md absolute top-0 left-0 right-0 z-20">
          <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <h1 className="text-lg font-semibold text-white">{video.title}</h1>
          <button
            onClick={() => setShowShareModal(true)}
            className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
          >
            <Share className="w-6 h-6 text-white" />
          </button>
        </div>
      )}

      <div className="relative w-full h-screen flex items-center justify-center">
        <video
          ref={videoRef}
          src={'https://alimov2.a.kwimgs.com/upic/2023/05/29/12/BMjAyMzA1MjkxMjA4MzBfODc4ODYzMTE3XzEwNDI0ODk2ODEwMl8xXzM=_b_Bbb1823a5e9bee463527153837d84de6d.mp4?clientCacheKey=3xnssi587b5nx56_b.mp4&tt=b&di=78e49c3f&bp=13414'}
          className="w-full h-full object-contain"
          onClick={togglePlay}
          poster="https://alimov2.a.kwimgs.com/upic/2023/05/29/12/BMjAyMzA1MjkxMjA4MzBfODc4ODYzMTE3XzEwNDI0ODk2ODEwMl8xXzM=_b_Bbb1823a5e9bee463527153837d84de6d.mp4?clientCacheKey=3xnssi587b5nx56_b.mp4&tt=b&di=78e49c3f&bp=13414"
          crossOrigin="anonymous"
          preload="metadata"
        />

        {/* 视频错误提示 */}
        {videoError && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center p-8">
              <div className="text-6xl mb-4">📹</div>
              <h3 className="text-white text-xl font-medium mb-2">视频加载失败</h3>
              <p className="text-slate-400 mb-4">视频资源暂时无法播放，请稍后重试</p>
              <button
                onClick={() => {
                  setVideoError(false)
                  if (videoRef.current) {
                    videoRef.current.load()
                  }
                }}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                重新加载
              </button>
            </div>
          </div>
        )}

        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 transition-opacity duration-300 ${
            showControls && !videoError ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            {!videoError && (
              <button
                onClick={togglePlay}
                className="p-4 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 hover:scale-110"
              >
                {isPlaying ? <Pause className="w-12 h-12 text-white" /> : <Play className="w-12 h-12 text-white" />}
              </button>
            )}
          </div>

          {!videoError && (
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-center space-x-4 text-white text-sm mb-4">
                <span className="min-w-[50px]">{formatTime(currentTime)}</span>
                <div className="flex-1 bg-white/20 rounded-full h-2 cursor-pointer relative group" onClick={handleSeek}>
                  <div
                    className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-300 relative"
                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  >
                    <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
                <span className="min-w-[50px]">{formatTime(duration)}</span>
              </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={togglePlay}
                  className="p-3 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                >
                  {isPlaying ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white" />}
                </button>

                <button
                  onClick={() => skipTime(-10)}
                  className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                >
                  <SkipBack className="w-5 h-5 text-white" />
                </button>

                <button
                  onClick={() => skipTime(10)}
                  className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                >
                  <SkipForward className="w-5 h-5 text-white" />
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleMute}
                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                  >
                    {isMuted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-20 h-1 bg-white/20 rounded-full appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.2) ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.2) 100%)`,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="relative">
                  <button
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    className="px-3 py-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors text-white text-sm font-medium min-w-[50px]"
                  >
                    {playbackRate}x
                  </button>
                  {showSpeedMenu && (
                    <div className="absolute bottom-full right-0 mb-2 bg-slate-800/90 backdrop-blur-sm rounded-lg p-2 min-w-[80px] border border-slate-600">
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                        <button
                          key={rate}
                          onClick={() => changePlaybackRate(rate)}
                          className={`block w-full text-left px-3 py-2 text-sm rounded hover:bg-slate-700 transition-colors ${
                            playbackRate === rate ? "text-blue-400 bg-slate-700" : "text-white"
                          }`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={toggleFullscreen}
                  className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize className="w-5 h-5 text-white" />
                  ) : (
                    <Maximize className="w-5 h-5 text-white" />
                  )}
                </button>
              </div>
            </div>
            </div>
          )}
        </div>
      </div>

      {!isFullscreen && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900 to-transparent p-6">
          <h2 className="text-2xl font-bold text-white mb-2">{video.title}</h2>
          <p className="text-slate-300 mb-4">{video.description}</p>
          <div className="flex items-center space-x-4 text-slate-400 text-sm">
            <span>时长：{video.duration}</span>
            <span>•</span>
            <span>梦境科普</span>
            <span>•</span>
            <span>支持倍速播放</span>
          </div>
        </div>
      )}

      {showShareModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full border border-slate-600">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white font-semibold">分享视频</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="p-2 hover:bg-slate-700 rounded-full transition-colors"
              >
                <span className="text-white text-xl">×</span>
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

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </div>
  )
}
