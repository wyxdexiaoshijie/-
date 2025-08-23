"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Send, Mic, Phone } from "lucide-react"
import Image from "next/image"
import { openAICustom, createStreamingAIHandler } from "@/lib/utils"
import { createMessageArray } from "@/lib/prompts"
import { apiManager } from "@/lib/utils/apiManager"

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
  chatId?: string // 可选的聊天ID，用于加载历史记录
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
  chatId,
}: ChatRoomProps) {
  const [timeLeft, setTimeLeft] = useState(timerDuration)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [chatStartTime] = useState(new Date())
  const [currentUserId] = useState("68a35586121788306923e6a6") // 临时用户ID，实际应从用户状态获取
  const [currentUsername] = useState("测试用户") // 临时用户名，实际应从用户状态获取
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [currentChatId, setCurrentChatId] = useState<string | null>(chatId || null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // 加载历史聊天记录
  const loadChatHistory = async () => {
    if (!currentChatId) return;

    try {
      setIsLoadingHistory(true);

      // 首先尝试通过ID直接获取聊天记录
      try {
        const data = await apiManager.get(`/api/chat-history/${currentChatId}`, {
          maxRetries: 1,
          timeout: 5000
        });

        if (data.success && data.data) {
          setMessages(data.data.messages || []);
          console.log('历史聊天记录加载成功');
          return;
        }
      } catch (error) {
        console.log('直接获取聊天记录失败，尝试查询方式');
      }

      // 如果直接获取失败，尝试通过查询参数查找
      if (currentChatId.startsWith('tree-hole-') || currentChatId.startsWith('star-map-')) {
        try {
          const data = await apiManager.get(`/api/chat-history?chatId=${encodeURIComponent(currentChatId)}&userId=${currentUserId}&chatType=${chatType}`, {
            maxRetries: 1,
            timeout: 5000
          });

          if (data.success && data.data && data.data.length > 0) {
            const chatHistory = data.data[0]; // 取第一个匹配的记录
            setMessages(chatHistory.messages || []);
            setCurrentChatId(chatHistory._id); // 更新为真实的数据库ID
            console.log('通过查询找到历史聊天记录');
            return;
          }
        } catch (error) {
          console.log('查询聊天记录失败');
        }
      }

      console.log('未找到历史聊天记录，将创建新的对话');
    } catch (error) {
      console.error('加载历史聊天记录时出错:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // 组件挂载时加载历史记录
  useEffect(() => {
    if (currentChatId && !initialMessages.length) {
      loadChatHistory();
    }
  }, [currentChatId]);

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

  // 保存聊天记录到数据库
  const saveChatHistory = async (endTime?: Date) => {
    try {
      const chatData = {
        userId: currentUserId,
        username: currentUsername,
        chatType,
        title: `${title} - ${new Date().toLocaleDateString()}`,
        customChatId: chatId || currentChatId, // 包含自定义聊天ID
        messages: messages.map(msg => ({
          ...msg,
          isStreaming: undefined // 移除流式标记
        })),
        startTime: chatStartTime.toISOString(),
        endTime: endTime?.toISOString()
      };

      if (currentChatId) {
        // 更新现有聊天记录
        const result = await apiManager.put(`/api/chat-history/${currentChatId}`, {
          messages: chatData.messages,
          endTime: chatData.endTime,
          title: chatData.title
        }, {
          maxRetries: 1,
          timeout: 8000,
          dedupe: false
        });

        if (result.success) {
          console.log('聊天记录更新成功');
        }
      } else {
        // 创建新的聊天记录
        const result = await apiManager.post('/api/chat-history', chatData, {
          maxRetries: 1,
          timeout: 8000,
          dedupe: false
        });

        // 如果创建成功，保存新的聊天ID
        if (result.success && result.data._id) {
          setCurrentChatId(result.data._id);
          console.log('聊天记录创建成功');
        }
      }
    } catch (error) {
      console.error('保存聊天记录时出错:', error);
    }
  };


  const sendMessage = async() => {
    if (!message.trim()) return

    const newMessage: ChatMessage = {
      id: messages.length + 1,
      text: message,
      sender: "user",
      time: Date.now().toString(), 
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
                time: Date.now().toString(),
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
        time: Date.now().toString(),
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
          <button
            onClick={async () => {
              await saveChatHistory(new Date());
              onBack();
            }}
            className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
          >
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
        {isLoadingHistory && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            <span className="ml-2 text-white/70">加载历史记录中...</span>
          </div>
        )}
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
              onClick={async () => {
                if (confirm("确定要结束当前服务吗？")) {
                  await saveChatHistory(new Date());
                  alert("服务已结束，感谢您的使用");
                  onBack();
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
