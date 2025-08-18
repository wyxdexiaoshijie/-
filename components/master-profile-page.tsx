"use client"

import { useState } from "react"
import { ArrowLeft, Star, Clock, Award } from "lucide-react"
import Image from "next/image"

interface MasterProfilePageProps {
  master: any
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function MasterProfilePage({ master, onBack, onNavigate }: MasterProfilePageProps) {
  const [activeTab, setActiveTab] = useState<"info" | "reviews">("info")

  if (!master) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-lg mb-4">加载中...</div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            返回
          </button>
        </div>
      </div>
    )
  }

  const masterData = {
    name: master.name || "未知助眠师",
    avatar: master.avatar || "/placeholder.svg",
    rating: master.rating || 0,
    reviewCount: master.reviewCount || 0,
    specialty: master.specialty || "专业助眠",
    experience: master.experience || "新手",
    description: master.description || "专业的助眠服务",
    tags: master.tags || [],
    price: master.price || 0,
    isOnline: master.isOnline || false,
    ...master,
  }

  const reviews = [
    {
      id: 1,
      userName: "梦境探索者",
      userAvatar: "/user-avatar-1.png",
      rating: 5,
      content: "非常专业的助眠师，声音很温柔，帮助我很快就入睡了。服务态度也很好，会根据我的情况调整方案。",
      date: "2024-01-10",
      serviceType: "深度冥想助眠",
    },
    {
      id: 2,
      userName: "星空漫步",
      userAvatar: "/diverse-user-avatar-set-2.png",
      rating: 5,
      content: "第一次尝试专业助眠服务，效果超出预期。老师很耐心，整个过程很放松，睡眠质量明显改善。",
      date: "2024-01-08",
      serviceType: "音乐疗愈助眠",
    },
    {
      id: 3,
      userName: "夜空守望者",
      userAvatar: "/diverse-user-avatars-3.png",
      rating: 4,
      content: "服务很专业，但是时间稍微短了一点。不过整体体验很好，会继续选择这位老师。",
      date: "2024-01-05",
      serviceType: "深度冥想助眠",
    },
  ]

  const handleBookService = () => {
    if (!masterData.isOnline) {
      alert("该助眠师当前不在线，请稍后再试")
      return
    }
    onNavigate("book-service", { master: masterData })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">助眠师详情</h1>
        <div className="w-10" />
      </div>

      {/* 助眠师信息 */}
      <div className="p-4">
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
          <div className="flex items-start space-x-4 mb-6">
            <div className="relative">
              <Image
                src={masterData.avatar || "/placeholder.svg"}
                alt={masterData.name}
                width={80}
                height={80}
                className="rounded-full border-3 border-white/30"
              />
              <div
                className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-slate-800 ${
                  masterData.isOnline ? "bg-green-400" : "bg-slate-400"
                }`}
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h2 className="text-xl font-bold text-white">{masterData.name}</h2>
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="text-yellow-400 font-medium">{masterData.rating}</span>
                  <span className="text-slate-400 text-sm">({masterData.reviewCount}条评价)</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-3 text-slate-300">
                <span className="flex items-center space-x-1">
                  <Award className="w-4 h-4" />
                  <span>{masterData.specialty}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{masterData.experience}经验</span>
                </span>
              </div>

              <p className="text-slate-300 text-sm mb-4">{masterData.description}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {masterData.tags.map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-500/20 text-blue-300 text-sm rounded-full border border-blue-500/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold text-white">
                  ¥{masterData.price}
                  <span className="text-sm text-slate-400 font-normal">/小时</span>
                </div>
                <button
                  onClick={handleBookService}
                  disabled={!masterData.isOnline}
                  className={`px-6 py-3 rounded-xl font-medium transition-all ${
                    masterData.isOnline
                      ? "bg-blue-500 text-white hover:bg-blue-600"
                      : "bg-slate-600 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {masterData.isOnline ? "立即预约" : "不在线"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 标签切换 */}
      <div className="px-4 mb-4">
        <div className="flex bg-slate-800/30 rounded-xl p-1">
          <button
            onClick={() => setActiveTab("info")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "info" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            详细信息
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "reviews" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            客户评价 ({reviews.length})
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="px-4">
        {activeTab === "info" && (
          <div className="space-y-4">
            <div className="bg-slate-800/30 rounded-2xl p-4">
              <h3 className="text-white font-medium mb-3">服务介绍</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                专业的助眠服务，通过科学的方法帮助您改善睡眠质量。服务包括个性化的助眠方案制定、专业的引导技巧、以及后续的跟踪指导。
                我们致力于为每一位客户提供最适合的助眠体验，让您拥有更好的睡眠质量。
              </p>
            </div>

            <div className="bg-slate-800/30 rounded-2xl p-4">
              <h3 className="text-white font-medium mb-3">服务时间</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-300">
                  <span>周一至周五</span>
                  <span>20:00 - 24:00</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>周末</span>
                  <span>19:00 - 24:00</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/30 rounded-2xl p-4">
              <h3 className="text-white font-medium mb-3">服务流程</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    1
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium">预约咨询</div>
                    <div className="text-slate-400 text-xs">了解您的睡眠情况和需求</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    2
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium">制定方案</div>
                    <div className="text-slate-400 text-xs">根据您的情况制定个性化助眠方案</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    3
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium">开始服务</div>
                    <div className="text-slate-400 text-xs">专业的助眠引导和陪伴</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-slate-800/30 rounded-2xl p-4">
                <div className="flex items-start space-x-3 mb-3">
                  <Image
                    src={review.userAvatar || "/placeholder.svg"}
                    alt={review.userName}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-white font-medium text-sm">{review.userName}</span>
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.rating ? "text-yellow-400 fill-current" : "text-slate-400"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-slate-400 mb-2">
                      <span>{review.serviceType}</span>
                      <span>•</span>
                      <span>{review.date}</span>
                    </div>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{review.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
