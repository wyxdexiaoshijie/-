"use client"

import { ArrowLeft, Crown, Star, Gift } from "lucide-react"
import { VIP_BENEFITS } from "@/lib/constants"
import { useState } from "react"

interface RechargePageProps {
  onBack: () => void
}

export function RechargePage({ onBack }: RechargePageProps) {
  const coinPackages = [
    { coins: 100, price: 6, bonus: 0 },
    { coins: 500, price: 30, bonus: 50 },
    { coins: 1000, price: 60, bonus: 150 },
    { coins: 2000, price: 120, bonus: 400 },
  ]

  const vipPackages = [
    { name: "月度VIP", price: 18, duration: "30天", discount: "" },
    { name: "季度VIP", price: 45, duration: "90天", discount: "省15元" },
    { name: "年度VIP", price: 168, duration: "365天", discount: "省48元" },
  ]

  const [activeTab, setActiveTab] = useState("recharge")
  const [rechargeHistory] = useState([
    {
      id: 1,
      type: "vip",
      amount: 18,
      coins: 0,
      date: "2024-01-15",
      status: "completed",
      orderId: "VIP20240115001",
    },
    {
      id: 2,
      type: "coins",
      amount: 30,
      coins: 550,
      date: "2024-01-10",
      status: "completed",
      orderId: "COIN20240110001",
    },
    {
      id: 3,
      type: "coins",
      amount: 60,
      coins: 1150,
      date: "2024-01-05",
      status: "refunded",
      orderId: "COIN20240105001",
    },
  ])

  const handlePayment = (method: string, amount: number) => {
    alert(`选择${method}支付 ¥${amount}，这里仅为UI展示`)
  }

  const handleRefund = (order: any) => {
    if (confirm(`确定要申请退款订单 ${order.orderId} 吗？`)) {
      alert("退款申请已提交，预计3-5个工作日处理完成")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">充值中心</h1>
        <div className="w-10" />
      </div>

      <div className="p-4">
        {/* 标签页切换 */}
        <div className="flex bg-slate-800/30 rounded-xl p-1 mb-6">
          <button
            onClick={() => setActiveTab("recharge")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "recharge" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            充值中心
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "history" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            充值记录
          </button>
        </div>

        {activeTab === "recharge" ? (
          <div className="space-y-6">
            {/* VIP会员 */}
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl p-6 border border-yellow-500/30 shadow-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Crown className="w-8 h-8 text-yellow-400" />
                <div>
                  <h2 className="text-xl font-bold text-white">VIP会员</h2>
                  <p className="text-yellow-200 text-sm">解锁全部功能，享受专属特权</p>
                </div>
              </div>

              {/* VIP权益 */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {VIP_BENEFITS.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span className="text-lg">{benefit.icon}</span>
                    <div>
                      <div className="text-white text-sm font-medium">{benefit.title}</div>
                      <div className="text-yellow-200 text-xs">{benefit.description}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* VIP套餐 */}
              <div className="grid grid-cols-3 gap-3">
                {vipPackages.map((pkg, index) => (
                  <div
                    key={index}
                    className="bg-slate-800/50 rounded-xl p-4 text-center hover:bg-slate-700/50 transition-colors cursor-pointer"
                    onClick={() => handlePayment("VIP", pkg.price)}
                  >
                    <div className="text-white font-bold text-lg">¥{pkg.price}</div>
                    <div className="text-slate-300 text-sm">{pkg.name}</div>
                    <div className="text-slate-400 text-xs">{pkg.duration}</div>
                    {pkg.discount && <div className="text-red-400 text-xs mt-1">{pkg.discount}</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* 星币充值 */}
            <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-blue-500/30 shadow-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Star className="w-8 h-8 text-blue-400" />
                <div>
                  <h2 className="text-xl font-bold text-white">星币充值</h2>
                  <p className="text-slate-300 text-sm">用于解锁付费内容和服务</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {coinPackages.map((pkg, index) => (
                  <div
                    key={index}
                    className="bg-slate-700/50 rounded-xl p-4 text-center hover:bg-slate-600/50 transition-colors cursor-pointer"
                    onClick={() => handlePayment("星币", pkg.price)}
                  >
                    <div className="flex items-center justify-center space-x-1 mb-2">
                      <Star className="w-5 h-5 text-yellow-400" />
                      <span className="text-white font-bold">{pkg.coins}</span>
                      {pkg.bonus > 0 && <span className="text-green-400 text-sm">+{pkg.bonus}</span>}
                    </div>
                    <div className="text-blue-400 font-medium">¥{pkg.price}</div>
                    {pkg.bonus > 0 && (
                      <div className="text-green-400 text-xs mt-1">
                        <Gift className="w-3 h-3 inline mr-1" />
                        赠送{pkg.bonus}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 支付方式 */}
            <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50 shadow-lg">
              <h3 className="text-white font-semibold mb-4">支付方式</h3>
              <div className="space-y-3">
                <button
                  onClick={() => handlePayment("微信", 0)}
                  className="w-full flex items-center space-x-4 p-4 bg-green-500/20 border border-green-500/30 rounded-xl hover:bg-green-500/30 transition-colors"
                >
                  <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm font-bold">微</span>
                  </div>
                  <span className="text-white font-medium">微信支付</span>
                </button>

                <button
                  onClick={() => handlePayment("支付宝", 0)}
                  className="w-full flex items-center space-x-4 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm font-bold">支</span>
                  </div>
                  <span className="text-white font-medium">支付宝</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* 充值记录 */
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white text-lg font-semibold">充值记录</h3>
              <span className="text-slate-400 text-sm">共{rechargeHistory.length}条记录</span>
            </div>

            {rechargeHistory.map((record) => (
              <div key={record.id} className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        record.type === "vip" ? "bg-yellow-500/20" : "bg-blue-500/20"
                      }`}
                    >
                      {record.type === "vip" ? (
                        <Crown className="w-5 h-5 text-yellow-400" />
                      ) : (
                        <Star className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-white font-medium">{record.type === "vip" ? "VIP会员" : "星币充值"}</h4>
                      <p className="text-slate-400 text-sm">订单号: {record.orderId}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-white font-bold">¥{record.amount}</div>
                    {record.coins > 0 && <div className="text-blue-400 text-sm">{record.coins}星币</div>}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">{record.date}</span>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        record.status === "completed"
                          ? "bg-green-500/20 text-green-400"
                          : record.status === "refunded"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-yellow-500/20 text-yellow-400"
                      }`}
                    >
                      {record.status === "completed" ? "已完成" : record.status === "refunded" ? "已退款" : "处理中"}
                    </span>

                    {record.status === "completed" && (
                      <button
                        onClick={() => handleRefund(record)}
                        className="px-3 py-1 bg-slate-700/50 text-slate-300 rounded-full hover:bg-slate-600/50 transition-colors text-xs"
                      >
                        申请退款
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {rechargeHistory.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">💳</div>
                <h3 className="text-white text-lg font-medium mb-2">暂无充值记录</h3>
                <p className="text-slate-400 text-sm">快去充值享受更多服务吧</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
