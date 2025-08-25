"use client"

import type React from "react"
import { X, MessageSquare } from "lucide-react" // Import the X component and MessageSquare component
import { useState, useRef, useEffect } from "react"
import { ArrowLeft, RotateCcw, MessageCircle } from "lucide-react"
import Image from "next/image"
import { userAPI } from "@/lib/services/apiService"

interface User {
  _id: string;
  username: string;
  avatar: string;
  isVIP: boolean;
  badges: string[];
  followers: string[];
  following: string[];
  createdAt: string;
  updatedAt: string;
}

interface StarMapPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
  activeChatSessions?: any[]
  onUpdateChatSessions?: (sessions: any[]) => void
}

export function StarMapPage({ onBack, onNavigate, activeChatSessions = [], onUpdateChatSessions }: StarMapPageProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 })
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [autoMove, setAutoMove] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<number>()

  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showChatSessions, setShowChatSessions] = useState(false)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 背景星星的缓慢螺旋转动
  const [bgRotation, setBgRotation] = useState(0)
  const bgAnimationRef = useRef<number>()

  // 获取用户数据
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const response = {
    "success": true,
    "data": [
        {
            "_id": "68a6d00b1e7ae48dae8b5062",
            "username": "量子漫游者",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b505c",
            "username": "雪花舞者",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5065",
            "username": "银河画家",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b504c",
            "username": "时光旅人",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5044",
            "username": "房宿",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5061",
            "username": "维度穿越者",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b503e",
            "username": "昴宿",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b505d",
            "username": "阳光收集者",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
      
        {
            "_id": "68a6d00b1e7ae48dae8b5041",
            "username": "角宿",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b503d",
            "username": "天狼",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5043",
            "username": "氐宿",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b505f",
            "username": "时间旅者",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b505a",
            "username": "风语者",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5042",
            "username": "亢宿",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5039",
            "username": "彗星",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5056",
            "username": "晨曦守护",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5047",
            "username": "斗宿",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5035",
            "username": "星辰",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5064",
            "username": "宇宙诗人",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b504b",
            "username": "深海漫游者",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5037",
            "username": "银河",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5057",
            "username": "暮色诗人",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5052",
            "username": "夜空守望者",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5053",
            "username": "梦境收集家",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5055",
            "username": "月影舞者",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5049",
            "username": "梦境探索者",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5038",
            "username": "流星",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5051",
            "username": "镜界探索者",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5058",
            "username": "极光追寻者",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
        {
            "_id": "68a6d00b1e7ae48dae8b503a",
            "username": "北斗",
            "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5050",
            "username": "云端旅者",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b503c",
            "username": "牛郎",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b505b",
            "username": "雨声倾听者",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5048",
            "username": "女宿",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b5060",
            "username": "空间行者",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
            "badges": []
        },
       
        {
            "_id": "68a6d00b1e7ae48dae8b5046",
            "username": "箕宿",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者"
            ]
        },
        {
            "_id": "68a6d00b1e7ae48dae8b504d",
            "username": "森林守护者",
            "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
            "badges": [
                "梦境探索者",
                "星空漫步者"
            ]
        }
    ],
    "pagination": {
        "page": 1,
        "limit": 50,
        "total": 50,
        "pages": 1
    }
}
        if (response.success) {
          setUsers(response.data)
        } else {
          setError('获取用户数据失败')
        }
      } catch (err) {
        setError('网络请求失败')
        console.error('获取用户数据错误:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  // 动态用户池 - 包含更多用户用于补充
  const [allUsers] = useState(() => {
    if (users.length === 0) return []
    
    // 扩展用户池，包含原有用户和额外用户
    const extraUsers = Array.from({ length: 30 }, (_, i) => ({
      _id: `extra-${i}`,
      username: `星友${i + 1}`,
      avatar: `/user-avatar-${(i % 5) + 1}.png`,
      isVIP: false,
      badges: [],
      followers: [],
      following: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))
    return [...users, ...extraUsers]
  })

  // 当前可见的用户位置
  const [visibleUsers, setVisibleUsers] = useState<User[]>([])

  useEffect(() => {
    if (users.length > 0) {
      const initialUsers = users.slice(0, 15).map((user, index) => {
        const seed = parseInt(user._id.slice(-8), 16) || user._id.charCodeAt(0) * 12345
        const random1 = (((Math.sin(seed) * 10000) % 1) + 1) / 2
        const random2 = (((Math.sin(seed * 2.7) * 10000) % 1) + 1) / 2

        const minX = 5,
          maxX = 95
        const minY = 10,
          maxY = 85

        return {
          ...user,
          x: minX + random1 * (maxX - minX),
          y: minY + random2 * (maxY - minY),
          size: 0.8 + Math.abs(random1) * 0.4,
        }
      })
      setVisibleUsers(initialUsers)
    }
  }, [users])

  useEffect(() => {
    // 背景星星的缓慢螺旋转动
    const animateBg = () => {
      setBgRotation((prev) => prev + 0.005)
      bgAnimationRef.current = requestAnimationFrame(animateBg)
    }
    bgAnimationRef.current = requestAnimationFrame(animateBg)

    return () => {
      if (bgAnimationRef.current) {
        cancelAnimationFrame(bgAnimationRef.current)
      }
    }
  }, [])

  // 检查用户是否在视野内
  const checkUsersInView = () => {
    if (!containerRef.current || users.length === 0) return

    const container = containerRef.current
    const containerRect = container.getBoundingClientRect()

    const usersInView = visibleUsers.filter((user: any) => {
      const userX = (user.x / 100) * containerRect.width + offset.x
      const userY = (user.y / 100) * containerRect.height + offset.y

      return userX > -100 && userX < containerRect.width + 100 && userY > -100 && userY < containerRect.height + 100
    })

    // 如果可见用户少于10个，补充新用户
    if (usersInView.length < 10) {
      const availableUsers = allUsers.filter((user) => !visibleUsers.find((v: any) => v._id === user._id))

      if (availableUsers.length > 0) {
        const newUsers = availableUsers.slice(0, 5).map((user) => {
          const seed = parseInt(user._id.slice(-8), 16) || user._id.charCodeAt(0) * 12345
          const random1 = (((Math.sin(seed) * 10000) % 1) + 1) / 2
          const random2 = (((Math.sin(seed * 2.7) * 10000) % 1) + 1) / 2

          // 在视野边缘生成新用户
          const minX = Math.random() > 0.5 ? 90 : 5
          const minY = Math.random() > 0.5 ? 80 : 15

          return {
            ...user,
            x: minX + Math.random() * 10,
            y: minY + Math.random() * 10,
            size: 0.8 + Math.abs(random1) * 0.4,
          }
        })

        setVisibleUsers((prev) => [...prev, ...newUsers])
      }
    }
  }

  // 主星图的自动漂移
  useEffect(() => {
    if (autoMove && !isDragging) {
      const animate = () => {
        setOffset((prev) => ({
          x: prev.x + Math.sin(Date.now() * 0.0001) * 0.1,
          y: prev.y + Math.cos(Date.now() * 0.0001) * 0.05,
        }))
        animationRef.current = requestAnimationFrame(animate)
      }
      animationRef.current = requestAnimationFrame(animate)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [autoMove, isDragging])

  // 监听拖拽结束，检查用户补充
  useEffect(() => {
    if (!isDragging) {
      const timer = setTimeout(checkUsersInView, 500)
      return () => clearTimeout(timer)
    }
  }, [isDragging, offset])

  const handleStart = (clientX: number, clientY: number) => {
    setIsDragging(true)
    setAutoMove(false)
    setLastPosition({ x: clientX, y: clientY })
  }

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging) return

    const deltaX = clientX - lastPosition.x
    const deltaY = clientY - lastPosition.y

    setOffset((prev) => ({
      x: prev.x + deltaX * 0.5,
      y: prev.y + deltaY * 0.5,
    }))
    setLastPosition({ x: clientX, y: clientY })
  }

  const handleEnd = () => {
    setIsDragging(false)
    setTimeout(() => setAutoMove(true), 3000)
  }

  // 鼠标事件
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    handleStart(e.clientX, e.clientY)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    e.preventDefault()
    handleMove(e.clientX, e.clientY)
  }

  const handleMouseUp = () => {
    handleEnd()
  }

  // 触摸事件
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    handleStart(e.touches[0].clientX, e.touches[0].clientY)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault()
    handleMove(e.touches[0].clientX, e.touches[0].clientY)
  }

  const handleTouchEnd = () => {
    handleEnd()
  }

  const resetPosition = () => {
    setOffset({ x: 0, y: 0 })
    setAutoMove(true)
  }

  const startChat = (user: User) => {
    const chatSession = {
      id: `star-${user._id}-${Date.now()}`,
      user,
      startTime: Date.now(),
      type: "star-map",
    }

    const updatedSessions = [...activeChatSessions, chatSession]
    onUpdateChatSessions?.(updatedSessions)

    onNavigate("chat", {
      title: user.username,
      subtitle: "星球聊天",
      avatar: user.avatar,
      chatType: "star-map",
      showTimer: true,
      sessionId: chatSession.id,
      initialMessages: [
        { id: 1, text: "你好！很高兴在星图中遇见你 ✨", sender: "other", time: "刚刚" },
        { id: 2, text: "这个星球聊天只能持续24小时哦", sender: "other", time: "刚刚" },
      ],
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white">加载星图中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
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
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* 背景星系 - 缓慢螺旋转动 */}
      <div
        className="absolute inset-0"
        style={{
          transform: `rotate(${bgRotation}rad)`,
          transformOrigin: "center center",
        }}
      >
        {/* 远景星系 - 螺旋分布 */}
        {Array.from({ length: 150 }).map((_, i) => {
          const angle = (i / 150) * Math.PI * 4
          const radius = (i / 150) * 60
          const x = 50 + Math.cos(angle) * radius
          const y = 50 + Math.sin(angle) * radius

          return (
            <div
              key={`galaxy-${i}`}
              className="absolute bg-white rounded-full animate-pulse"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${Math.random() * 1 + 0.5}px`,
                height: `${Math.random() * 1 + 0.5}px`,
                animationDelay: `${Math.random() * 5}s`,
                opacity: Math.random() * 0.3 + 0.1,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}
            />
          )
        })}

        {/* 中景星云 - 螺旋分布 */}
        {Array.from({ length: 80 }).map((_, i) => {
          const angle = (i / 80) * Math.PI * 3
          const radius = (i / 80) * 45
          const x = 50 + Math.cos(angle) * radius
          const y = 50 + Math.sin(angle) * radius

          return (
            <div
              key={`nebula-${i}`}
              className="absolute bg-blue-200 rounded-full animate-pulse"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${Math.random() * 2 + 1}px`,
                height: `${Math.random() * 2 + 1}px`,
                animationDelay: `${Math.random() * 6}s`,
                opacity: Math.random() * 0.4 + 0.2,
                animationDuration: `${4 + Math.random() * 3}s`,
              }}
            />
          )
        })}

        {/* 近景星星 - 随机分布 */}
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={`star-${i}`}
            className="absolute bg-yellow-200 rounded-full animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 3 + 2}px`,
              height: `${Math.random() * 3 + 2}px`,
              animationDelay: `${Math.random() * 8}s`,
              opacity: Math.random() * 0.6 + 0.3,
              animationDuration: `${5 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* 头部 */}
      <div className="relative z-20 flex items-center justify-between p-4">
        <button
          onClick={onBack}
          className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700/50 transition-colors backdrop-blur-sm"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white flex items-center space-x-2">
          <span>🌌</span>
          <span>星际聊天室</span>
          <span>🌌</span>
        </h1>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onNavigate("tree-hole")}
            className="p-2 bg-pink-500/50 rounded-full hover:bg-pink-500/70 transition-colors backdrop-blur-sm"
          >
            <MessageSquare className="w-6 h-6 text-white" />
          </button>
          {activeChatSessions.length > 0 && (
            <button
              onClick={() => setShowChatSessions(true)}
              className="p-2 bg-blue-500/50 rounded-full hover:bg-blue-500/70 transition-colors backdrop-blur-sm relative"
            >
              <MessageCircle className="w-6 h-6 text-white" />
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{activeChatSessions.length}</span>
              </div>
            </button>
          )}
          <button
            onClick={resetPosition}
            className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700/50 transition-colors backdrop-blur-sm"
          >
            <RotateCcw className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* 星图容器 - 用户散布在整个屏幕 */}
      <div
        ref={containerRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{
          top: "80px",
          bottom: "100px",
          touchAction: "none",
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={isDragging ? handleMouseMove : undefined}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="relative w-full h-full"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px)`,
            transition: isDragging ? "none" : "transform 0.1s ease-out",
          }}
        >
          {visibleUsers.map((user: any) => (
            <div
              key={user._id}
              className="absolute transform-gpu cursor-pointer transition-all duration-300"
              style={{
                left: `${user.x}%`,
                top: `${user.y}%`,
                transform: `translate(-50%, -50%) scale(${user.size})`,
              }}
              onClick={(e) => {
                e.stopPropagation()
                setSelectedUser(user)
                setShowConfirmDialog(true)
              }}
            >
              <div className="relative group">
                {/* 星环效果 */}
                <div className="absolute inset-0 w-20 h-20 border-2 border-blue-400/30 rounded-full animate-spin opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div
                  className="absolute inset-0 w-24 h-24 border border-purple-400/20 rounded-full animate-spin opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ animationDirection: "reverse", animationDuration: "8s" }}
                />

                {/* 光晕效果 */}
                <div className="absolute inset-0 w-16 h-16 bg-gradient-to-r from-blue-400/20 via-purple-500/30 to-pink-500/20 rounded-full animate-pulse scale-150 group-hover:scale-200 group-hover:opacity-60 transition-all duration-500" />

                {/* 用户头像 */}
                <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-white/40 group-hover:border-white/80 group-hover:scale-110 transition-all duration-300 shadow-2xl bg-slate-800">
                  <Image
                    src={user.avatar || "/placeholder.svg?height=64&width=64&text=头像"}
                    alt={user.username}
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = "/placeholder.svg?height=64&width=64&text=头像"
                    }}
                  />
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white animate-pulse" />
                </div>

                {/* 用户名标签 */}
                <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-black/80 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
                    <span className="text-white text-xs font-medium">{user.username}</span>
                  </div>
                </div>

                {/* 互动气泡 */}
                <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-white/95 text-slate-800 text-xs px-3 py-2 rounded-xl whitespace-nowrap relative shadow-xl">
                    搭了下你 ✨
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/95"></div>
                  </div>
                </div>

                {/* 粒子特效 */}
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-yellow-300 rounded-full animate-ping opacity-0 group-hover:opacity-100"
                    style={{
                      left: `${20 + Math.random() * 60}%`,
                      top: `${20 + Math.random() * 60}%`,
                      animationDelay: `${i * 0.3}s`,
                      animationDuration: `${1 + Math.random() * 0.5}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}

          {visibleUsers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">🌟</div>
                <p className="text-white text-lg">暂无用户在线</p>
                <p className="text-slate-400">稍后再来看看吧</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 操作提示 */}
      <div className="absolute bottom-20 left-0 right-0 text-center z-20">
        <div className="bg-black/60 backdrop-blur-sm rounded-full px-6 py-3 mx-auto inline-block border border-white/20">
          <p className="text-white/80 text-sm">
            {isDragging ? "🌟 拖拽移动星图" : autoMove ? "🌌 星图自动漂移中，可拖拽控制" : "✨ 点击星球开始聊天"}
          </p>
        </div>
      </div>

      {/* 聊天确认对话框 */}
      {showConfirmDialog && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 max-w-sm w-full border border-slate-600 shadow-2xl">
            <div className="text-center">
              <div className="relative mx-auto mb-4">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full p-1 mx-auto">
                  <Image
                    src={selectedUser.avatar || "/placeholder.svg?height=80&width=80&text=头像"}
                    alt={selectedUser.username}
                    width={76}
                    height={76}
                    className="rounded-full w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-pulse">
                  <span className="text-white text-sm">✨</span>
                </div>
              </div>
              <h3 className="text-white text-xl font-bold mb-2">{selectedUser.username}</h3>
              <p className="text-slate-300 text-sm mb-2">🌟 星际旅行者</p>
              <p className="text-slate-400 text-xs mb-6">想要和这位星友开始24小时的星球聊天吗？</p>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowConfirmDialog(false)
                    setSelectedUser(null)
                  }}
                  className="flex-1 py-3 px-4 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition-colors border border-slate-600"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setShowConfirmDialog(false)
                    startChat(selectedUser)
                    setSelectedUser(null)
                  }}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-colors shadow-lg"
                >
                  开始聊天
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 活跃聊天会话列表 */}
      {showChatSessions && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full border border-slate-600 max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">活跃聊天</h3>
              <button
                onClick={() => setShowChatSessions(false)}
                className="p-2 hover:bg-slate-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-96">
              {activeChatSessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => {
                    setShowChatSessions(false)
                    onNavigate("chat", {
                      title: session.user.username || session.user.name,
                      subtitle: "星球聊天",
                      avatar: session.user.avatar,
                      chatType: "star-map",
                      showTimer: true,
                      sessionId: session.id,
                      initialMessages: [
                        { id: 1, text: "你好！很高兴在星图中遇见你 ✨", sender: "other", time: "刚刚" },
                        { id: 2, text: "这个星球聊天只能持续24小时哦", sender: "other", time: "刚刚" },
                      ],
                    })
                  }}
                  className="w-full flex items-center space-x-3 p-3 bg-slate-700/50 rounded-xl hover:bg-slate-700/70 transition-colors"
                >
                  <Image
                    src={session.user.avatar || "/placeholder.svg?height=40&width=40&text=头像"}
                    alt={session.user.username || session.user.name}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                  <div className="flex-1 text-left">
                    <div className="text-white font-medium">{session.user.username || session.user.name}</div>
                    <div className="text-slate-400 text-sm">星球聊天进行中</div>
                  </div>
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}