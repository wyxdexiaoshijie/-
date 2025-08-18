"use client"

import { useState } from "react"
import {
  Settings,
  ChevronRight,
  Crown,
  Link,
  Award,
  CreditCard,
  Heart,
  MessageSquare,
  Users,
  ToggleLeft,
  ToggleRight,
} from "lucide-react"
import Image from "next/image"

interface ProfilePageProps {
  onNavigate: (page: string, data?: any) => void
  userInfo?: any
}

export function ProfilePage({ onNavigate, userInfo }: ProfilePageProps) {
  const [userProfile] = useState({
    avatar: userInfo?.avatar || "/user-avatar-1.png",
    nickname: userInfo?.nickname || "星空漫步者",
    gender: "女",
    age: 25,
    profession: "设计师",
    constellation: "双鱼座",
    mbti: "INFP",
    isVip: true,
    level: 15,
    coins: 2580,
    followers: 1234,
    following: 567,
    isSleepMaster: userInfo?.isSleepMaster || false, // 使用登录信息中的助眠师身份
  })

  const [isOnline, setIsOnline] = useState(false)

  const menuItems = [
    {
      icon: MessageSquare,
      title: "我的消息",
      subtitle: "系统/粉丝/路人消息",
      color: "text-blue-400",
      action: () => onNavigate("messages"),
    },
    {
      icon: Heart,
      title: "我的收藏",
      subtitle: "收藏的梦境和内容",
      color: "text-red-400",
      action: () => onNavigate("favorites"),
    },
    {
      icon: MessageSquare,
      title: "我的点赞",
      subtitle: "点赞过的内容",
      color: "text-blue-400",
      action: () => onNavigate("likes"),
    },
    {
      icon: CreditCard,
      title: "服务订单",
      subtitle: "查看付费服务和历史订单",
      color: "text-orange-400",
      action: () => onNavigate("service-orders"),
    },
    {
      icon: CreditCard,
      title: "充值中心",
      subtitle: "购买会员和星币",
      color: "text-green-400",
      action: () => onNavigate("recharge"),
    },
    {
      icon: Link,
      title: "我的邀请链接",
      subtitle: "邀请好友获得奖励",
      color: "text-purple-400",
      action: () => onNavigate("invite"),
    },
    {
      icon: Award,
      title: "我的勋章",
      subtitle: "查看获得的成就",
      color: "text-yellow-400",
      action: () => onNavigate("badges"),
    },
  ]

  // 助眠师专属菜单
  const sleepMasterMenuItems = [
    {
      icon: Users,
      title: "服务列表",
      subtitle: "查看我的服务对象",
      color: "text-indigo-400",
      action: () => onNavigate("service-list"),
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="p-4 bg-slate-800/50 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">个人中心</h1>
          <button
            onClick={() => onNavigate("settings")}
            className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
          >
            <Settings className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* 用户信息卡片 */}
      <div className="p-4">
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
          <div className="flex items-center space-x-4 mb-4">
            <div className="relative">
              <Image
                src={userProfile.avatar || "/placeholder.svg"}
                alt={userProfile.nickname}
                width={80}
                height={80}
                className="rounded-full border-3 border-white/30"
              />
              {userProfile.isVip && (
                <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full p-1">
                  <Crown className="w-4 h-4 text-white" />
                </div>
              )}
              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                Lv.{userProfile.level}
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h2 className="text-xl font-bold text-white">{userProfile.nickname}</h2>
                {userProfile.isVip && (
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs px-2 py-1 rounded-full">
                    VIP
                  </span>
                )}
                {userProfile.isSleepMaster && (
                  <span className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs px-2 py-1 rounded-full">
                    助眠师
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4 text-slate-300 text-sm">
                <span>
                  {userProfile.gender} • {userProfile.age}岁
                </span>
                <span>{userProfile.constellation}</span>
                <span>{userProfile.mbti}</span>
              </div>
              <p className="text-slate-400 text-sm mt-1">{userProfile.profession}</p>
            </div>
          </div>

          {/* 助眠师上线开关 */}
          {userProfile.isSleepMaster && (
            <div className="mb-4 p-4 bg-slate-800/30 rounded-xl border border-indigo-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-medium">助眠师服务</h3>
                  <p className="text-slate-300 text-sm">开启后用户可以预约你的服务</p>
                </div>
                <button
                  onClick={() => setIsOnline(!isOnline)}
                  className={`p-1 rounded-full transition-colors ${isOnline ? "bg-green-500" : "bg-slate-600"}`}
                >
                  {isOnline ? (
                    <ToggleRight className="w-8 h-8 text-white" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-white" />
                  )}
                </button>
              </div>
              {isOnline && (
                <div className="mt-3 flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm">当前在线，可接受预约</span>
                </div>
              )}
            </div>
          )}

          {/* 统计数据 */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{userProfile.coins}</div>
              <div className="text-slate-300 text-sm">星币</div>
            </div>
            <div
              className="text-center cursor-pointer hover:bg-white/5 rounded-lg p-2 transition-colors"
              onClick={() => onNavigate("followers-list")}
            >
              <div className="text-2xl font-bold text-white">{userProfile.followers}</div>
              <div className="text-slate-300 text-sm">粉丝</div>
            </div>
            <div
              className="text-center cursor-pointer hover:bg-white/5 rounded-lg p-2 transition-colors"
              onClick={() => onNavigate("following-list")}
            >
              <div className="text-2xl font-bold text-white">{userProfile.following}</div>
              <div className="text-slate-300 text-sm">关注</div>
            </div>
          </div>
        </div>
      </div>

      {/* 助眠师专属功能 */}
      {userProfile.isSleepMaster && isOnline && (
        <div className="px-4 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">助眠师专区</h2>
          <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl overflow-hidden">
            {sleepMasterMenuItems.map((item, index) => {
              const Icon = item.icon
              return (
                <button
                  key={index}
                  onClick={item.action}
                  className="w-full flex items-center space-x-4 p-4 hover:bg-slate-700/30 transition-colors border-b border-slate-700/50 last:border-b-0"
                >
                  <div className={`p-3 bg-slate-700/50 rounded-xl ${item.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-white font-medium">{item.title}</h3>
                    <p className="text-slate-400 text-sm">{item.subtitle}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 功能菜单 */}
      <div className="px-4">
        <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl overflow-hidden">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            return (
              <button
                key={index}
                onClick={item.action}
                className="w-full flex items-center space-x-4 p-4 hover:bg-slate-700/30 transition-colors border-b border-slate-700/50 last:border-b-0"
              >
                <div className={`p-3 bg-slate-700/50 rounded-xl ${item.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-white font-medium">{item.title}</h3>
                  <p className="text-slate-400 text-sm">{item.subtitle}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
            )
          })}
        </div>
      </div>

      {/* 快捷操作 */}
      <div className="px-4 mt-6">
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onNavigate("dream-history")}
            className="p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl border border-blue-500/30 hover:from-blue-500/30 hover:to-cyan-500/30 transition-all"
          >
            <div className="text-3xl mb-2">💭</div>
            <div className="text-white font-medium">梦境记录</div>
            <div className="text-slate-300 text-sm">查看解梦历史</div>
          </button>

          <button
            onClick={() => onNavigate("sleep-report")}
            className="p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30 hover:from-purple-500/30 hover:to-pink-500/30 transition-all"
          >
            <div className="text-3xl mb-2">📊</div>
            <div className="text-white font-medium">睡眠报告</div>
            <div className="text-slate-300 text-sm">分析睡眠质量</div>
          </button>
        </div>
      </div>
    </div>
  )
}
