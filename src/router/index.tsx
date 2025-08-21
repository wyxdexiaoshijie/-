import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

// 懒加载组件
const HomePage = lazy(() => import('@/components/home-page').then(module => ({ default: module.HomePage })));
const TreeHolePage = lazy(() => import('@/components/tree-hole-page').then(module => ({ default: module.TreeHolePage })));
const StarMapPage = lazy(() => import('@/components/star-map-page').then(module => ({ default: module.StarMapPage })));
const ChatRoom = lazy(() => import('@/components/chat-room').then(module => ({ default: module.ChatRoom })));
const DreamAIPage = lazy(() => import('@/components/dream-ai-page').then(module => ({ default: module.DreamAIPage })));
const DreamDetailPage = lazy(() => import('@/components/dream-detail-page').then(module => ({ default: module.DreamDetailPage })));
const ContentPage = lazy(() => import('@/components/content-page').then(module => ({ default: module.ContentPage })));
const ProfilePage = lazy(() => import('@/components/profile-page').then(module => ({ default: module.ProfilePage })));
const FavoritesPage = lazy(() => import('@/components/favorites-page').then(module => ({ default: module.FavoritesPage })));
const RechargePage = lazy(() => import('@/components/recharge-page').then(module => ({ default: module.RechargePage })));
const InvitePage = lazy(() => import('@/components/invite-page').then(module => ({ default: module.InvitePage })));
const BadgesPage = lazy(() => import('@/components/badges-page').then(module => ({ default: module.BadgesPage })));
const DreamHistoryPage = lazy(() => import('@/components/dream-history-page').then(module => ({ default: module.DreamHistoryPage })));
const SleepReportPage = lazy(() => import('@/components/sleep-report-page').then(module => ({ default: module.SleepReportPage })));
const DreamChatHistoryPage = lazy(() => import('@/components/dream-chat-history-page').then(module => ({ default: module.DreamChatHistoryPage })));
const SettingsPage = lazy(() => import('@/components/settings-page').then(module => ({ default: module.SettingsPage })));
const LoginPage = lazy(() => import('@/components/login-page').then(module => ({ default: module.LoginPage })));
const AudioCategoryPage = lazy(() => import('@/components/audio-category-page').then(module => ({ default: module.AudioCategoryPage })));
const ServiceListPage = lazy(() => import('@/components/service-list-page').then(module => ({ default: module.ServiceListPage })));
const VideoDetailPage = lazy(() => import('@/components/video-detail-page').then(module => ({ default: module.VideoDetailPage })));
const ArticleDetailPage = lazy(() => import('@/components/article-detail-page').then(module => ({ default: module.ArticleDetailPage })));
const UploadDreamPage = lazy(() => import('@/components/upload-dream-page').then(module => ({ default: module.UploadDreamPage })));
const ServiceOrdersPage = lazy(() => import('@/components/service-orders-page').then(module => ({ default: module.ServiceOrdersPage })));
const SleepMasterListPage = lazy(() => import('@/components/sleep-master-list-page').then(module => ({ default: module.SleepMasterListPage })));
const FollowersListPage = lazy(() => import('@/components/followers-list-page').then(module => ({ default: module.FollowersListPage })));
const UserProfilePage = lazy(() => import('@/components/user-profile-page').then(module => ({ default: module.UserProfilePage })));
const MasterProfilePage = lazy(() => import('@/components/master-profile-page').then(module => ({ default: module.MasterProfilePage })));
const RateMasterPage = lazy(() => import('@/components/rate-master-page').then(module => ({ default: module.RateMasterPage })));
const BookServicePage = lazy(() => import('@/components/book-service-page').then(module => ({ default: module.BookServicePage })));
const MessagesPage = lazy(() => import('@/components/messages-page').then(module => ({ default: module.MessagesPage })));
const UniversalChat = lazy(() => import('@/components/universal-chat').then(module => ({ default: module.UniversalChat })));

// 加载中组件
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-900">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
      <p className="text-white">加载中...</p>
    </div>
  </div>
);

// 路由配置
export const AppRouter = () => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* 主页面 */}
        <Route path="/" element={<HomePage />} />

        {/* 功能页面 */}
        <Route path="/tree-hole" element={<TreeHolePage />} />
        <Route path="/star-map" element={<StarMapPage />} />
        <Route path="/chat/:id?" element={<ChatRoom />} />
        <Route path="/dream" element={<DreamAIPage />} />
        <Route path="/dream/:id" element={<DreamDetailPage />} />
        <Route path="/content" element={<ContentPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* 子页面 */}
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/recharge" element={<RechargePage />} />
        <Route path="/invite" element={<InvitePage />} />
        <Route path="/badges" element={<BadgesPage />} />
        <Route path="/dream-history" element={<DreamHistoryPage />} />
        <Route path="/sleep-report" element={<SleepReportPage />} />
        <Route path="/dream-chat-history/:id" element={<DreamChatHistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* 内容相关 */}
        <Route path="/audio-category/:category" element={<AudioCategoryPage />} />
        <Route path="/service-list" element={<ServiceListPage />} />
        <Route path="/video/:id" element={<VideoDetailPage />} />
        <Route path="/article/:id" element={<ArticleDetailPage />} />
        <Route path="/upload-dream" element={<UploadDreamPage />} />

        {/* 服务相关 */}
        <Route path="/service-orders" element={<ServiceOrdersPage />} />
        <Route path="/sleep-masters" element={<SleepMasterListPage />} />
        <Route path="/followers/:userId" element={<FollowersListPage />} />
        <Route path="/following/:userId" element={<FollowersListPage />} />
        <Route path="/user/:userId" element={<UserProfilePage />} />
        <Route path="/master/:masterId" element={<MasterProfilePage />} />
        <Route path="/rate-master/:serviceId" element={<RateMasterPage />} />
        <Route path="/book-service/:masterId" element={<BookServicePage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/universal-chat/:type/:id?" element={<UniversalChat />} />

        {/* 404页面 */}
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center bg-slate-900">
            <div className="text-center">
              <div className="text-6xl mb-4">🌟</div>
              <h1 className="text-2xl font-bold text-white mb-2">页面未找到</h1>
              <p className="text-slate-400 mb-4">您访问的页面不存在</p>
              <button
                onClick={() => window.history.back()}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                返回上一页
              </button>
            </div>
          </div>
        } />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
