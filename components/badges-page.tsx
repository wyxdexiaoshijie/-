"use client"

import { ArrowLeft, Lock } from "lucide-react"
import { MOCK_BADGES } from "@/lib/constants"

interface BadgesPageProps {
  onBack: () => void
}

export function BadgesPage({ onBack }: BadgesPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">我的勋章</h1>
        <div className="w-10" />
      </div>

      <div className="p-4">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-xl font-bold text-white mb-2">成就收集</h2>
          <p className="text-slate-300">完成各种任务，解锁专属勋章</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {MOCK_BADGES.map((badge) => (
            <div
              key={badge.id}
              className={`p-6 rounded-2xl border-2 transition-all ${
                badge.unlocked
                  ? "bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/50"
                  : "bg-slate-800/30 border-slate-700/50"
              }`}
            >
              <div className="text-center">
                <div className={`text-6xl mb-3 ${badge.unlocked ? "" : "grayscale opacity-50"}`}>
                  {badge.unlocked ? badge.icon : <Lock className="w-12 h-12 text-slate-500 mx-auto" />}
                </div>
                <h3 className={`font-bold mb-2 ${badge.unlocked ? "text-white" : "text-slate-500"}`}>{badge.name}</h3>
                <p className={`text-sm ${badge.unlocked ? "text-slate-300" : "text-slate-600"}`}>{badge.description}</p>
                {badge.unlocked && (
                  <div className="mt-3 px-3 py-1 bg-yellow-500/20 text-yellow-300 rounded-full text-xs">已解锁</div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 进度统计 */}
        <div className="mt-8 bg-slate-800/30 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">成就进度</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300">总体进度</span>
                <span className="text-white">
                  {MOCK_BADGES.filter((b) => b.unlocked).length}/{MOCK_BADGES.length}
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${(MOCK_BADGES.filter((b) => b.unlocked).length / MOCK_BADGES.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
