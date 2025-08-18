"use client"

import { Home, MessageCircle, Music, User } from "lucide-react"

interface BottomNavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const tabs = [
    { id: "home", label: "首页", icon: Home },
    { id: "dream", label: "解梦", icon: MessageCircle },
    { id: "content", label: "内容", icon: Music },
    { id: "profile", label: "我的", icon: User },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-md border-t border-slate-700 z-50">
      <div className="flex justify-around items-center py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center py-2 px-4 transition-all duration-300 ${
                isActive ? "text-blue-400 scale-110" : "text-slate-400 hover:text-slate-300"
              }`}
            >
              <Icon size={24} className={isActive ? "drop-shadow-lg" : ""} />
              <span className="text-xs mt-1 font-medium">{tab.label}</span>
              {isActive && <div className="w-1 h-1 bg-blue-400 rounded-full mt-1 animate-pulse" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
