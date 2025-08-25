"use client"

import { useState, useCallback, useEffect } from "react"
import { StarlightParticles } from "@/components/starlight-particles"
import { BottomNavigation } from "@/components/bottom-navigation"
import { HomePage } from "@/components/home-page"
import { TreeHolePage } from "@/components/tree-hole-page"
import { StarMapPage } from "@/components/star-map-page"
import { ChatRoom } from "@/components/chat-room"
import { DreamAIPage } from "@/components/dream-ai-page"
import { DreamDetailPage } from "@/components/dream-detail-page"
import { ContentPage } from "@/components/content-page"
import { ProfilePage } from "@/components/profile-page"
import { FavoritesPage } from "@/components/favorites-page"
import { RechargePage } from "@/components/recharge-page"
import { InvitePage } from "@/components/invite-page"
import { BadgesPage } from "@/components/badges-page"
import { DreamHistoryPage } from "@/components/dream-history-page"
import { SleepReportPage } from "@/components/sleep-report-page"
import { DreamChatHistoryPage } from "@/components/dream-chat-history-page"
import { SettingsPage } from "@/components/settings-page"
import { LoginPage } from "@/components/login-page"
import { AudioCategoryPage } from "@/components/audio-category-page"
import { ServiceListPage } from "@/components/service-list-page"
import { VideoDetailPage } from "@/components/video-detail-page"
import { ArticleDetailPage } from "@/components/article-detail-page"
import { UploadDreamPage } from "@/components/upload-dream-page"
import { ServiceOrdersPage } from "@/components/service-orders-page"
import { SleepMasterListPage } from "@/components/sleep-master-list-page"
import { FollowersListPage } from "@/components/followers-list-page"
import { UserProfilePage } from "@/components/user-profile-page"
import { MasterProfilePage } from "@/components/master-profile-page"
import { RateMasterPage } from "@/components/rate-master-page"
import { BookServicePage } from "@/components/book-service-page"
import { MessagesPage } from "@/components/messages-page"
import { UniversalChat } from "@/components/universal-chat"
import { openAICustom } from "@/lib/utils"
import { MusicCacheService } from "@/lib/services/musicCacheService"
import { CacheDebugPanel } from "@/components/cache-debug-panel"

export default function App() {
  const [activeTab, setActiveTab] = useState("home")
  const [currentPage, setCurrentPage] = useState("home")
  const [pageData, setPageData] = useState<any>(null)
  const [navigationStack, setNavigationStack] = useState<string[]>([])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userInfo, setUserInfo] = useState<any>(null)

  // 解梦页面缓存
  const [dreamAICache, setDreamAICache] = useState<any>({})

  // 全局音乐状态
  const [globalMusicState, setGlobalMusicState] = useState<any>({
    currentTrack: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
  })

  // 星图聊天会话
  const [activeChatSessions, setActiveChatSessions] = useState<any[]>([])

  // 缓存调试面板状态
  const [showCacheDebug, setShowCacheDebug] = useState(false)

  useEffect(() => {
      // const res = openAICustom('gpt-4o-mini',[{role:'user',content:'你是谁？你是什么大模型？'}])
      // console.log('回答我',res)

      // 预加载音乐数据
      // MusicCacheService.preloadMusicData().catch(error => {
      //   console.warn('预加载音乐数据失败:', error)
      // })
  }, [])
  const handleNavigate = (page: string, data?: any) => {
    // 检查是否需要登录
    const requiresLogin = ["tree-hole", "star-map", "dream", "content", "profile", "upload-dream", "messages"]
    if (requiresLogin.includes(page) && !isLoggedIn) {
      setNavigationStack((prev) => [...prev, currentPage])
      setCurrentPage("login")
      setPageData({ redirectTo: page, redirectData: data })
      return
    }

    setNavigationStack((prev) => [...prev, currentPage])
    setCurrentPage(page)
    setPageData(data)
  }

  const handleBack = () => {
    if (navigationStack.length > 0) {
      const previousPage = navigationStack[navigationStack.length - 1]
      setNavigationStack((prev) => prev.slice(0, -1))
      setCurrentPage(previousPage)
      setPageData(null)
    } else {
      setCurrentPage("home")
      setPageData(null)
    }
  }

  const handleLogin = (loginUserInfo: any) => {
    setIsLoggedIn(true)
    setUserInfo(loginUserInfo)

    // 如果有重定向页面，跳转到该页面
    if (pageData?.redirectTo) {
      setCurrentPage(pageData.redirectTo)
      setPageData(pageData.redirectData)
    } else {
      setCurrentPage("home")
      setPageData(null)
    }
    setNavigationStack([])
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUserInfo(null)
    setCurrentPage("home")
    setActiveTab("home")
    setPageData(null)
    setNavigationStack([])
    // 清除缓存数据
    setDreamAICache({})
    setGlobalMusicState({
      currentTrack: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
    })
    setActiveChatSessions([])
  }

  // 使用 useCallback 来避免函数重新创建导致的无限循环
  const handleUpdateDreamAICache = useCallback((data: any) => {
    setDreamAICache(data)
  }, [])

  const handleUpdateMusicState = useCallback((state: any) => {
    setGlobalMusicState(state)
  }, [])

  const handleUpdateChatSessions = useCallback((sessions: any[]) => {
    setActiveChatSessions(sessions)
  }, [])

  const renderCurrentPage = () => {
    // 如果未登录且访问需要登录的页面，显示登录页面
    if (currentPage === "login") {
      return <LoginPage onBack={handleBack} onLogin={handleLogin} />
    }

    switch (currentPage) {
      case "tree-hole":
        return <TreeHolePage onBack={handleBack} onNavigate={handleNavigate} />
      case "star-map":
        return (
          <StarMapPage
            onBack={handleBack}
            onNavigate={handleNavigate}
            activeChatSessions={activeChatSessions}
            onUpdateChatSessions={handleUpdateChatSessions}
          />
        )
      case "chat":
        return (
          <ChatRoom
            title={pageData?.title || "聊天"}
            subtitle={pageData?.subtitle}
            avatar={pageData?.avatar}
            onBack={handleBack}
            showTimer={pageData?.showTimer}
            showCallButton={pageData?.showCallButton}
            initialMessages={pageData?.initialMessages || []}
            chatType={pageData?.chatType}
          />
        )
      case "dream-detail":
        return <DreamDetailPage dream={pageData} onBack={handleBack} />
      case "dream":
        return (
          <DreamAIPage
            onNavigate={handleNavigate}
            cachedMessages={dreamAICache.messages}
            cachedChatRounds={dreamAICache.chatRounds}
            cachedShowAnalysisOptions={dreamAICache.showAnalysisOptions}
            cachedAnalysisResult={dreamAICache.analysisResult}
            cachedDreamVideoUrl={dreamAICache.dreamVideoUrl}
            onUpdateCache={handleUpdateDreamAICache}
          />
        )
      case "content":
        return (
          <ContentPage
            onNavigate={handleNavigate}
            globalMusicState={globalMusicState}
            onUpdateMusicState={handleUpdateMusicState}
          />
        )
      case "profile":
        return <ProfilePage onNavigate={handleNavigate} userInfo={userInfo} />
      case "favorites":
        return <FavoritesPage onBack={handleBack} onNavigate={handleNavigate} type='favorites'/>
      case "likes":
        return <FavoritesPage onBack={handleBack} onNavigate={handleNavigate} type="likes"/>
      case "recharge":
        return <RechargePage onBack={handleBack} />
      case "invite":
        return <InvitePage onBack={handleBack} />
      case "badges":
        return <BadgesPage onBack={handleBack} />
      case "dream-history":
        return <DreamHistoryPage onBack={handleBack} onNavigate={handleNavigate} />
      case "sleep-report":
        return <SleepReportPage onBack={handleBack} />
      case "dream-chat-history":
        return <DreamChatHistoryPage record={pageData} onBack={handleBack} />
      case "settings":
        return <SettingsPage onBack={handleBack} onLogout={handleLogout} />
      case "audio-category":
        return <AudioCategoryPage category={pageData} onBack={handleBack} onNavigate={handleNavigate} />
      case "service-list":
        return <ServiceListPage onBack={handleBack} onNavigate={handleNavigate} />
      case "video-detail":
        return <VideoDetailPage video={pageData} onBack={handleBack} />
      case "article-detail":
        return <ArticleDetailPage article={pageData} onBack={handleBack} />
      case "upload-dream":
        return <UploadDreamPage onBack={handleBack} onNavigate={handleNavigate} />
      case "service-orders":
        return <ServiceOrdersPage onBack={handleBack} onNavigate={handleNavigate} />
      case "sleep-master-list":
        return <SleepMasterListPage onBack={handleBack} onNavigate={handleNavigate} />
      case "followers-list":
        return <FollowersListPage onBack={handleBack} onNavigate={handleNavigate} />
      case "following-list":
        return <FollowersListPage onBack={handleBack} onNavigate={handleNavigate} />
      case "user-profile":
        return <UserProfilePage user={pageData?.user} onBack={handleBack} onNavigate={handleNavigate} />
      case "master-profile":
        return <MasterProfilePage master={pageData?.master} onBack={handleBack} onNavigate={handleNavigate} />
      case "rate-master":
        return <RateMasterPage serviceId={pageData?.serviceId} onBack={handleBack} onNavigate={handleNavigate} />
      case "book-service":
        return <BookServicePage master={pageData?.master} onBack={handleBack} onNavigate={handleNavigate} />
      case "messages":
        return <MessagesPage onBack={handleBack} onNavigate={handleNavigate} />
      case "universal-chat":
        return (
          <UniversalChat
            onBack={handleBack}
            onNavigate={handleNavigate}
            chatType={pageData?.chatType || "private"}
            targetUser={pageData?.targetUser}
            sleepMaster={pageData?.sleepMaster}
          />
        )
      case "master-reviews":
        return <MasterProfilePage master={pageData?.master} onBack={handleBack} onNavigate={handleNavigate} />
      default:
        return <HomePage onNavigate={handleNavigate} />
    }
  }

  const renderTabContent = () => {
    if (currentPage !== "home" && !["dream", "content", "profile"].includes(currentPage)) {
      return renderCurrentPage()
    }

    switch (activeTab) {
      case "home":
        return currentPage === "home" ? <HomePage onNavigate={handleNavigate} /> : renderCurrentPage()
      case "dream":
        return currentPage === "dream" ? (
          <DreamAIPage
            onNavigate={handleNavigate}
            cachedMessages={dreamAICache.messages}
            cachedChatRounds={dreamAICache.chatRounds}
            cachedShowAnalysisOptions={dreamAICache.showAnalysisOptions}
            cachedAnalysisResult={dreamAICache.analysisResult}
            cachedDreamVideoUrl={dreamAICache.dreamVideoUrl}
            onUpdateCache={handleUpdateDreamAICache}
          />
        ) : (
          renderCurrentPage()
        )
      case "content":
        return currentPage === "content" ? (
          <ContentPage
            onNavigate={handleNavigate}
            globalMusicState={globalMusicState}
            onUpdateMusicState={handleUpdateMusicState}
          />
        ) : (
          renderCurrentPage()
        )
      case "profile":
        return currentPage === "profile" ? (
          <ProfilePage onNavigate={handleNavigate} userInfo={userInfo} />
        ) : (
          renderCurrentPage()
        )
      default:
        return <HomePage onNavigate={handleNavigate} />
    }
  }

  const handleTabChange = (tab: string) => {
    // 检查是否需要登录
    const requiresLogin = ["dream", "content", "profile", "upload-dream"]
    if (requiresLogin.includes(tab) && !isLoggedIn) {
      setNavigationStack((prev) => [...prev, currentPage])
      setCurrentPage("login")
      setPageData({ redirectTo: tab })
      return
    }

    setActiveTab(tab)
    setCurrentPage(tab)
    setPageData(null)
    setNavigationStack([])
  }

  const shouldShowBottomNav = () => {
    const pagesWithoutBottomNav = [
      "tree-hole",
      "star-map",
      "chat",
      "dream-detail",
      "favorites",
      "recharge",
      "invite",
      "badges",
      "dream-history",
      "sleep-report",
      "dream-chat-history",
      "settings",
      "login",
      "audio-category",
      "service-list",
      "video-detail",
      "article-detail",
      "upload-dream",
      "service-orders",
      "sleep-master-list",
      "followers-list",
      "following-list",
      "user-profile",
      "master-profile",
      "rate-master",
      "book-service",
      "messages",
      "universal-chat",
      "master-reviews",
    ]
    return !pagesWithoutBottomNav.includes(currentPage)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <StarlightParticles />

      <div className="relative z-10">{renderTabContent()}</div>

      {shouldShowBottomNav() && <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />}

      {/* 缓存调试面板 */}
      <CacheDebugPanel
        isVisible={showCacheDebug}
        onToggle={() => setShowCacheDebug(!showCacheDebug)}
      />
    </div>
  )
}
