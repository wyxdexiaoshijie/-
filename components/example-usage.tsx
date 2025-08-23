"use client"

// 使用示例：展示如何使用新的API管理器和图片组件

import React from 'react';
import { SmartImage, SmartAvatar } from '@/components/ui/smart-image';
import { RequestMonitor, GlobalErrorToast } from '@/components/ui/request-monitor';
import { apiManager } from '@/lib/utils/apiManager';

export function ExampleUsage() {
  // API请求示例
  const handleApiRequest = async () => {
    try {
      // 使用API管理器发送请求，自动处理重试和错误
      const data = await apiManager.get('/api/tree-hole/stats', {
        maxRetries: 2,
        timeout: 5000,
        dedupe: true // 去重相同请求
      });

      console.log('API响应:', data);
    } catch (error) {
      console.error('API请求失败:', error);
    }
  };

  // 发送POST请求示例
  const handlePostRequest = async () => {
    try {
      const data = await apiManager.post('/api/tree-hole', {
        content: '这是一条测试消息',
        isAnonymous: true,
        authorName: '测试用户'
      }, {
        maxRetries: 1,
        timeout: 8000,
        dedupe: false // 不去重，每次都发送新请求
      });

      console.log('发送成功:', data);
    } catch (error) {
      console.error('发送失败:', error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold mb-4">API管理器和图片组件使用示例</h2>

      {/* API请求示例 */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold mb-3">API请求示例</h3>
        <div className="space-x-4">
          <button
            onClick={handleApiRequest}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            发送GET请求
          </button>
          <button
            onClick={handlePostRequest}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
          >
            发送POST请求
          </button>
        </div>
        <div className="mt-3 text-sm text-gray-600">
          <p>• 自动重试失败的请求（最多3次）</p>
          <p>• 智能去重相同的请求</p>
          <p>• 频率限制（最小间隔1秒）</p>
          <p>• 超时处理（默认10秒）</p>
        </div>
      </div>

      {/* 智能图片组件示例 */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold mb-3">智能图片组件示例</h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* 正常图片 */}
          <div className="text-center">
            <SmartImage
              src="https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop"
              alt="示例图片"
              width={100}
              height={100}
              className="rounded-lg mx-auto"
              fallbackSrc="/placeholder-image.jpg"
            />
            <p className="text-xs text-gray-600 mt-2">正常图片</p>
          </div>

          {/* 失败的图片（会显示重试按钮） */}
          <div className="text-center">
            <SmartImage
              src="https://invalid-url-that-will-fail.com/image.jpg"
              alt="失败图片"
              width={100}
              height={100}
              className="rounded-lg mx-auto"
              fallbackSrc="/placeholder-image.jpg"
            />
            <p className="text-xs text-gray-600 mt-2">失败图片</p>
          </div>

          {/* 头像组件 */}
          <div className="text-center">
            <SmartAvatar
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
              alt="用户头像"
              size={100}
              className="mx-auto"
            />
            <p className="text-xs text-gray-600 mt-2">智能头像</p>
          </div>

          {/* 失败的头像 */}
          <div className="text-center">
            <SmartAvatar
              src="https://invalid-avatar-url.com/avatar.jpg"
              alt="失败头像"
              size={100}
              className="mx-auto"
            />
            <p className="text-xs text-gray-600 mt-2">失败头像</p>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p>• 自动重试失败的图片（最多2次）</p>
          <p>• 智能缓存，避免重复加载</p>
          <p>• 优雅的加载和错误状态</p>
          <p>• 支持fallback图片</p>
        </div>
      </div>

      {/* 请求监控组件 */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold mb-3">请求监控</h3>
        <p className="text-sm text-gray-600 mb-3">
          右上角的监控按钮可以查看当前的API请求和图片加载状态
        </p>
        <RequestMonitor showDetails={true} position="top-right" />
      </div>

      {/* 全局错误提示 */}
      <GlobalErrorToast />
    </div>
  );
}

// 在主应用中使用的示例
export function AppWithRequestManagement({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}

      {/* 添加全局请求监控 */}
      <RequestMonitor position="top-right" />

      {/* 添加全局错误提示 */}
      <GlobalErrorToast />
    </>
  );
}
