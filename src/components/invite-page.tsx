"use client"

import { ArrowLeft, Copy, Share2 } from "lucide-react"
import { useState } from "react"

interface InvitePageProps {
  onBack: () => void
}

export function InvitePage({ onBack }: InvitePageProps) {
  const [inviteCode] = useState("STAR2024")
  const inviteLink = `https://stardream.app/invite/${inviteCode}`

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert("已复制到剪贴板")
  }

  const shareToSocial = (platform: string) => {
    const text = `我在星梦解析发现了很棒的梦境解析功能，快来一起探索梦境的奥秘吧！邀请码：${inviteCode}`

    switch (platform) {
      case "wechat":
        alert("分享到微信（实际应用中会调用微信SDK）")
        break
      case "qq":
        alert("分享到QQ（实际应用中会调用QQ SDK）")
        break
      case "moments":
        alert("分享到朋友圈（实际应用中会调用微信SDK）")
        break
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">邀请好友</h1>
        <div className="w-10" />
      </div>

      <div className="p-4 space-y-6">
        {/* 邀请奖励 */}
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-6 border border-purple-500/30">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">🎁</div>
            <h2 className="text-2xl font-bold text-white mb-2">邀请好友获得奖励</h2>
            <p className="text-slate-300">每邀请一位好友注册，你和好友都能获得丰厚奖励</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800/50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">⭐</div>
              <div className="text-white font-bold">100星币</div>
              <div className="text-slate-300 text-sm">邀请奖励</div>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">👑</div>
              <div className="text-white font-bold">7天VIP</div>
              <div className="text-slate-300 text-sm">好友奖励</div>
            </div>
          </div>
        </div>

        {/* 邀请码 */}
        <div className="bg-slate-800/30 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">我的邀请码</h3>
          <div className="flex items-center space-x-3 p-4 bg-slate-700/50 rounded-xl">
            <div className="flex-1">
              <div className="text-white font-mono text-lg">{inviteCode}</div>
              <div className="text-slate-400 text-sm">好友注册时输入此邀请码</div>
            </div>
            <button
              onClick={() => copyToClipboard(inviteCode)}
              className="p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 邀请链接 */}
        <div className="bg-slate-800/30 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">邀请链接</h3>
          <div className="flex items-center space-x-3 p-4 bg-slate-700/50 rounded-xl mb-4">
            <div className="flex-1">
              <div className="text-white text-sm break-all">{inviteLink}</div>
            </div>
            <button
              onClick={() => copyToClipboard(inviteLink)}
              className="p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>

          {/* 分享按钮 */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => shareToSocial("wechat")}
              className="flex flex-col items-center space-y-2 p-4 bg-green-500/20 border border-green-500/30 rounded-xl hover:bg-green-500/30 transition-colors"
            >
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">微</span>
              </div>
              <span className="text-white text-sm">微信好友</span>
            </button>

            <button
              onClick={() => shareToSocial("qq")}
              className="flex flex-col items-center space-y-2 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-colors"
            >
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">Q</span>
              </div>
              <span className="text-white text-sm">QQ好友</span>
            </button>

            <button
              onClick={() => shareToSocial("moments")}
              className="flex flex-col items-center space-y-2 p-4 bg-orange-500/20 border border-orange-500/30 rounded-xl hover:bg-orange-500/30 transition-colors"
            >
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <Share2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-white text-sm">朋友圈</span>
            </button>
          </div>
        </div>

        {/* 邀请记录 */}
        <div className="bg-slate-800/30 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">邀请记录</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
              <div>
                <div className="text-white font-medium">星空漫步者</div>
                <div className="text-slate-400 text-sm">2024-01-15 注册</div>
              </div>
              <div className="text-green-400 text-sm">已获得奖励</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
              <div>
                <div className="text-white font-medium">梦境探索者</div>
                <div className="text-slate-400 text-sm">2024-01-12 注册</div>
              </div>
              <div className="text-green-400 text-sm">已获得奖励</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
