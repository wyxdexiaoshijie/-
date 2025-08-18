"use client"

import { useState } from "react"
import { ArrowLeft, Clock, Calendar, CreditCard } from "lucide-react"
import Image from "next/image"

interface BookServicePageProps {
  master: any
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function BookServicePage({ master, onBack, onNavigate }: BookServicePageProps) {
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [duration, setDuration] = useState(60)
  const [requirements, setRequirements] = useState("")

  const availableDates = [
    { date: "2024-01-16", label: "今天" },
    { date: "2024-01-17", label: "明天" },
    { date: "2024-01-18", label: "后天" },
  ]

  const availableTimes = ["20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00"]

  const durationOptions = [
    { value: 30, label: "30分钟", price: master.price * 0.5 },
    { value: 60, label: "60分钟", price: master.price },
    { value: 90, label: "90分钟", price: master.price * 1.5 },
  ]

  const totalPrice = durationOptions.find((d) => d.value === duration)?.price || master.price

  const handleBooking = () => {
    if (!selectedDate || !selectedTime) {
      alert("请选择服务时间")
      return
    }

    // 确认预约
    if (
      confirm(
        `确认预约 ${master.name} 的服务吗？\n时间：${selectedDate} ${selectedTime}\n时长：${duration}分钟\n费用：${totalPrice}星币`,
      )
    ) {
      // 跳转到聊天页面
      onNavigate("chat", {
        title: master.name,
        subtitle: "助眠师服务",
        chatType: "sleep-master",
        avatar: master.avatar,
      })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">预约服务</h1>
        <div className="w-10" />
      </div>

      <div className="p-4 space-y-6">
        {/* 助眠师信息 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <div className="flex items-center space-x-3">
            <Image
              src={master.avatar || "/placeholder.svg"}
              alt={master.name}
              width={50}
              height={50}
              className="rounded-full"
            />
            <div>
              <h3 className="text-white font-medium">{master.name}</h3>
              <p className="text-slate-300 text-sm">{master.specialty}</p>
              <div className="flex items-center space-x-1 mt-1">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-green-400 text-xs">在线</span>
              </div>
            </div>
          </div>
        </div>

        {/* 选择日期 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="w-5 h-5 text-blue-400" />
            <h3 className="text-white font-medium">选择日期</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {availableDates.map((date) => (
              <button
                key={date.date}
                onClick={() => setSelectedDate(date.date)}
                className={`py-3 rounded-xl text-sm font-medium transition-all ${
                  selectedDate === date.date
                    ? "bg-blue-500 text-white"
                    : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                }`}
              >
                {date.label}
              </button>
            ))}
          </div>
        </div>

        {/* 选择时间 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Clock className="w-5 h-5 text-blue-400" />
            <h3 className="text-white font-medium">选择时间</h3>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {availableTimes.map((time) => (
              <button
                key={time}
                onClick={() => setSelectedTime(time)}
                className={`py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedTime === time
                    ? "bg-blue-500 text-white"
                    : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                }`}
              >
                {time}
              </button>
            ))}
          </div>
        </div>

        {/* 选择时长 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <h3 className="text-white font-medium mb-4">服务时长</h3>
          <div className="space-y-2">
            {durationOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setDuration(option.value)}
                className={`w-full p-3 rounded-xl text-left transition-all ${
                  duration === option.value
                    ? "bg-blue-500/20 border border-blue-500"
                    : "bg-slate-700/50 border border-slate-600 hover:bg-slate-600/50"
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-white font-medium">{option.label}</span>
                  <span className="text-blue-400 font-bold">{option.price}星币</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 特殊需求 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <h3 className="text-white font-medium mb-4">特殊需求 (可选)</h3>
          <textarea
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="请描述您的睡眠问题或特殊需求..."
            className="w-full h-24 bg-slate-700/50 border border-slate-600 rounded-xl p-3 text-white placeholder-slate-400 resize-none focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* 费用明细 */}
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <div className="flex items-center space-x-2 mb-4">
            <CreditCard className="w-5 h-5 text-green-400" />
            <h3 className="text-white font-medium">费用明细</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-slate-300">
              <span>服务费用 ({duration}分钟)</span>
              <span>{totalPrice}星币</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>平台服务费</span>
              <span>0星币</span>
            </div>
            <div className="border-t border-slate-600 pt-2 mt-2">
              <div className="flex justify-between text-white font-bold text-lg">
                <span>总计</span>
                <span>{totalPrice}星币</span>
              </div>
            </div>
          </div>
        </div>

        {/* 预约按钮 */}
        <button
          onClick={handleBooking}
          disabled={!selectedDate || !selectedTime}
          className={`w-full py-4 rounded-2xl font-medium transition-all ${
            selectedDate && selectedTime
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-slate-600 text-slate-400 cursor-not-allowed"
          }`}
        >
          确认预约 ({totalPrice}星币)
        </button>
      </div>
    </div>
  )
}
