"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Sparkles, Mic, Plus, Trash2 } from "lucide-react"
import { openAICustom, createStreamingAIHandler } from "@/lib/utils"
import { createMessageArray } from "@/lib/prompts"

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  isStreaming?: boolean
}

export function AIChatDemo() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedAI, setSelectedAI] = useState<'dream' | 'sleep' | 'chat'>('dream')

  const addMessage = (role: 'user' | 'assistant', content: string, isStreaming = false) => {
    const message: Message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date(),
      isStreaming
    }
    setMessages(prev => [...prev, message])
    return message
  }

  const updateLastMessage = (content: string, isStreaming = false) => {
    setMessages(prev => {
      if (prev.length === 0) return prev
      const newMessages = [...prev]
      const lastMessage = newMessages[newMessages.length - 1]
      if (lastMessage.role === 'assistant') {
        lastMessage.content = content
        lastMessage.isStreaming = isStreaming
      }
      return newMessages
    })
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage = inputValue.trim()
    setInputValue("")
    setIsLoading(true)

    // 添加用户消息
    addMessage('user', userMessage)

    // 添加AI回复占位符
    const aiMessage = addMessage('assistant', '', true)

    try {
      // 根据选择的AI类型选择对应的prompt
      let promptType: keyof typeof import("@/lib/prompts").AI_PROMPTS;
      
      switch (selectedAI) {
        case 'dream':
          promptType = 'DREAM_INTERPRETATION';
          break;
        case 'sleep':
          promptType = 'SLEEP_GUIDANCE';
          break;
        case 'chat':
          promptType = 'SOCIAL_CHAT';
          break;
        default:
          promptType = 'SOCIAL_CHAT';
      }

      // 构建对话历史
      const conversationHistory = messages
        .filter(msg => msg.role === 'user' || msg.role === 'assistant')
        .map(msg => ({
          role: msg.role === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.content
        }));

      // 创建消息数组
      const messagesForAI = createMessageArray(promptType, userMessage, conversationHistory);

      // 创建流式处理工具
      const streamingHandler = createStreamingAIHandler(
        (content: string, isStreaming: boolean) => {
          updateLastMessage(content, isStreaming);
        },
        (finalContent: string) => {
          // 流式输出完成
          updateLastMessage(finalContent, false);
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

      if (response.success) {
        // 流式回复完成后，更新消息状态
        updateLastMessage(response.content || '', false)
      } else {
        updateLastMessage(`❌ 错误: AI服务暂时不可用`, false)
      }
    } catch (error) {
      console.error('AI对话错误:', error)
      updateLastMessage(`❌ 网络错误: ${error instanceof Error ? error.message : '未知错误'}`, false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const clearChat = () => {
    setMessages([])
  }

  const getAITitle = () => {
    switch (selectedAI) {
      case 'dream': return '💭 解梦AI'
      case 'sleep': return '💤 助眠AI'
      case 'chat': return '💬 社交AI'
      default: return 'AI助手'
    }
  }

  const getAIDescription = () => {
    switch (selectedAI) {
      case 'dream': return '专业的梦境解析师，帮你理解梦境的深层含义'
      case 'sleep': return '专业的睡眠治疗师，提供个性化助眠建议'
      case 'chat': return '友善的AI伙伴，陪你聊天解闷'
      default: return '智能AI助手'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 头部 */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center justify-center space-x-2">
            <Sparkles className="w-8 h-8 text-yellow-400" />
            <span>AI智能对话</span>
            <Sparkles className="w-8 h-8 text-yellow-400" />
          </h1>
          <p className="text-slate-300">体验流式AI回复，感受智能对话的魅力</p>
        </div>

        {/* AI类型选择 */}
        <div className="flex justify-center space-x-4 mb-6">
          {[
            { key: 'dream', label: '解梦AI', icon: '💭' },
            { key: 'sleep', label: '助眠AI', icon: '💤' },
            { key: 'chat', label: '社交AI', icon: '💬' }
          ].map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setSelectedAI(key as any)}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                selectedAI === key
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg scale-105'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 hover:text-white'
              }`}
            >
              <span className="text-xl mr-2">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {/* AI信息卡片 */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-slate-700/50">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-2">{getAITitle()}</h2>
            <p className="text-slate-300">{getAIDescription()}</p>
          </div>
        </div>

        {/* 聊天区域 */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-slate-700/50 min-h-[500px] flex flex-col">
          {/* 消息列表 */}
          <div className="flex-1 space-y-4 mb-6 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">✨</div>
                <h3 className="text-white text-lg font-medium mb-2">开始你的AI对话</h3>
                <p className="text-slate-400">选择AI类型，输入你的问题，体验智能回复</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                        : 'bg-slate-700/50 text-white border border-slate-600'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm">AI</span>
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-medium">
                            {message.role === 'user' ? '你' : 'AI助手'}
                          </span>
                          <span className="text-xs opacity-70">
                            {message.timestamp.toLocaleTimeString()}
                          </span>
                          {message.isStreaming && (
                            <div className="flex items-center space-x-1">
                              {/* <Loader2 className="w-4 h-4 animate-spin" /> */}
                              <span className="text-xs">正在输入...</span>
                            </div>
                          )}
                        </div>
                        <div className="whitespace-pre-wrap">{message.content}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 输入区域 */}
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`向${getAITitle()}提问...`}
                className="w-full p-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                rows={3}
                disabled={isLoading}
              />
              {isLoading && (
                <div className="absolute right-3 top-3">
                  {/* <Loader2 className="w-5 h-5 text-blue-400 animate-spin" /> */}
                </div>
              )}
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Send className="w-5 h-5" />
              <span>发送</span>
            </button>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={clearChat}
            className="px-6 py-3 bg-slate-700/50 text-slate-300 rounded-xl hover:bg-slate-600/50 hover:text-white transition-all border border-slate-600"
          >
            清空对话
          </button>
        </div>

        {/* 使用说明 */}
        <div className="mt-8 bg-slate-800/30 rounded-xl p-6 border border-slate-700/30">
          <h3 className="text-lg font-semibold text-white mb-3">💡 使用说明</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-300">
            <div>
              <h4 className="font-medium text-white mb-2">🎯 选择AI类型</h4>
              <p>根据你的需求选择不同的AI助手，每种都有专业的领域知识</p>
            </div>
            <div>
              <h4 className="font-medium text-white mb-2">💬 开始对话</h4>
              <p>输入你的问题或描述，AI会给出专业的回复和建议</p>
            </div>
            <div>
              <h4 className="font-medium text-white mb-2">⚡ 流式回复</h4>
              <p>体验实时打字效果，AI回复会逐字显示，更加生动自然</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
