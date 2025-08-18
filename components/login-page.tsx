"use client"

import { useState } from "react"
import { ArrowLeft, Phone, Eye, EyeOff, Gift } from "lucide-react"
import { UserAgreementPage, PrivacyPolicyPage } from "./agreement-pages" // Import new components

interface LoginPageProps {
  onBack: () => void
  onLogin: (userInfo: any) => void
}

export function LoginPage({ onBack, onLogin }: LoginPageProps) {
  const [loginMethod, setLoginMethod] = useState<"phone" | "wechat" | "qq">("phone")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [verificationCode, setVerificationCode] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLogin, setIsLogin] = useState(true) // true: 登录, false: 注册
  const [countdown, setCountdown] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [inviteCode, setInviteCode] = useState("")
  const [showAgreement, setShowAgreement] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)

  const sendVerificationCode = () => {
    if (!phoneNumber || phoneNumber.length !== 11) {
      alert("请输入正确的手机号")
      return
    }

    setCountdown(60)
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // 模拟发送验证码
    alert("验证码已发送到您的手机")
  }

  const handlePhoneLogin = () => {
    if (!phoneNumber || phoneNumber.length !== 11) {
      alert("请输入正确的手机号")
      return
    }

    if (isLogin && !password) {
      alert("请输入密码")
      return
    }

    if (!isLogin && !verificationCode) {
      alert("请输入验证码")
      return
    }

    setIsLoading(true)

    // 模拟登录/注册
    setTimeout(() => {
      const userInfo = {
        id: Date.now(),
        phone: phoneNumber,
        nickname: `用户${phoneNumber.slice(-4)}`,
        avatar: "/user-avatar-1.png",
        loginMethod: "phone",
        inviteCode: inviteCode,
      }

      onLogin(userInfo)
      setIsLoading(false)
    }, 1500)
  }

  const handleSocialLogin = (platform: "wechat" | "qq") => {
    setIsLoading(true)

    // 模拟第三方登录
    setTimeout(() => {
      const userInfo = {
        id: Date.now(),
        nickname: platform === "wechat" ? "微信用户" : "QQ用户",
        avatar: platform === "wechat" ? "/user-avatar-4.png" : "/user-avatar-5.png",
        loginMethod: platform,
        isSleepMaster: platform === "wechat", // 微信用户自动成为助眠师
      }

      onLogin(userInfo)
      setIsLoading(false)
    }, 2000)
  }

  const showUserAgreement = () => setShowAgreement(true)
  const showPrivacyPolicy = () => setShowPrivacy(true)

  if (showAgreement) {
    return <UserAgreementPage onBack={() => setShowAgreement(false)} />
  }

  if (showPrivacy) {
    return <PrivacyPolicyPage onBack={() => setShowPrivacy(false)} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute bg-white/10 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* 头部 */}
      <div className="relative z-10 flex items-center justify-between p-4">
        <button
          onClick={onBack}
          className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700/50 transition-colors backdrop-blur-sm"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">{isLogin ? "登录" : "注册"}</h1>
        <div className="w-10" />
      </div>

      {/* 主要内容 */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-6">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">✨</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">星梦解析</h2>
          <p className="text-slate-300">探索梦境的奥秘</p>
        </div>

        {/* 登录方式选择 */}
        <div className="w-full max-w-sm mb-6">
          <div className="flex bg-slate-800/50 rounded-xl p-1 mb-6">
            <button
              onClick={() => setLoginMethod("phone")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                loginMethod === "phone" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              手机登录
            </button>
            <button
              onClick={() => setLoginMethod("wechat")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                loginMethod === "wechat" ? "bg-green-500 text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              微信登录
            </button>
            <button
              onClick={() => setLoginMethod("qq")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                loginMethod === "qq" ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              QQ登录
            </button>
          </div>

          {/* 手机登录表单 */}
          {loginMethod === "phone" && (
            <div className="space-y-4">
              {/* 登录/注册切换 */}
              <div className="flex justify-center space-x-4 mb-6">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    isLogin ? "text-blue-400 border-b-2 border-blue-400" : "text-slate-400 hover:text-white"
                  }`}
                >
                  登录
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    !isLogin ? "text-blue-400 border-b-2 border-blue-400" : "text-slate-400 hover:text-white"
                  }`}
                >
                  注册
                </button>
              </div>

              {/* 手机号输入 */}
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  placeholder="请输入手机号"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  maxLength={11}
                />
              </div>

              {/* 密码输入（登录时） */}
              {isLogin && (
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="请输入密码"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-4 pr-12 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              )}

              {/* 验证码输入（注册时） */}
              {!isLogin && (
                <>
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      placeholder="请输入验证码"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      maxLength={6}
                    />
                    <button
                      onClick={sendVerificationCode}
                      disabled={countdown > 0 || !phoneNumber}
                      className="px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {countdown > 0 ? `${countdown}s` : "获取验证码"}
                    </button>
                  </div>

                  {/* 邀请码输入框 */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="邀请码（可选）"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      maxLength={8}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Gift className="w-5 h-5 text-yellow-400" />
                    </div>
                  </div>
                  {inviteCode && (
                    <p className="text-xs text-yellow-400 flex items-center space-x-1">
                      <Gift className="w-3 h-3" />
                      <span>使用邀请码可获得额外奖励</span>
                    </p>
                  )}
                </>
              )}

              {/* 登录按钮 */}
              <button
                onClick={handlePhoneLogin}
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {isLoading ? "处理中..." : isLogin ? "登录" : "注册"}
              </button>

              {/* 忘记密码 */}
              {isLogin && (
                <div className="text-center">
                  <button className="text-blue-400 text-sm hover:text-blue-300 transition-colors">忘记密码？</button>
                </div>
              )}
            </div>
          )}

          {/* 第三方登录 */}
          {loginMethod !== "phone" && (
            <div className="text-center">
              <button
                onClick={() => handleSocialLogin(loginMethod as "wechat" | "qq")}
                disabled={isLoading}
                className={`w-full py-4 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  loginMethod === "wechat"
                    ? "bg-green-500 hover:bg-green-600 text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
              >
                {isLoading ? (
                  "授权中..."
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold">{loginMethod === "wechat" ? "微" : "Q"}</span>
                    </div>
                    <span>使用{loginMethod === "wechat" ? "微信" : "QQ"}登录</span>
                  </div>
                )}
              </button>
            </div>
          )}
        </div>

        {/* 用户协议 */}
        <div className="text-center text-xs text-slate-400 max-w-sm">
          <p>
            登录即表示同意
            <button
              onClick={showUserAgreement}
              className="text-blue-400 hover:text-blue-300 transition-colors mx-1 underline"
            >
              《用户协议》
            </button>
            和
            <button
              onClick={showPrivacyPolicy}
              className="text-blue-400 hover:text-blue-300 transition-colors mx-1 underline"
            >
              《隐私政策》
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
