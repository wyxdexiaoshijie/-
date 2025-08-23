"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Send, Mic } from "lucide-react"
import Image from "next/image"

interface StarChatPageProps {
  user: any
  onBack: () => void
}

export function StarChatPage({ user, onBack }: StarChatPageProps) {
  const [timeLeft, setTimeLeft] = useState(24 * 60 * 60) // 24小时倒计时
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState([
    { id: 1, text: "你好！很高兴在星图中遇见你 ✨", sender: "other", time: Date.now().toString() },
    { id: 2, text: "这个星球聊天只能持续24小时哦", sender: "other", time: Date.now().toString() },
  ])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const sendMessage = () => {
    if (!message.trim()) return

    const newMessage = {
      id: messages.length + 1,
      text: message,
      sender: "me",
      time: "Date.now().toString()",
    }

    setMessages([...messages, newMessage])
    setMessage("")
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 flex flex-col">
      {/* 头部 - 带倒计时 */}
      <div className="bg-slate-800/50 p-4">
        <div className="flex items-center justify-between mb-2">
          <button onClick={onBack} className="p-2">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div className="flex items-center space-x-3">
            <Image
              src={user.avatar || "/placeholder.svg"}
              alt={user.name}
              width={40}
              height={40}
              className="rounded-full"
            />
            <div>
              <h1 className="text-white font-medium">{user.name}</h1>
              <p className="text-slate-300 text-sm">星球聊天</p>
            </div>
          </div>
          <div className="w-10" />
        </div>

        {/* 倒计时动画 */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-full p-3 text-center">
          <div className="text-white font-mono text-lg font-bold">⏰ {formatTime(timeLeft)}</div>
          <div className="text-white/80 text-xs mt-1">聊天窗口剩余时间</div>
        </div>
      </div>

      {/* 聊天消息区域 */}
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-xs px-4 py-2 rounded-2xl ${
                msg.sender === "me" ? "bg-blue-500 text-white" : "bg-slate-700 text-white"
              }`}
            >
              <p className="text-sm">{msg.text}</p>
              <p className="text-xs opacity-70 mt-1">{msg.time}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="p-4 bg-slate-800/50">
        <div className="flex items-center space-x-3">
          <button className="p-3 bg-slate-700 rounded-full">
            <Mic className="w-5 h-5 text-white" />
          </button>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="输入消息..."
            className="flex-1 px-4 py-3 bg-slate-700 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage} className="p-3 bg-blue-500 rounded-full hover:bg-blue-600 transition-colors">
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}
