"use client"

import { useState } from "react"
import { ArrowLeft, Star, Gift } from "lucide-react"
import Image from "next/image"

interface RateMasterPageProps {
  serviceId: number
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function RateMasterPage({ serviceId, onBack, onNavigate }: RateMasterPageProps) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [tipAmount, setTipAmount] = useState(0)

  // 模拟服务数据
  const service = {
    id: serviceId,
    masterName: "星空引导师",
    masterAvatar: "/diverse-user-avatar-set-2.png",
    serviceType: "冥想助眠",
    date: "2024-01-14 21:30",
    duration: "45分钟",
  }

  const tipOptions = [0, 10, 20, 50, 100]

  const handleSubmit = () => {
    if (rating === 0) {
      alert("请选择评分")
      return
    }

    // 提交评价和打赏
    alert(`评价提交成功！${tipAmount > 0 ? `打赏 ${tipAmount} 星币` : ""}`)
    onBack()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">评价服务</h1>
        <div className="w-10" />
      </div>

      <div className="p-4 space-y-6">
        {/* 服务信息 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <div className="flex items-center space-x-3 mb-4">
            <Image
              src={service.masterAvatar || "/placeholder.svg"}
              alt={service.masterName}
              width={50}
              height={50}
              className="rounded-full"
            />
            <div>
              <h3 className="text-white font-medium">{service.masterName}</h3>
              <p className="text-slate-300 text-sm">{service.serviceType}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-400">服务时间：</span>
              <span className="text-white">{service.date}</span>
            </div>
            <div>
              <span className="text-slate-400">服务时长：</span>
              <span className="text-white">{service.duration}</span>
            </div>
          </div>
        </div>

        {/* 评分 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <h3 className="text-white font-medium mb-4">服务评分</h3>
          <div className="flex justify-center space-x-2 mb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <button key={i} onClick={() => setRating(i + 1)} className="p-1 hover:scale-110 transition-transform">
                <Star
                  className={`w-8 h-8 ${
                    i < rating ? "text-yellow-400 fill-current" : "text-slate-400 hover:text-yellow-300"
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="text-center">
            <span className="text-slate-300 text-sm">
              {rating === 0 && "请选择评分"}
              {rating === 1 && "很不满意"}
              {rating === 2 && "不满意"}
              {rating === 3 && "一般"}
              {rating === 4 && "满意"}
              {rating === 5 && "非常满意"}
            </span>
          </div>
        </div>

        {/* 评价内容 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <h3 className="text-white font-medium mb-4">评价内容</h3>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="分享您的服务体验..."
            className="w-full h-32 bg-slate-700/50 border border-slate-600 rounded-xl p-3 text-white placeholder-slate-400 resize-none focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* 打赏 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Gift className="w-5 h-5 text-pink-400" />
            <h3 className="text-white font-medium">打赏助眠师</h3>
            <span className="text-slate-400 text-sm">(可选)</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {tipOptions.map((amount) => (
              <button
                key={amount}
                onClick={() => setTipAmount(amount)}
                className={`py-3 rounded-xl text-sm font-medium transition-all ${
                  tipAmount === amount
                    ? "bg-pink-500 text-white"
                    : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                }`}
              >
                {amount === 0 ? "不打赏" : `${amount}星币`}
              </button>
            ))}
          </div>
        </div>

        {/* 提交按钮 */}
        <button
          onClick={handleSubmit}
          className="w-full py-4 bg-blue-500 rounded-2xl text-white font-medium hover:bg-blue-600 transition-colors"
        >
          提交评价{tipAmount > 0 && `并打赏 ${tipAmount} 星币`}
        </button>
      </div>
    </div>
  )
}
