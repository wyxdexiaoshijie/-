"use client"

import { useState } from "react"
import { Star, Heart, Users, Calendar, Award, Sparkles } from "lucide-react"

interface EnhancedFeaturesProps {
  onNavigate: (page: string) => void
  userInfo: any
}

export function EnhancedFeatures({ onNavigate, userInfo }: EnhancedFeaturesProps) {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "system",
      title: "每日签到奖励",
      message: "连续签到7天，获得50星币奖励！",
      time: Date.now().toString(),
      unread: true,
    },
    {
      id: 2,
      type: "social",
      title: "新的粉丝",
      message: "梦境探索者关注了你",
      time: "5分钟前",
      unread: true,
    },
  ])

  const [dailyTasks, setDailyTasks] = useState([
    { id: 1, title: "记录一个梦境", reward: 10, completed: false },
    { id: 2, title: "分享梦境到社区", reward: 15, completed: false },
    { id: 3, title: "使用AI解梦功能", reward: 20, completed: true },
    { id: 4, title: "收听助眠音频", reward: 10, completed: false },
  ])

  return (
    <div className="space-y-6">
      {/* 每日任务系统 */}
      <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl p-4 border border-purple-500/30">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-purple-400" />
            <h3 className="font-semibold text-white">每日任务</h3>
          </div>
          <div className="text-xs text-purple-300">
            完成度: {dailyTasks.filter((t) => t.completed).length}/{dailyTasks.length}
          </div>
        </div>

        <div className="space-y-2">
          {dailyTasks.map((task) => (
            <div key={task.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div
                  className={`w-4 h-4 rounded-full border-2 ${
                    task.completed ? "bg-green-500 border-green-500" : "border-slate-400"
                  }`}
                >
                  {task.completed && <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5" />}
                </div>
                <span className={`text-sm ${task.completed ? "text-slate-400 line-through" : "text-white"}`}>
                  {task.title}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-yellow-400">
                <Star className="w-3 h-3" />
                <span className="text-xs">{task.reward}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 成就系统 */}
      <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl p-4 border border-yellow-500/30">
        <div className="flex items-center space-x-2 mb-4">
          <Award className="w-5 h-5 text-yellow-400" />
          <h3 className="font-semibold text-white">成就徽章</h3>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {[
            { name: "梦境记录者", icon: "📝", unlocked: true, desc: "记录10个梦境" },
            { name: "社交达人", icon: "👥", unlocked: true, desc: "获得50个粉丝" },
            { name: "解梦专家", icon: "🔮", unlocked: false, desc: "使用AI解梦100次" },
            { name: "助眠大师", icon: "😴", unlocked: false, desc: "连续使用助眠服务30天" },
          ].map((achievement, index) => (
            <div
              key={index}
              className={`text-center p-3 rounded-lg ${achievement.unlocked ? "bg-yellow-500/20" : "bg-slate-800/30"}`}
            >
              <div className="text-2xl mb-1">{achievement.icon}</div>
              <div className={`text-xs ${achievement.unlocked ? "text-yellow-300" : "text-slate-400"}`}>
                {achievement.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 智能推荐 */}
      <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30">
        <div className="flex items-center space-x-2 mb-4">
          <Sparkles className="w-5 h-5 text-blue-400" />
          <h3 className="font-semibold text-white">为你推荐</h3>
        </div>

        <div className="space-y-3">
          <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-white">情感疗愈音频</div>
              <div className="text-xs text-slate-400">基于你的梦境分析推荐</div>
            </div>
            <button className="text-blue-400 text-xs">试听</button>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-white">梦境交流群</div>
              <div className="text-xs text-slate-400">与相似梦境的用户交流</div>
            </div>
            <button className="text-blue-400 text-xs">加入</button>
          </div>
        </div>
      </div>

      {/* 情绪追踪 */}
      <div className="bg-gradient-to-r from-pink-500/20 to-rose-500/20 rounded-xl p-4 border border-pink-500/30">
        <div className="flex items-center space-x-2 mb-4">
          <Heart className="w-5 h-5 text-pink-400" />
          <h3 className="font-semibold text-white">情绪追踪</h3>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-300">今日情绪</span>
            <div className="flex space-x-1">
              {["😊", "😐", "😔", "😴", "😰"].map((emoji, index) => (
                <button key={index} className="text-lg hover:scale-110 transition-transform">
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-2">本周情绪趋势</div>
            <div className="flex items-end space-x-1 h-8">
              {[60, 80, 45, 90, 70, 85, 75].map((height, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-t from-pink-500 to-purple-500 rounded-sm flex-1"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function QuickActions({ onNavigate }: { onNavigate: (page: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      <button
        onClick={() => onNavigate("upload-dream")}
        className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-xl text-white text-center hover:scale-105 transition-transform"
      >
        <div className="text-2xl mb-2">✨</div>
        <div className="text-sm font-medium">记录梦境</div>
      </button>

      {/* <button
        onClick={() => onNavigate("dream-ai")}
        className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-xl text-white text-center hover:scale-105 transition-transform"
      >
        <div className="text-2xl mb-2">🔮</div>
        <div className="text-sm font-medium">AI解梦</div>
      </button> */}

      <button
        onClick={() => onNavigate("sleep-master-list")}
        className="bg-gradient-to-r from-green-500 to-teal-500 p-4 rounded-xl text-white text-center hover:scale-105 transition-transform"
      >
        <div className="text-2xl mb-2">😴</div>
        <div className="text-sm font-medium">助眠师</div>
      </button>

      {/* <button
        onClick={() => onNavigate("content")}
        className="bg-gradient-to-r from-orange-500 to-red-500 p-4 rounded-xl text-white text-center hover:scale-105 transition-transform"
      >
        <div className="text-2xl mb-2">🎵</div>
        <div className="text-sm font-medium">助眠音频</div>
      </button> */}
    </div>
  )
}
