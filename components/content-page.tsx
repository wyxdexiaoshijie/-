"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Play, Pause, SkipBack, SkipForward, Volume2, Phone, MessageCircle, X } from "lucide-react"
import Image from "next/image"
import { musicAPI, sleepMasterAPI } from "@/lib/services/apiService"

interface Music {
  _id: string;
  title: string;
  artist: string;
  duration: string;
  cover: string;
  url: string;
  category: string;
  playCount: number;
  createdAt: string;
  updatedAt: string;
}

interface SleepMaster {
  _id: string;
  name: string;
  avatar: string;
  rating: number;
  price: string;
  specialty: string;
  online: boolean;
  description: string;
  experience: number;
  languages: string[];
  availableTime: string[];
  createdAt: string;
  updatedAt: string;
}

interface ContentPageProps {
  onNavigate: (page: string, data?: any) => void
  // 全局音乐状态
  globalMusicState?: {
    currentTrack: any
    isPlaying: boolean
    currentTime: number
    duration: number
  }
  onUpdateMusicState?: (state: any) => void
}

export function ContentPage({ onNavigate, globalMusicState, onUpdateMusicState }: ContentPageProps) {
  const [activeTab, setActiveTab] = useState<"free" | "paid">("free")
  const [currentTrack, setCurrentTrack] = useState<any>(globalMusicState?.currentTrack || null)
  const [isPlaying, setIsPlaying] = useState(globalMusicState?.isPlaying || false)
  const [currentTime, setCurrentTime] = useState(globalMusicState?.currentTime || 0)
  const [duration, setDuration] = useState(globalMusicState?.duration || 0)
  const [volume, setVolume] = useState(1)
  const [audioError, setAudioError] = useState(false)
  const [music, setMusic] = useState<Music[]>([])
  const [sleepMasters, setSleepMasters] = useState<SleepMaster[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  // 获取音乐和助眠师数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [musicResponse, sleepMastersResponse] = await Promise.all([
          musicAPI.getMusic({ limit: 20 }),
          sleepMasterAPI.getSleepMasters({ limit: 20 })
        ])

        if (musicResponse.success) {
          setMusic(musicResponse.data)
        }

        if (sleepMastersResponse.success) {
          setSleepMasters(sleepMastersResponse.data)
        }
      } catch (err) {
        setError('获取数据失败')
        console.error('获取数据错误:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // 同步全局音乐状态
  useEffect(() => {
    if (globalMusicState) {
      setCurrentTrack(globalMusicState.currentTrack)
      setIsPlaying(globalMusicState.isPlaying)
      setCurrentTime(globalMusicState.currentTime)
      setDuration(globalMusicState.duration)
    }
  }, [globalMusicState])

  // 更新全局状态
  const updateGlobalState = () => {
    if (onUpdateMusicState) {
      onUpdateMusicState({
        currentTrack,
        isPlaying,
        currentTime,
        duration,
      })
    }
  }

  useEffect(() => {
    updateGlobalState()
  }, [currentTrack, isPlaying, currentTime, duration])

  // 音频事件处理
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime)
    }

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0)
    }

    const handleEnded = () => {
      setIsPlaying(false)
      // 自动播放下一首
      const currentIndex = music.findIndex((track) => track._id === currentTrack?._id)
      const nextTrack = music[(currentIndex + 1) % music.length]
      if (nextTrack) {
        playTrack(nextTrack)
      }
    }

    const handleError = () => {
      console.warn("Audio loading failed, using mock playback")
      setAudioError(true)
      // 模拟音频播放
      if (isPlaying) {
        const mockDuration = 180 // 3分钟模拟时长
        setDuration(mockDuration)

        const interval = setInterval(() => {
          setCurrentTime((prev) => {
            if (prev >= mockDuration) {
              clearInterval(interval)
              setIsPlaying(false)
              return 0
            }
            return prev + 1
          })
        }, 1000)

        return () => clearInterval(interval)
      }
    }

    const handleCanPlay = () => {
      setAudioError(false)
    }

    audio.addEventListener("timeupdate", handleTimeUpdate)
    audio.addEventListener("loadedmetadata", handleLoadedMetadata)
    audio.addEventListener("ended", handleEnded)
    audio.addEventListener("error", handleError)
    audio.addEventListener("canplay", handleCanPlay)

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate)
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata)
      audio.removeEventListener("ended", handleEnded)
      audio.removeEventListener("error", handleError)
      audio.removeEventListener("canplay", handleCanPlay)
    }
  }, [currentTrack, isPlaying, music])

  const playTrack = (track: Music) => {
    setCurrentTrack(track)
    setIsPlaying(true)
    setCurrentTime(0)
    setAudioError(false)

    if (audioRef.current) {
      audioRef.current.src = track.url || ""
      audioRef.current.play().catch((error) => {
        console.warn("Audio play failed:", error)
        setAudioError(true)
        // 模拟播放
        setDuration(180) // 3分钟模拟时长
      })
    }
  }

  const togglePlayPause = () => {
    if (audioError) {
      // 模拟播放/暂停
      setIsPlaying(!isPlaying)
      return
    }

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play().catch((error) => {
          console.warn("Audio play failed:", error)
          setAudioError(true)
          setIsPlaying(!isPlaying)
        })
      }
      setIsPlaying(!isPlaying)
    }
  }

  const skipTrack = (direction: "prev" | "next") => {
    if (!currentTrack || music.length === 0) return

    const currentIndex = music.findIndex((track) => track._id === currentTrack._id)
    let nextIndex

    if (direction === "next") {
      nextIndex = (currentIndex + 1) % music.length
    } else {
      nextIndex = (currentIndex - 1 + music.length) % music.length
    }

    playTrack(music[nextIndex])
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const newTime = (clickX / rect.width) * duration

      if (audioRef.current && !audioError) {
        audioRef.current.currentTime = newTime
      }
      setCurrentTime(newTime)
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number.parseFloat(e.target.value)
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  const closeMusicPlayer = () => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
    setCurrentTrack(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setAudioError(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white">加载中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 flex items-center justify-center">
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
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 隐藏的音频元素 */}
      <audio ref={audioRef} />

      {/* 头部 */}
      <div className="p-4 bg-slate-800/50 backdrop-blur-md">
        <h1 className="text-xl font-bold text-white text-center">内容中心</h1>

        {/* 标签切换 */}
        <div className="flex mt-4 bg-slate-700/50 rounded-xl p-1">
          <button
            onClick={() => setActiveTab("free")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "free" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            🎵 免费内容
          </button>
          <button
            onClick={() => setActiveTab("paid")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "paid" ? "bg-purple-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            💎 付费服务
          </button>
        </div>
      </div>

      {/* 免费内容 */}
      {activeTab === "free" && (
        <div className="p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
            <span>🎼</span>
            <span>轻音乐专区</span>
          </h2>

          <div className="space-y-3">
            {music.map((track) => (
              <div
                key={track._id}
                className="flex items-center space-x-4 p-4 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition-colors"
              >
                <div className="relative">
                  <Image
                    src={track.cover || "/placeholder.svg?height=60&width=60&text=音乐"}
                    alt={track.title}
                    width={60}
                    height={60}
                    className="rounded-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = "/placeholder.svg?height=60&width=60&text=音乐"
                    }}
                  />
                  <button
                    onClick={() => playTrack(track)}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg opacity-0 hover:opacity-100 transition-opacity"
                  >
                    <Play className="w-6 h-6 text-white" />
                  </button>
                </div>

                <div className="flex-1">
                  <h3 className="text-white font-medium">{track.title}</h3>
                  <p className="text-slate-300 text-sm">{track.artist}</p>
                  <p className="text-slate-400 text-xs">{track.duration}</p>
                </div>

                <button
                  onClick={() => playTrack(track)}
                  className={`p-2 rounded-full transition-colors ${
                    currentTrack?._id === track._id && isPlaying
                      ? "bg-blue-500 text-white"
                      : "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                  }`}
                >
                  {currentTrack?._id === track._id && isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                </button>
              </div>
            ))}

            {music.length === 0 && (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🎵</div>
                <p className="text-slate-400">暂无音乐数据</p>
              </div>
            )}
          </div>

          {/* 音频专栏 */}
          <h2 className="text-lg font-semibold text-white mb-4 mt-8 flex items-center space-x-2">
            <span>🎙️</span>
            <span>音频专栏</span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {["冥想引导", "睡前故事", "白噪音", "自然之声"].map((category, index) => (
              <button
                key={index}
                onClick={() => onNavigate("audio-category", category)}
                className="aspect-square bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex flex-col items-center justify-center p-4 hover:scale-105 transition-transform cursor-pointer"
              >
                <div className="text-3xl mb-2">{["🧘", "📚", "🌊", "🌿"][index]}</div>
                <span className="text-white font-medium text-sm text-center">{category}</span>
              </button>
            ))}
          </div>

          {/* 梦境科普视频 */}
          <h2 className="text-lg font-semibold text-white mb-4 mt-8 flex items-center space-x-2">
            <span>🎬</span>
            <span>梦境科普</span>
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {[
              {
                title: "梦境的科学解释",
                duration: "8:30",
                thumbnail: "/placeholder.svg?height=120&width=200&text=科普视频1",
                description: "从神经科学角度解析梦境形成机制",
              },
              {
                title: "常见梦境符号解读",
                duration: "12:15",
                thumbnail: "/placeholder.svg?height=120&width=200&text=科普视频2",
                description: "深入解析梦境中常见符号的含义",
              },
              {
                title: "如何记录和分析梦境",
                duration: "10:45",
                thumbnail: "/placeholder.svg?height=120&width=200&text=科普视频3",
                description: "实用的梦境记录和分析方法",
              },
            ].map((video, index) => (
              <button
                key={index}
                onClick={() => onNavigate("video-detail", video)}
                className="flex items-center space-x-4 p-4 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition-colors"
              >
                <div className="relative">
                  <Image
                    src={video.thumbnail || "/placeholder.svg"}
                    alt={video.title}
                    width={120}
                    height={80}
                    className="rounded-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = "/placeholder.svg?height=80&width=120&text=视频"
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                    <Play className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                    {video.duration}
                  </div>
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-white font-medium mb-2">{video.title}</h3>
                  <p className="text-slate-300 text-sm">{video.description}</p>
                </div>
              </button>
            ))}
          </div>

          {/* 文字详解 */}
          <h2 className="text-lg font-semibold text-white mb-4 mt-8 flex items-center space-x-2">
            <span>📖</span>
            <span>文字详解</span>
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {[
              {
                title: "梦境心理学基础",
                author: "心理学博士张教授",
                readTime: "5分钟",
                summary: "从弗洛伊德到现代心理学，全面了解梦境心理学理论",
              },
              {
                title: "中国古代解梦文化",
                author: "文化学者李老师",
                readTime: "8分钟",
                summary: "探索《周公解梦》等古代解梦文化的智慧",
              },
              {
                title: "清醒梦的训练方法",
                author: "梦境研究专家王博士",
                readTime: "6分钟",
                summary: "科学的清醒梦训练技巧和注意事项",
              },
            ].map((article, index) => (
              <button
                key={index}
                onClick={() => onNavigate("article-detail", article)}
                className="p-4 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition-colors text-left"
              >
                <h3 className="text-white font-medium mb-2">{article.title}</h3>
                <p className="text-slate-300 text-sm mb-3">{article.summary}</p>
                <div className="flex items-center space-x-4 text-slate-400 text-xs">
                  <span>by {article.author}</span>
                  <span>•</span>
                  <span>阅读时长 {article.readTime}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 付费服务 */}
      {activeTab === "paid" && (
        <div className="p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
            <span>👥</span>
            <span>专业助眠师</span>
          </h2>

          <div className="space-y-4">
            {sleepMasters.map((master) => (
              <div
                key={master._id}
                className="relative bg-slate-800/50 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50"
              >
                <button
                  onClick={() => onNavigate("master-profile", { masterId: master._id, master })}
                  className="absolute top-3 right-3 px-3 py-1.5 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-400 text-sm hover:bg-blue-500/30 transition-colors"
                >
                  查看
                </button>

                <div className="flex items-start space-x-4 mb-4">
                  <div className="relative">
                    <Image
                      src={master.avatar || "/placeholder.svg"}
                      alt={master.name}
                      width={60}
                      height={60}
                      className="rounded-full border-2 border-slate-600"
                    />
                    {master.online && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-800"></div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-white font-medium">{master.name}</h3>
                      <div className="flex items-center space-x-1">
                        <span className="text-yellow-400">⭐</span>
                        <span className="text-yellow-400 text-sm font-medium">{master.rating}</span>
                      </div>
                      {master.online && (
                        <span className="px-2 py-0.5 bg-green-500/20 border border-green-500/30 rounded-full text-green-400 text-xs">
                          在线
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm mb-2">{master.specialty}</p>
                    <p className="text-blue-400 font-medium">{master.price}</p>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() =>
                      onNavigate("chat", {
                        title: master.name,
                        subtitle: "专业助眠师",
                        avatar: master.avatar,
                        chatType: "sleep-master",
                        showCallButton: true,
                        initialMessages: [
                          {
                            id: 1,
                            text: `你好，我是${master.name}，很高兴为你提供助眠服务 💤`,
                            sender: "other",
                            time: "刚刚",
                          },
                        ],
                      })
                    }
                    className="flex-1 flex items-center justify-center space-x-2 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>聊天</span>
                  </button>

                  <button
                    onClick={() => {
                      alert(`正在呼叫${master.name}...`)
                    }}
                    className="flex-1 flex items-center justify-center space-x-2 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>通话</span>
                  </button>
                </div>
              </div>
            ))}

            {sleepMasters.length === 0 && (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">👥</div>
                <p className="text-slate-400">暂无助眠师数据</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 增强的底部播放器 */}
      {currentTrack && (
        <div className="fixed bottom-16 left-0 right-0 bg-slate-800/95 backdrop-blur-md border-t border-slate-700 shadow-2xl z-40">
          <div className="p-4">
            {/* 错误提示 */}
            {audioError && (
              <div className="mb-2 text-center">
                <span className="text-yellow-400 text-xs">🎵 演示模式播放</span>
              </div>
            )}

            {/* 进度条 */}
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-slate-400 text-xs min-w-[35px]">{formatTime(currentTime)}</span>
              <div className="flex-1 bg-slate-600 rounded-full h-1 cursor-pointer" onClick={handleSeek}>
                <div
                  className="bg-gradient-to-r from-blue-400 to-purple-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                />
              </div>
              <span className="text-slate-400 text-xs min-w-[35px]">{currentTrack.duration}</span>
            </div>

            {/* 播放器主体 */}
            <div className="flex items-center space-x-4">
              <Image
                src={currentTrack.cover || "/placeholder.svg?height=50&width=50&text=音乐"}
                alt={currentTrack.title}
                width={50}
                height={50}
                className="rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = "/placeholder.svg?height=50&width=50&text=音乐"
                }}
              />

              <div className="flex-1">
                <h4 className="text-white font-medium text-sm">{currentTrack.title}</h4>
                <p className="text-slate-300 text-xs">{currentTrack.artist}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => skipTrack("prev")}
                  className="p-2 text-white hover:text-blue-400 transition-colors"
                >
                  <SkipBack className="w-5 h-5" />
                </button>

                <button
                  onClick={togglePlayPause}
                  className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>

                <button
                  onClick={() => skipTrack("next")}
                  className="p-2 text-white hover:text-blue-400 transition-colors"
                >
                  <SkipForward className="w-5 h-5" />
                </button>

                <div className="flex items-center space-x-2">
                  <Volume2 className="w-4 h-4 text-white" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-16 h-1 bg-slate-600 rounded-full appearance-none cursor-pointer"
                  />
                </div>

                <button onClick={closeMusicPlayer} className="p-2 text-slate-400 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
