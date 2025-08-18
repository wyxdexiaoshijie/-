"use client"

import { useState } from "react"
import { ArrowLeft, Play, Pause, Download, Heart } from "lucide-react"
import Image from "next/image"

interface AudioCategoryPageProps {
  category: string
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function AudioCategoryPage({ category, onBack, onNavigate }: AudioCategoryPageProps) {
  const [currentPlaying, setCurrentPlaying] = useState<number | null>(null)

  const getCategoryData = () => {
    switch (category) {
      case "冥想引导":
        return {
          title: "冥想引导",
          icon: "🧘",
          description: "专业的冥想引导音频，帮助你放松身心",
          items: [
            {
              id: 1,
              title: "呼吸冥想基础练习",
              duration: "15:30",
              author: "冥想导师小雨",
              cover: "/placeholder.svg?height=80&width=80&text=冥想1",
              description: "通过专注呼吸，让心灵回归宁静",
            },
            {
              id: 2,
              title: "身体扫描放松法",
              duration: "20:45",
              author: "正念导师阿明",
              cover: "/placeholder.svg?height=80&width=80&text=冥想2",
              description: "系统性放松身体各个部位",
            },
            {
              id: 3,
              title: "慈心冥想练习",
              duration: "18:20",
              author: "心理咨询师小慧",
              cover: "/placeholder.svg?height=80&width=80&text=冥想3",
              description: "培养内心的慈悲与爱意",
            },
          ],
        }
      case "睡前故事":
        return {
          title: "睡前故事",
          icon: "📚",
          description: "温馨的睡前故事，伴你进入甜美梦乡",
          items: [
            {
              id: 1,
              title: "星空下的小兔子",
              duration: "12:30",
              author: "故事姐姐",
              cover: "/placeholder.svg?height=80&width=80&text=故事1",
              description: "小兔子在星空下的奇妙冒险",
            },
            {
              id: 2,
              title: "森林里的音乐会",
              duration: "15:20",
              author: "童话叔叔",
              cover: "/placeholder.svg?height=80&width=80&text=故事2",
              description: "动物们举办的美妙音乐会",
            },
            {
              id: 3,
              title: "月亮船的旅行",
              duration: "18:45",
              author: "梦境阿姨",
              cover: "/placeholder.svg?height=80&width=80&text=故事3",
              description: "乘坐月亮船游览梦境世界",
            },
          ],
        }
      case "白噪音":
        return {
          title: "白噪音",
          icon: "🌊",
          description: "各种自然白噪音，营造安静的睡眠环境",
          items: [
            {
              id: 1,
              title: "雨声",
              duration: "60:00",
              author: "自然录音",
              cover: "/placeholder.svg?height=80&width=80&text=雨声",
              description: "温柔的雨滴声，洗涤心灵",
            },
            {
              id: 2,
              title: "海浪声",
              duration: "60:00",
              author: "海边录音",
              cover: "/placeholder.svg?height=80&width=80&text=海浪",
              description: "rhythmic的海浪拍岸声",
            },
            {
              id: 3,
              title: "森林鸟鸣",
              duration: "45:30",
              author: "森林录音",
              cover: "/placeholder.svg?height=80&width=80&text=鸟鸣",
              description: "清晨森林中的鸟儿歌唱",
            },
          ],
        }
      case "自然之声":
        return {
          title: "自然之声",
          icon: "🌿",
          description: "纯净的自然声音，让你仿佛置身大自然",
          items: [
            {
              id: 1,
              title: "山谷微风",
              duration: "30:15",
              author: "自然采集",
              cover: "/placeholder.svg?height=80&width=80&text=微风",
              description: "山谷中轻柔的微风声",
            },
            {
              id: 2,
              title: "溪流潺潺",
              duration: "40:20",
              author: "户外录音",
              cover: "/placeholder.svg?height=80&width=80&text=溪流",
              description: "清澈溪流的潺潺水声",
            },
            {
              id: 3,
              title: "夜虫鸣叫",
              duration: "35:45",
              author: "夜晚采集",
              cover: "/placeholder.svg?height=80&width=80&text=虫鸣",
              description: "夏夜里虫儿的轻柔鸣叫",
            },
          ],
        }
      default:
        return {
          title: category,
          icon: "🎵",
          description: "精选音频内容",
          items: [],
        }
    }
  }

  const categoryData = getCategoryData()

  const togglePlay = (id: number) => {
    if (currentPlaying === id) {
      setCurrentPlaying(null)
    } else {
      setCurrentPlaying(id)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">{categoryData.title}</h1>
        <div className="w-10" />
      </div>

      {/* 分类介绍 */}
      <div className="p-4">
        <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-blue-500/30 mb-6">
          <div className="text-center">
            <div className="text-6xl mb-4">{categoryData.icon}</div>
            <h2 className="text-2xl font-bold text-white mb-2">{categoryData.title}</h2>
            <p className="text-slate-300">{categoryData.description}</p>
          </div>
        </div>

        {/* 音频列表 */}
        <div className="space-y-4">
          {categoryData.items.map((item) => (
            <div key={item.id} className="bg-slate-800/30 rounded-xl p-4 hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Image
                    src={item.cover || "/placeholder.svg"}
                    alt={item.title}
                    width={60}
                    height={60}
                    className="rounded-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = "/placeholder.svg?height=60&width=60&text=音频"
                    }}
                  />
                  <button
                    onClick={() => togglePlay(item.id)}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg opacity-0 hover:opacity-100 transition-opacity"
                  >
                    {currentPlaying === item.id ? (
                      <Pause className="w-6 h-6 text-white" />
                    ) : (
                      <Play className="w-6 h-6 text-white" />
                    )}
                  </button>
                </div>

                <div className="flex-1">
                  <h3 className="text-white font-medium mb-1">{item.title}</h3>
                  <p className="text-slate-300 text-sm mb-2">{item.description}</p>
                  <div className="flex items-center space-x-4 text-slate-400 text-xs">
                    <span>by {item.author}</span>
                    <span>•</span>
                    <span>{item.duration}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => togglePlay(item.id)}
                    className={`p-3 rounded-full transition-colors ${
                      currentPlaying === item.id
                        ? "bg-blue-500 text-white"
                        : "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                    }`}
                  >
                    {currentPlaying === item.id ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>

                  <button className="p-3 bg-slate-700/50 text-slate-400 rounded-full hover:bg-slate-600/50 hover:text-white transition-colors">
                    <Heart className="w-5 h-5" />
                  </button>

                  <button className="p-3 bg-slate-700/50 text-slate-400 rounded-full hover:bg-slate-600/50 hover:text-white transition-colors">
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
