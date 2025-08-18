"use client"

import { useState } from "react"
import { ArrowLeft, CheckCircle, Star, Gift, MessageSquare } from "lucide-react"
import Image from "next/image"

interface ServiceOrdersPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function ServiceOrdersPage({ onBack, onNavigate }: ServiceOrdersPageProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">("current")

  const currentServices = [
    {
      id: 1,
      masterName: "月光助眠师",
      masterAvatar: "/user-avatar-1.png",
      serviceType: "深度助眠",
      startTime: "2024-01-15 22:00",
      duration: "60分钟",
      price: 50,
      status: "进行中",
      remainingTime: "35分钟",
    },
  ]

  const historyServices = [
    {
      id: 2,
      masterName: "星空引导师",
      masterAvatar: "/diverse-user-avatar-set-2.png",
      serviceType: "冥想助眠",
      startTime: "2024-01-14 21:30",
      duration: "45分钟",
      price: 40,
      status: "已完成",
      rating: 0,
      canRate: true,
    },
    {
      id: 3,
      masterName: "梦境解析师",
      masterAvatar: "/diverse-user-avatars-3.png",
      serviceType: "梦境解析",
      startTime: "2024-01-13 20:00",
      duration: "30分钟",
      price: 30,
      status: "已完成",
      rating: 5,
      canRate: false,
    },
  ]

  const handleRate = (serviceId: number) => {
    onNavigate("rate-master", { serviceId })
  }

  const handleEndService = (serviceId: number) => {
    if (confirm("确定要结束当前服务吗？")) {
      alert("服务已结束，感谢您的使用")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">服务订单</h1>
        <div className="w-10" />
      </div>

      {/* 标签切换 */}
      <div className="p-4">
        <div className="flex bg-slate-800/30 rounded-xl p-1">
          <button
            onClick={() => setActiveTab("current")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "current" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            正在使用 ({currentServices.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "history" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            历史订单 ({historyServices.length})
          </button>
        </div>
      </div>

      {/* 正在使用的服务 */}
      {activeTab === "current" && (
        <div className="px-4 space-y-4">
          {currentServices.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">😴</div>
              <p className="text-slate-400">暂无正在使用的服务</p>
            </div>
          ) : (
            currentServices.map((service) => (
              <div key={service.id} className="bg-slate-800/30 rounded-2xl p-4 border border-green-500/30">
                <div className="flex items-center space-x-3 mb-4">
                  <Image
                    src={service.masterAvatar || "/placeholder.svg"}
                    alt={service.masterName}
                    width={50}
                    height={50}
                    className="rounded-full"
                  />
                  <div className="flex-1">
                    <h3 className="text-white font-medium">{service.masterName}</h3>
                    <p className="text-slate-300 text-sm">{service.serviceType}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-green-400 text-sm">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span>{service.status}</span>
                    </div>
                    <p className="text-slate-400 text-xs">{service.remainingTime}后结束</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <span className="text-slate-400">开始时间：</span>
                    <span className="text-white">{service.startTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">服务时长：</span>
                    <span className="text-white">{service.duration}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-white">
                    ¥{service.price} <span className="text-sm text-slate-400">星币</span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() =>
                        onNavigate("chat", {
                          title: service.masterName,
                          subtitle: "助眠师服务",
                          chatType: "sleep-master",
                          avatar: service.masterAvatar,
                        })
                      }
                      className="px-4 py-2 bg-blue-500 rounded-lg text-white text-sm hover:bg-blue-600 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 inline mr-1" />
                      聊天
                    </button>
                    <button
                      onClick={() => handleEndService(service.id)}
                      className="px-4 py-2 bg-red-500 rounded-lg text-white text-sm hover:bg-red-600 transition-colors"
                    >
                      结束服务
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 历史订单 */}
      {activeTab === "history" && (
        <div className="px-4 space-y-4">
          {historyServices.map((service) => (
            <div key={service.id} className="bg-slate-800/30 rounded-2xl p-4">
              <div className="flex items-center space-x-3 mb-4">
                <Image
                  src={service.masterAvatar || "/placeholder.svg"}
                  alt={service.masterName}
                  width={50}
                  height={50}
                  className="rounded-full"
                />
                <div className="flex-1">
                  <h3 className="text-white font-medium">{service.masterName}</h3>
                  <p className="text-slate-300 text-sm">{service.serviceType}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 text-slate-400 text-sm">
                    <CheckCircle className="w-4 h-4" />
                    <span>{service.status}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-slate-400">服务时间：</span>
                  <span className="text-white">{service.startTime}</span>
                </div>
                <div>
                  <span className="text-slate-400">服务时长：</span>
                  <span className="text-white">{service.duration}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-lg font-bold text-white">
                  ¥{service.price} <span className="text-sm text-slate-400">星币</span>
                </div>
                <div className="flex items-center space-x-2">
                  {service.rating > 0 ? (
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < service.rating ? "text-yellow-400 fill-current" : "text-slate-400"
                          }`}
                        />
                      ))}
                    </div>
                  ) : service.canRate ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleRate(service.id)}
                        className="px-4 py-2 bg-yellow-500 rounded-lg text-white text-sm hover:bg-yellow-600 transition-colors"
                      >
                        <Star className="w-4 h-4 inline mr-1" />
                        评价
                      </button>
                      <button
                        onClick={() => alert("打赏功能开发中")}
                        className="px-4 py-2 bg-pink-500 rounded-lg text-white text-sm hover:bg-pink-600 transition-colors"
                      >
                        <Gift className="w-4 h-4 inline mr-1" />
                        打赏
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
