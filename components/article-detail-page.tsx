"use client"

import { useState } from "react"
import { ArrowLeft, Share, Heart, MessageCircle, BookOpen, Clock, User, Quote } from "lucide-react"

interface ArticleDetailPageProps {
  article: any
  onBack: () => void
}

export function ArticleDetailPage({ article, onBack }: ArticleDetailPageProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 500) + 100)

  const handleShare = (platform: string) => {
    const shareText = `我在星梦解析发现了一篇很棒的文章：${article.title}`
    const shareUrl = `https://stardream.app/article/${article.id}`

    switch (platform) {
      case "wechat":
        alert(`分享到微信好友\n标题：${article.title}\n内容：${shareText}`)
        break
      case "moments":
        alert(`分享到朋友圈\n标题：${article.title}\n内容：${shareText}`)
        break
      case "qq":
        alert(`分享到QQ好友\n标题：${article.title}\n内容：${shareText}`)
        break
      case "copy":
        navigator.clipboard.writeText(`${shareText}\n${shareUrl}`)
        alert("链接已复制到剪贴板")
        break
    }
    setShowShareModal(false)
  }

  const handleLike = () => {
    setIsLiked(!isLiked)
    setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1))
  }

  const renderArticleContent = () => {
    return (
      <div className="space-y-8">
        {/* 引言部分 */}
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-l-4 border-blue-500 p-6 rounded-r-xl">
          <div className="flex items-start space-x-3">
            <Quote className="w-6 h-6 text-blue-400 mt-1 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">引言</h3>
              <p className="text-slate-300 leading-relaxed">{article.summary}</p>
            </div>
          </div>
        </div>

        {/* 主要内容 */}
        <div className="space-y-6">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <span className="w-1 h-8 bg-gradient-to-b from-blue-400 to-purple-500 rounded-full"></span>
              <span>理论基础</span>
            </h2>
            <div className="space-y-4 text-slate-300 leading-relaxed">
              <p>
                梦境心理学是心理学的一个重要分支，主要研究人类在睡眠状态下的心理活动。从弗洛伊德的《梦的解析》开始，梦境研究就成为了心理学家们关注的焦点。
              </p>
              <p>
                弗洛伊德认为，梦是无意识愿望的满足，是被压抑的欲望通过象征性的方式表达出来。他提出了著名的"梦的工作"理论，包括：
              </p>
              <div className="bg-slate-800/30 rounded-xl p-4 space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <strong className="text-blue-400">凝缩作用：</strong>
                    <span className="text-slate-300">多个思想或意象被压缩成一个梦境元素</span>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <strong className="text-purple-400">移置作用：</strong>
                    <span className="text-slate-300">情感从重要对象转移到不重要对象上</span>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-pink-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <strong className="text-pink-400">象征化：</strong>
                    <span className="text-slate-300">抽象概念通过具体形象来表达</span>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <strong className="text-green-400">二次加工：</strong>
                    <span className="text-slate-300">梦境内容被重新组织成相对连贯的故事</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <span className="w-1 h-8 bg-gradient-to-b from-purple-400 to-pink-500 rounded-full"></span>
              <span>现代研究发展</span>
            </h2>
            <div className="space-y-4 text-slate-300 leading-relaxed">
              <p>随着神经科学的发展，现代心理学对梦境有了更深入的理解：</p>

              <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-6 border border-purple-500/20">
                <h3 className="text-xl font-semibold text-white mb-3">REM睡眠与梦境</h3>
                <p className="mb-3">研究发现，大部分生动的梦境发生在REM（快速眼动）睡眠阶段。在这个阶段：</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                    <span>大脑活动接近清醒状态</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-pink-400 rounded-full"></div>
                    <span>眼球快速运动</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                    <span>肌肉张力降低</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span>梦境内容更加生动复杂</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-500/10 to-green-500/10 rounded-xl p-6 border border-blue-500/20">
                <h3 className="text-xl font-semibold text-white mb-3">梦境的功能</h3>
                <p className="mb-3">现代研究认为梦境具有多种功能：</p>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-400 font-bold text-sm">1</span>
                    </div>
                    <div>
                      <strong className="text-blue-400">记忆整合：</strong>
                      <span className="text-slate-300">帮助大脑整理和巩固白天的记忆</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-green-400 font-bold text-sm">2</span>
                    </div>
                    <div>
                      <strong className="text-green-400">情绪调节：</strong>
                      <span className="text-slate-300">处理和释放情绪压力</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-purple-400 font-bold text-sm">3</span>
                    </div>
                    <div>
                      <strong className="text-purple-400">问题解决：</strong>
                      <span className="text-slate-300">在梦中探索解决方案</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-pink-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-pink-400 font-bold text-sm">4</span>
                    </div>
                    <div>
                      <strong className="text-pink-400">创造性思维：</strong>
                      <span className="text-slate-300">激发新的想法和灵感</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <span className="w-1 h-8 bg-gradient-to-b from-green-400 to-blue-500 rounded-full"></span>
              <span>梦境分析方法</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center space-x-2">
                  <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center">
                    <span className="text-green-400 text-sm">📊</span>
                  </div>
                  <span>内容分析法</span>
                </h3>
                <p className="text-slate-300 mb-3">通过分析梦境中的具体内容，包括：</p>
                <ul className="space-y-2 text-slate-400">
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                    <span>人物角色</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                    <span>场景环境</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                    <span>情节发展</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                    <span>情绪体验</span>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center space-x-2">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center">
                    <span className="text-blue-400 text-sm">🔮</span>
                  </div>
                  <span>象征分析法</span>
                </h3>
                <p className="text-slate-300 mb-3">解读梦境中的象征意义：</p>
                <ul className="space-y-2 text-slate-400">
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                    <span>水：通常代表情感和潜意识</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                    <span>飞翔：象征自由和超越</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                    <span>追逐：可能反映焦虑或逃避</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                    <span>死亡：往往代表转变和新生</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <span className="w-1 h-8 bg-gradient-to-b from-pink-400 to-red-500 rounded-full"></span>
              <span>实际应用</span>
            </h2>
            <div className="space-y-4 text-slate-300 leading-relaxed">
              <p>梦境心理学在以下领域有重要应用：</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-pink-500/10 to-red-500/10 rounded-xl p-6 border border-pink-500/20">
                  <h3 className="text-lg font-semibold text-white mb-3">心理治疗</h3>
                  <ul className="space-y-2 text-slate-300">
                    <li>• 帮助患者理解内心冲突</li>
                    <li>• 探索潜意识动机</li>
                    <li>• 处理创伤经历</li>
                    <li>• 促进自我认知</li>
                  </ul>
                </div>
                <div className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 rounded-xl p-6 border border-orange-500/20">
                  <h3 className="text-lg font-semibold text-white mb-3">创造性工作</h3>
                  <ul className="space-y-2 text-slate-300">
                    <li>• 艺术创作灵感</li>
                    <li>• 科学发现</li>
                    <li>• 问题解决</li>
                    <li>• 创新思维</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 结论 */}
          <div className="bg-gradient-to-r from-slate-800/50 to-slate-700/50 rounded-xl p-6 border border-slate-600/50">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">✨</span>
              </div>
              <span>结论</span>
            </h2>
            <div className="space-y-3 text-slate-300 leading-relaxed">
              <p>
                梦境心理学为我们理解人类心理提供了独特的窗口。通过科学的方法研究和分析梦境，我们可以更好地了解自己的内心世界，促进心理健康和个人成长。
              </p>
              <p>
                无论是从理论研究还是实际应用的角度，梦境心理学都具有重要的价值和意义。随着神经科学技术的不断发展，我们对梦境的理解将会更加深入和全面。
              </p>
            </div>
          </div>

          {/* 免责声明 */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <p className="text-yellow-300 text-sm text-center">
              <strong>声明：</strong>本文仅供学习参考，如需专业心理咨询，请寻求专业心理医生的帮助。
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md sticky top-0 z-10 border-b border-slate-700/30">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">文章详情</h1>
        <button
          onClick={() => setShowShareModal(true)}
          className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
        >
          <Share className="w-6 h-6 text-white" />
        </button>
      </div>

      <div className="pb-20">
        {/* 文章头部信息 */}
        <div className="p-6 bg-gradient-to-r from-slate-800/30 to-slate-700/30 border-b border-slate-700/50">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-white mb-4 leading-tight">{article.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-slate-300 text-sm mb-4">
              <div className="flex items-center space-x-2 bg-slate-700/30 px-3 py-1 rounded-full">
                <User className="w-4 h-4" />
                <span>{article.author}</span>
              </div>
              <div className="flex items-center space-x-2 bg-slate-700/30 px-3 py-1 rounded-full">
                <Clock className="w-4 h-4" />
                <span>阅读时长 {article.readTime}</span>
              </div>
              <div className="flex items-center space-x-2 bg-slate-700/30 px-3 py-1 rounded-full">
                <BookOpen className="w-4 h-4" />
                <span>专业文章</span>
              </div>
              <div className="flex items-center space-x-2 bg-blue-500/20 px-3 py-1 rounded-full border border-blue-500/30">
                <Heart className="w-4 h-4 text-blue-400" />
                <span className="text-blue-300">{likeCount} 人喜欢</span>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-4 border border-blue-500/20">
              <p className="text-slate-200 leading-relaxed">{article.summary}</p>
            </div>
          </div>
        </div>

        {/* 文章内容 */}
        <div className="p-6">
          <div className="max-w-4xl mx-auto">{renderArticleContent()}</div>
        </div>

        {/* 互动按钮 */}
        <div className="sticky bottom-0 bg-slate-800/90 backdrop-blur-md border-t border-slate-700/50 p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-2 px-6 py-3 rounded-full transition-all duration-300 ${
                isLiked
                  ? "bg-red-500/20 text-red-400 border border-red-500/30 scale-105"
                  : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 border border-slate-600/50"
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
              <span>{isLiked ? "已喜欢" : "喜欢"}</span>
              <span className="text-xs bg-slate-600/50 px-2 py-1 rounded-full">{likeCount}</span>
            </button>

            <button className="flex items-center space-x-2 px-6 py-3 bg-slate-700/50 text-slate-300 rounded-full hover:bg-slate-600/50 transition-colors border border-slate-600/50">
              <MessageCircle className="w-5 h-5" />
              <span>评论</span>
            </button>

            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center space-x-2 px-6 py-3 bg-blue-500/20 text-blue-300 rounded-full hover:bg-blue-500/30 transition-colors border border-blue-500/30"
            >
              <Share className="w-5 h-5" />
              <span>分享</span>
            </button>
          </div>
        </div>
      </div>

      {/* 分享弹窗 */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full border border-slate-600 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white font-semibold">分享文章</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="p-2 hover:bg-slate-700 rounded-full transition-colors"
              >
                <span className="text-white text-xl">×</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleShare("wechat")}
                className="flex flex-col items-center space-y-2 p-4 bg-green-500/20 border border-green-500/30 rounded-xl hover:bg-green-500/30 transition-colors"
              >
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">微</span>
                </div>
                <span className="text-white text-sm">微信好友</span>
              </button>

              <button
                onClick={() => handleShare("moments")}
                className="flex flex-col items-center space-y-2 p-4 bg-orange-500/20 border border-orange-500/30 rounded-xl hover:bg-orange-500/30 transition-colors"
              >
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">圈</span>
                </div>
                <span className="text-white text-sm">朋友圈</span>
              </button>

              <button
                onClick={() => handleShare("qq")}
                className="flex flex-col items-center space-y-2 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-colors"
              >
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">Q</span>
                </div>
                <span className="text-white text-sm">QQ好友</span>
              </button>

              <button
                onClick={() => handleShare("copy")}
                className="flex flex-col items-center space-y-2 p-4 bg-slate-600/20 border border-slate-600/30 rounded-xl hover:bg-slate-600/30 transition-colors"
              >
                <div className="w-12 h-12 bg-slate-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold">📋</span>
                </div>
                <span className="text-white text-sm">复制链接</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
