"use client"

import { useState } from "react"
import { ArrowLeft, Star, Clock, Award } from "lucide-react"
import Image from "next/image"

interface SleepMasterListPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function SleepMasterListPage({ onBack, onNavigate }: SleepMasterListPageProps) {
  const [selectedCategory, setSelectedCategory] = useState("all")

  const categories = [
    { id: "all", name: "全部", count: 12 },
    { id: "meditation", name: "冥想助眠", count: 5 },
    { id: "music", name: "音乐助眠", count: 4 },
    { id: "story", name: "故事助眠", count: 3 },
  ]

  const sleepMasters = [
    {
      id: 1,
      name: "月光助眠师",
      avatar: "/user-avatar-1.png",
      rating: 4.9,
      reviewCount: 1234,
      price: 50,
      specialty: "深度冥想",
      experience: "3年",
      isOnline: true,
      tags: ["温柔", "专业", "耐心"],
      description: "专注于深度冥想助眠，帮助您快速进入深度睡眠状态",
    },
    {
      id: 2,
      name: "星空引导师",
      avatar: "/diverse-user-avatar-set-2.png",
      rating: 4.8,
      reviewCount: 987,
      price: 40,
      specialty: "音乐疗愈",
      experience: "2年",
      isOnline: true,
      tags: ["创意", "音乐", "治愈"],
      description: "运用音乐疗愈技术，为您创造宁静的睡眠环境",
    },
    {
      id: 3,
      name: "梦境解析师",
      avatar: "/diverse-user-avatars-3.png",
      rating: 4.7,
      reviewCount: 756,
      price: 60,
      specialty: "梦境分析",
      experience: "5年",
      isOnline: false,
      tags: ["专业", "深度", "洞察"],
      description: "资深梦境分析专家，帮助您理解梦境背后的深层含义",
    },
  ]

  const handleViewProfile = (master: any) => {
    onNavigate("master-profile", { master })
  }

  const handleBookService = (master: any) => {
    if (!master.isOnline) {
      alert("该助眠师当前不在线，请选择其他助眠师")
      return
    }
    onNavigate("book-service", { master })
  }

  const handleMasterClick = (master: any) => {
    onNavigate("master-reviews", { master })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">专业助眠师</h1>
        <div className="w-10" />
      </div>

      {/* 分类筛选 */}
      <div className="p-4">
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === category.id
                  ? "bg-blue-500 text-white"
                  : "bg-slate-800/30 text-slate-300 hover:bg-slate-700/30"
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* 助眠师列表 */}
      <div className="px-4 space-y-4">
        {sleepMasters.map((master) => (
          <div
            key={master.id}
            className="bg-slate-800/30 rounded-2xl p-4 border border-slate-700/30 cursor-pointer hover:bg-slate-800/40 transition-colors"
            onClick={() => handleMasterClick(master)}
          >
            <div className="flex items-start space-x-4">
              <div className="relative">
                <Image
                  src={master.avatar || "/placeholder.svg"}
                  alt={master.name}
                  width={60}
                  height={60}
                  className="rounded-full border-2 border-white/20"
                />
                <div
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-800 ${
                    master.isOnline ? "bg-green-400" : "bg-slate-400"
                  }`}
                />
              </div>

              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-white font-medium text-lg">{master.name}</h3>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-yellow-400 text-sm font-medium">{master.rating}</span>
                    <span className="text-slate-400 text-sm">({master.reviewCount})</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 mb-2 text-sm text-slate-300">
                  <span className="flex items-center space-x-1">
                    <Award className="w-4 h-4" />
                    <span>{master.specialty}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{master.experience}经验</span>
                  </span>
                </div>

                <p className="text-slate-300 text-sm mb-3">{master.description}</p>

                <div className="flex flex-wrap gap-2 mb-3">
                  {master.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full border border-blue-500/30"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xl font-bold text-white">
                    ¥{master.price}
                    <span className="text-sm text-slate-400 font-normal">/小时</span>
                  </div>

                  <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleViewProfile(master)}
                      className="px-4 py-2 bg-slate-700/50 rounded-lg text-white text-sm hover:bg-slate-600/50 transition-colors"
                    >
                      查看详情
                    </button>
                    <button
                      onClick={() => handleBookService(master)}
                      disabled={!master.isOnline}
                      className={`px-4 py-2 rounded-lg text-white text-sm transition-colors ${
                        master.isOnline ? "bg-blue-500 hover:bg-blue-600" : "bg-slate-600 cursor-not-allowed opacity-50"
                      }`}
                    >
                      {master.isOnline ? "立即预约" : "不在线"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
