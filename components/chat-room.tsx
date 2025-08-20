"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Send, Mic, Phone } from "lucide-react"
import Image from "next/image"
import { openAICustom, createStreamingAIHandler } from "@/lib/utils"
import { createMessageArray } from "@/lib/prompts"

interface ChatMessage {
  id: number
  text: string
  sender: "user" | "other"
  time: string
  isStreaming?: boolean // 新增属性，用于标记流式消息
}

interface ChatRoomProps {
  title: string
  subtitle?: string
  avatar?: string
  onBack: () => void
  showTimer?: boolean
  timerDuration?: number
  showCallButton?: boolean
  onCall?: () => void
  initialMessages?: ChatMessage[]
  chatType?: "tree-hole" | "star-map" | "sleep-master"
}

export function ChatRoom({
  title,
  subtitle,
  avatar,
  onBack,
  showTimer = false,
  timerDuration = 24 * 60 * 60,
  showCallButton = false,
  onCall,
  initialMessages = [],
  chatType = "tree-hole",
}: ChatRoomProps) {
  const [timeLeft, setTimeLeft] = useState(timerDuration)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!showTimer) return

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
  }, [showTimer])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const sendMessage = async() => {
    if (!message.trim()) return

    const newMessage: ChatMessage = {
      id: messages.length + 1,
      text: message,
      sender: "user",
      time: "刚刚",
    }

    setMessages([...messages, newMessage])
    setMessage("")

    try {
      // 根据聊天类型选择对应的prompt
      let promptType: keyof typeof import("@/lib/prompts").AI_PROMPTS;
      
      switch (chatType) {
        case "tree-hole":
          promptType = "TREE_HOLE_CHAT";
          break;
        case "star-map":
          promptType = "STAR_CHAT";
          break;
        case "sleep-master":
          promptType = "SLEEP_MASTER_SERVICE";
          break;
        default:
          promptType = "SOCIAL_CHAT";
      }

      // 构建对话历史
      const conversationHistory = messages
        .filter(msg => msg.sender === "user" || msg.sender === "other")
        .map(msg => ({
          role: msg.sender === "user" ? "user" as const : "assistant" as const,
          content: msg.text
        }));

      // 创建消息数组
      const messagesForAI = createMessageArray(promptType, message, conversationHistory);

      // 创建流式处理工具
      const streamingHandler = createStreamingAIHandler(
        (content: string, isStreaming: boolean) => {
          // 更新或创建AI消息
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            
            if (lastMessage && lastMessage.sender === "other" && lastMessage.isStreaming) {
              // 更新现有消息
              lastMessage.text = content;
            } else {
              // 创建新的AI消息
              newMessages.push({
                id: newMessages.length + 1,
                text: content,
                sender: "other",
                time: "刚刚",
                isStreaming: true
              });
            }
            
            return newMessages;
          });
        },
        (finalContent: string) => {
          // 流式输出完成，移除流式标记
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.sender === "other" && lastMessage.isStreaming) {
              lastMessage.text = finalContent;
              delete lastMessage.isStreaming;
            }
            return newMessages;
          });
        }
      );

      // 调用AI接口
      const response = await openAICustom(
        "gpt-3.5-turbo",
        messagesForAI,
        {
          stream: true,
          onStreamChunk: streamingHandler.handleChunk
        }
      );

      // 流式输出完成
      streamingHandler.handleComplete();

    } catch (error) {
      console.error('AI调用失败:', error);
      // 添加错误消息
      const errorMessage: ChatMessage = {
        id: messages.length + 2,
        text: "抱歉，AI服务暂时不可用，请稍后再试。",
        sender: "other",
        time: "刚刚",
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  }

  const getBackgroundStyle = () => {
    switch (chatType) {
      case "tree-hole":
        return "bg-gradient-to-b from-pink-900/20 via-purple-900/20 to-blue-900/20"
      case "star-map":
        return "bg-gradient-to-b from-slate-900 to-purple-900"
      case "sleep-master":
        return "bg-gradient-to-b from-indigo-900/20 via-purple-900/20 to-pink-900/20"
      default:
        return "bg-gradient-to-b from-slate-900 to-purple-900"
    }
  }

  return (
    <div className={`min-h-screen flex flex-col ${getBackgroundStyle()}`}>
      {/* 头部 */}
      <div className="bg-slate-800/50 backdrop-blur-md p-4">
        <div className="flex items-center justify-between mb-2">
          <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div className="flex items-center space-x-3">
            {avatar && (
              <Image
                src={avatar || "/placeholder.svg"}
                alt={title}
                width={40}
                height={40}
                className="rounded-full border-2 border-white/20"
              />
            )}
            <div className="text-center">
              <h1 className="text-white font-medium">{title}</h1>
              {subtitle && <p className="text-slate-300 text-sm">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {showCallButton && (
              <button onClick={onCall} className="p-2 bg-green-500 rounded-full hover:bg-green-600 transition-colors">
                <Phone className="w-5 h-5 text-white" />
              </button>
            )}
            <div className="w-10" />
          </div>
        </div>

        {/* 倒计时 */}
        {showTimer && timeLeft > 0 && (
          <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-full p-3 text-center">
            <div className="text-white font-mono text-lg font-bold">⏰ {formatTime(timeLeft)}</div>
            <div className="text-white/80 text-xs mt-1">聊天窗口剩余时间</div>
          </div>
        )}
      </div>

      {/* 聊天消息区域 */}
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-xs px-4 py-3 rounded-2xl backdrop-blur-sm ${
                msg.sender === "user"
                  ? "bg-blue-500/80 text-white ml-12"
                  : "bg-white/10 text-white mr-12 border border-white/20"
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
      <div className="p-4 bg-slate-800/30 backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <button className="p-3 bg-slate-700/50 rounded-full hover:bg-slate-600/50 transition-colors">
            <Mic className="w-5 h-5 text-white" />
          </button>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="输入消息..."
            className="flex-1 px-4 py-3 bg-slate-700/50 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm"
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            className="p-3 bg-blue-500 rounded-full hover:bg-blue-600 transition-colors disabled:opacity-50"
            disabled={!message.trim()}
          >
            <Send className="w-5 h-5 text-white" />
          </button>
          {chatType === "sleep-master" && (
            <button
              onClick={() => {
                if (confirm("确定要结束当前服务吗？")) {
                  alert("服务已结束，感谢您的使用")
                  onBack()
                }
              }}
              className="p-3 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
            >
              <span className="text-white text-xs">结束</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
