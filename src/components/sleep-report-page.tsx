"use client"

import { ArrowLeft, Moon, Sun, Zap, Heart } from "lucide-react"
import { useState } from "react"

interface SleepReportPageProps {
  onBack: () => void
}

export function SleepReportPage({ onBack }: SleepReportPageProps) {
  const [selectedPeriod, setSelectedPeriod] = useState("week")

  const sleepData = {
    week: {
      avgSleepTime: "7小时32分",
      sleepQuality: 85,
      deepSleepRatio: 23,
      dreamFrequency: 4,
      bedTime: "23:15",
      wakeTime: "06:47",
      sleepEfficiency: 92,
    },
    month: {
      avgSleepTime: "7小时18分",
      sleepQuality: 82,
      deepSleepRatio: 21,
      dreamFrequency: 12,
      bedTime: "23:28",
      wakeTime: "06:52",
      sleepEfficiency: 89,
    },
  }

  const currentData = sleepData[selectedPeriod as keyof typeof sleepData]

  const weeklyData = [
    { day: "周一", sleep: 7.5, quality: 85 },
    { day: "周二", sleep: 6.8, quality: 78 },
    { day: "周三", sleep: 8.2, quality: 92 },
    { day: "周四", sleep: 7.1, quality: 80 },
    { day: "周五", sleep: 6.5, quality: 75 },
    { day: "周六", sleep: 8.8, quality: 95 },
    { day: "周日", sleep: 8.0, quality: 88 },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">睡眠报告</h1>
        <div className="w-10" />
      </div>

      <div className="p-4 space-y-6">
        {/* 时间选择 */}
        <div className="flex bg-slate-800/50 rounded-xl p-1">
          <button
            onClick={() => setSelectedPeriod("week")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              selectedPeriod === "week" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            本周
          </button>
          <button
            onClick={() => setSelectedPeriod("month")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              selectedPeriod === "month" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            本月
          </button>
        </div>

        {/* 总体评分 */}
        <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-blue-500/30">
          <div className="text-center">
            <div className="text-6xl mb-4">😴</div>
            <h2 className="text-2xl font-bold text-white mb-2">睡眠质量评分</h2>
            <div className="text-4xl font-bold text-blue-400 mb-2">{currentData.sleepQuality}</div>
            <div className="text-slate-300">
              {currentData.sleepQuality >= 90
                ? "优秀"
                : currentData.sleepQuality >= 80
                  ? "良好"
                  : currentData.sleepQuality >= 70
                    ? "一般"
                    : "需要改善"}
            </div>
          </div>
        </div>

        {/* 核心数据 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800/30 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Moon className="w-5 h-5 text-blue-400" />
              <span className="text-slate-300 text-sm">平均睡眠</span>
            </div>
            <div className="text-white text-xl font-bold">{currentData.avgSleepTime}</div>
          </div>

          <div className="bg-slate-800/30 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-5 h-5 text-purple-400" />
              <span className="text-slate-300 text-sm">深睡比例</span>
            </div>
            <div className="text-white text-xl font-bold">{currentData.deepSleepRatio}%</div>
          </div>

          <div className="bg-slate-800/30 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Sun className="w-5 h-5 text-yellow-400" />
              <span className="text-slate-300 text-sm">睡眠效率</span>
            </div>
            <div className="text-white text-xl font-bold">{currentData.sleepEfficiency}%</div>
          </div>

          <div className="bg-slate-800/30 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Heart className="w-5 h-5 text-red-400" />
              <span className="text-slate-300 text-sm">做梦次数</span>
            </div>
            <div className="text-white text-xl font-bold">{currentData.dreamFrequency}次</div>
          </div>
        </div>

        {/* 作息时间 */}
        <div className="bg-slate-800/30 rounded-xl p-6">
          <h3 className="text-white font-semibold mb-4">作息规律</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-3xl mb-2">🌙</div>
              <div className="text-slate-300 text-sm">平均入睡</div>
              <div className="text-white font-bold">{currentData.bedTime}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">☀️</div>
              <div className="text-slate-300 text-sm">平均起床</div>
              <div className="text-white font-bold">{currentData.wakeTime}</div>
            </div>
          </div>
        </div>

        {/* 每日数据图表 */}
        <div className="bg-slate-800/30 rounded-xl p-6">
          <h3 className="text-white font-semibold mb-4">每日睡眠趋势</h3>
          <div className="space-y-3">
            {weeklyData.map((day, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-12 text-slate-300 text-sm">{day.day}</div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-white text-sm">{day.sleep}h</span>
                    <div className="flex-1 bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(day.sleep / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400 text-xs">质量 {day.quality}%</span>
                    <div className="flex-1 bg-slate-700 rounded-full h-1">
                      <div
                        className="bg-gradient-to-r from-green-400 to-blue-400 h-1 rounded-full transition-all duration-500"
                        style={{ width: `${day.quality}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 建议 */}
        <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-xl p-6 border border-green-500/30">
          <h3 className="text-white font-semibold mb-4 flex items-center space-x-2">
            <span>💡</span>
            <span>睡眠建议</span>
          </h3>
          <div className="space-y-2 text-slate-300 text-sm">
            <p>• 保持规律的作息时间，建议每天同一时间入睡和起床</p>
            <p>• 睡前1小时避免使用电子设备，可以听听轻音乐</p>
            <p>• 创造舒适的睡眠环境，保持房间安静和凉爽</p>
            <p>• 适量运动有助于提高睡眠质量，但避免睡前剧烈运动</p>
          </div>
        </div>
      </div>
    </div>
  )
}
