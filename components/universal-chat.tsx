"use client"

import { useState, useRef, useEffect } from "react"
import { ArrowLeft, Send, Plus, Smile, Flag, X } from "lucide-react"
import Image from "next/image"
import { openAICustom, createStreamingAIHandler } from "@/lib/utils"
import { createMessageArray } from "@/lib/prompts"

interface UniversalChatProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
  chatType: "private" | "sleep-master" | "tree-hole" | "star-chat"
  targetUser?: any
  sleepMaster?: any
}

export function UniversalChat({ onBack, onNavigate, chatType, targetUser, sleepMaster }: UniversalChatProps) {
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<any[]>([])
  const [showEndService, setShowEndService] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 根据聊天类型设置不同的初始消息
  useEffect(() => {
    const initialMessages = {
      private: [
        {
          id: 1,
          type: "received",
          content: "你好！很高兴认识你",
          time: "14:30",
          avatar: targetUser?.avatar || "/user-avatar-1.png",
        },
      ],
      "sleep-master": [
        {
          id: 1,
          type: "received",
          content: "您好，我是您的专属助眠师，很高兴为您服务。请告诉我您今天的睡眠困扰。",
          time: "20:00",
          avatar: sleepMaster?.avatar || "/user-avatar-1.png",
        },
      ],
      "tree-hole": [
        {
          id: 1,
          type: "system",
          content: "欢迎来到心语信箱，在这里可以匿名分享你的心声",
          time: "现在",
        },
      ],
      "star-chat": [
        {
          id: 1,
          type: "system",
          content: "欢迎来到星图聊天，与其他用户分享你的梦境体验",
          time: "现在",
        },
      ],
    }

    setMessages(initialMessages[chatType] || [])
  }, [chatType, targetUser, sleepMaster])

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!message.trim()) return

    const newMessage = {
      id: Date.now(),
      type: "sent",
      content: message,
      time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages((prev) => [...prev, newMessage])
    setMessage("")

    try {
      // 根据聊天类型选择对应的prompt
      let promptType: keyof typeof import("@/lib/prompts").AI_PROMPTS;
      
      switch (chatType) {
        case "private":
          promptType = "PRIVATE_CHAT";
          break;
        case "sleep-master":
          promptType = "SLEEP_MASTER_SERVICE";
          break;
        case "tree-hole":
          promptType = "TREE_HOLE_CHAT";
          break;
        case "star-chat":
          promptType = "STAR_CHAT";
          break;
        default:
          promptType = "SOCIAL_CHAT";
      }

      // 构建对话历史
      const conversationHistory = messages
        .filter(msg => msg.type === "sent" || msg.type === "received")
        .map(msg => ({
          role: msg.type === "sent" ? "user" as const : "assistant" as const,
          content: msg.content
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
            
            if (lastMessage && lastMessage.type === "received" && lastMessage.isStreaming) {
              // 更新现有消息
              lastMessage.content = content;
            } else {
              // 创建新的AI消息
              const aiMessage = {
                id: Date.now() + 1,
                type: "received" as const,
                content: content,
                time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
                avatar: chatType === "sleep-master" ? sleepMaster?.avatar : targetUser?.avatar || "/user-avatar-1.png",
                isStreaming: true
              };
              newMessages.push(aiMessage);
            }
            
            return newMessages;
          });
        },
        (finalContent: string) => {
          // 流式输出完成，移除流式标记
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.isStreaming) {
              lastMessage.content = finalContent;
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
      const errorMessage = {
        id: Date.now() + 1,
        type: "received" as const,
        content: "抱歉，AI服务暂时不可用，请稍后再试。",
        time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
        avatar: chatType === "sleep-master" ? sleepMaster?.avatar : targetUser?.avatar || "/user-avatar-1.png",
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  }

  const handleEndService = () => {
    setShowEndService(true)
  }

  const confirmEndService = () => {
    alert("服务已结束，感谢您的使用！")
    onBack()
  }

  const handleReport = () => {
    alert("举报功能已提交，我们会尽快处理")
  }

  const getTitle = () => {
    switch (chatType) {
      case "private":
        return targetUser?.name || "私聊"
      case "sleep-master":
        return sleepMaster?.name || "助眠师服务"
      case "tree-hole":
        return "心语信箱"
      case "star-chat":
        return "星图聊天"
      default:
        return "聊天"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>

        <div className="flex items-center space-x-3">
          {(targetUser || sleepMaster) && (
            <Image
              src={targetUser?.avatar || sleepMaster?.avatar || "/placeholder.svg"}
              alt="avatar"
              width={32}
              height={32}
              className="rounded-full"
            />
          )}
          <h1 className="text-lg font-semibold text-white">{getTitle()}</h1>
        </div>

        <div className="flex items-center space-x-2">
          {chatType === "sleep-master" && (
            <>
              <button
                onClick={handleReport}
                className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
                title="举报"
              >
                <Flag className="w-5 h-5 text-red-400" />
              </button>
              <button
                onClick={handleEndService}
                className="px-3 py-1.5 bg-red-500/20 border border-red-500/30 rounded-full text-red-400 text-sm hover:bg-red-500/30 transition-colors"
              >
                结束
              </button>
            </>
          )}
          {chatType === "private" && (
            <button
              onClick={handleReport}
              className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
              title="举报"
            >
              <Flag className="w-5 h-5 text-red-400" />
            </button>
          )}
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === "sent" ? "justify-end" : msg.type === "system" ? "justify-center" : "justify-start"}`}
          >
            {msg.type === "system" ? (
              <div className="bg-slate-700/30 px-4 py-2 rounded-full">
                <span className="text-slate-300 text-sm">{msg.content}</span>
              </div>
            ) : (
              <div
                className={`flex items-end space-x-2 max-w-[80%] ${msg.type === "sent" ? "flex-row-reverse space-x-reverse" : ""}`}
              >
                {msg.type === "received" && msg.avatar && (
                  <Image
                    src={msg.avatar || "/placeholder.svg"}
                    alt="avatar"
                    width={32}
                    height={32}
                    className="rounded-full flex-shrink-0"
                  />
                )}
                <div
                  className={`px-4 py-2 rounded-2xl ${
                    msg.type === "sent"
                      ? "bg-blue-500 text-white rounded-br-md"
                      : "bg-slate-700/50 text-white rounded-bl-md"
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <span className="text-xs opacity-70 mt-1 block">{msg.time}</span>
                </div>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入框 */}
      <div className="p-4 bg-slate-800/30 backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <button className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
            <Plus className="w-6 h-6 text-white" />
          </button>

          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && sendMessage()}
              placeholder="输入消息..."
              className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <button className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-slate-600/50 rounded-full transition-colors">
              <Smile className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <button
            onClick={sendMessage}
            disabled={!message.trim()}
            className="p-3 bg-blue-500 rounded-full hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* 结束服务确认弹窗 */}
      {showEndService && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white text-lg font-semibold">结束服务</h3>
              <button
                onClick={() => setShowEndService(false)}
                className="p-1 hover:bg-slate-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            <p className="text-slate-300 mb-6">确定要结束当前的助眠服务吗？结束后将无法继续对话。</p>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowEndService(false)}
                className="flex-1 py-3 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition-colors"
              >
                取消
              </button>
              <button
                onClick={confirmEndService}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
              >
                确定结束
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
