"use client"

import { useState } from "react"
import {
  ArrowLeft,
  ChevronRight,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  User,
  Shield,
  Bell,
  HelpCircle,
  LogOut,
  Users,
} from "lucide-react"

interface SettingsPageProps {
  onBack: () => void
  onLogout?: () => void
}

export function SettingsPage({ onBack, onLogout }: SettingsPageProps) {
  const [theme, setTheme] = useState("dark")
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [voiceEnabled, setVoiceEnabled] = useState(true)

  const settingSections = [
    {
      title: "外观设置",
      items: [
        {
          icon: theme === "dark" ? Moon : Sun,
          title: "主题模式",
          subtitle: theme === "dark" ? "深色模式" : "浅色模式",
          type: "toggle",
          value: theme === "dark",
          onChange: () => setTheme(theme === "dark" ? "light" : "dark"),
        },
      ],
    },
    {
      title: "音频设置",
      items: [
        {
          icon: soundEnabled ? Volume2 : VolumeX,
          title: "音效开关",
          subtitle: soundEnabled ? "已开启" : "已关闭",
          type: "toggle",
          value: soundEnabled,
          onChange: () => setSoundEnabled(!soundEnabled),
        },
        {
          icon: voiceEnabled ? Volume2 : VolumeX,
          title: "语音识别",
          subtitle: voiceEnabled ? "已开启" : "已关闭",
          type: "toggle",
          value: voiceEnabled,
          onChange: () => setVoiceEnabled(!voiceEnabled),
        },
      ],
    },
    {
      title: "通知设置",
      items: [
        {
          icon: Bell,
          title: "推送通知",
          subtitle: notificationsEnabled ? "已开启" : "已关闭",
          type: "toggle",
          value: notificationsEnabled,
          onChange: () => setNotificationsEnabled(!notificationsEnabled),
        },
      ],
    },
    {
      title: "账号安全",
      items: [
        {
          icon: User,
          title: "个人信息",
          subtitle: "管理你的个人资料",
          type: "nav",
          action: () => alert("跳转到个人信息页面"),
        },
        {
          icon: Shield,
          title: "隐私设置",
          subtitle: "控制你的隐私选项",
          type: "nav",
          action: () => alert("跳转到隐私设置页面"),
        },
        {
          icon: LogOut,
          title: "退出登录",
          subtitle: "退出当前账号",
          type: "nav",
          action: () => {
            if (confirm("确定要退出登录吗？")) {
              onLogout?.()
            }
          },
          danger: true,
        },
      ],
    },
    {
      title: "帮助与支持",
      items: [
        {
          icon: Users,
          title: "加入社群",
          subtitle: "联系小助手微信加入官方群",
          type: "nav",
          action: () => {
            const wechatId = "stardream_helper"
            navigator.clipboard
              .writeText(wechatId)
              .then(() => {
                alert(`小助手微信号已复制：${wechatId}\n请添加微信好友加入官方社群`)
              })
              .catch(() => {
                alert(`小助手微信号：${wechatId}\n请手动复制添加微信好友`)
              })
          },
        },
        {
          icon: HelpCircle,
          title: "帮助中心",
          subtitle: "常见问题与使用指南",
          type: "nav",
          action: () => alert("跳转到帮助中心"),
        },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">设置</h1>
        <div className="w-10" />
      </div>

      <div className="p-4 space-y-6">
        {settingSections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="bg-slate-800/30 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-700/50">
              <h3 className="text-white font-medium">{section.title}</h3>
            </div>

            {section.items.map((item, itemIndex) => {
              const Icon = item.icon
              return (
                <button
                  key={itemIndex}
                  onClick={item.action}
                  className={`w-full flex items-center space-x-4 p-4 hover:bg-slate-700/30 transition-colors border-b border-slate-700/30 last:border-b-0 ${
                    item.danger ? "hover:bg-red-500/10" : ""
                  }`}
                >
                  <div className={`p-2 bg-slate-700/50 rounded-lg ${item.danger ? "bg-red-500/20" : ""}`}>
                    <Icon className={`w-5 h-5 ${item.danger ? "text-red-400" : "text-blue-400"}`} />
                  </div>

                  <div className="flex-1">
                    <h4 className={`font-medium ${item.danger ? "text-red-400" : "text-white"}`}>{item.title}</h4>
                    <p className="text-slate-400 text-sm">{item.subtitle}</p>
                  </div>

                  {item.type === "nav" && <ChevronRight className="w-5 h-5 text-slate-400" />}
                </button>
              )
            })}
          </div>
        ))}

        {/* 版本信息 */}
        <div className="text-center text-slate-500 text-sm">
          <p>星梦解析 v1.0.0</p>
          <p className="mt-1">© 2024 Star Dream Inc.</p>
        </div>
      </div>
    </div>
  )
}
