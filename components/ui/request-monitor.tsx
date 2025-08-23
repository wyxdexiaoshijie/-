"use client"

import React, { useState, useEffect } from 'react';
import { apiManager } from '@/lib/utils/apiManager';
import { imageManager } from '@/lib/utils/imageManager';
import { X, AlertCircle, CheckCircle, Clock, Image as ImageIcon } from 'lucide-react';

interface RequestMonitorProps {
  showDetails?: boolean;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

export function RequestMonitor({
  showDetails = false,
  position = 'top-right'
}: RequestMonitorProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [apiStatus, setApiStatus] = useState(apiManager.getCacheStatus());
  const [imageStatus, setImageStatus] = useState(imageManager.getCacheStatus());

  // 更新状态
  const updateStatus = () => {
    setApiStatus(apiManager.getCacheStatus());
    setImageStatus(imageManager.getCacheStatus());
  };

  useEffect(() => {
    const interval = setInterval(updateStatus, 2000); // 每2秒更新一次
    return () => clearInterval(interval);
  }, []);

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4'
  };

  if (!showDetails && !isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className={`fixed ${positionClasses[position]} z-50 bg-blue-500 text-white p-2 rounded-full shadow-lg hover:bg-blue-600 transition-colors`}
        title="查看请求状态"
      >
        <Clock className="w-4 h-4" />
      </button>
    );
  }

  return (
    <div className={`fixed ${positionClasses[position]} z-50 bg-white rounded-lg shadow-lg border p-4 min-w-[300px] max-w-[400px]`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">请求监控</h3>
        {!showDetails && (
          <button
            onClick={() => setIsVisible(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* API请求状态 */}
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span className="text-sm font-medium text-gray-700">API请求</span>
        </div>
        <div className="bg-gray-50 rounded p-2 text-xs">
          <div className="flex justify-between">
            <span>缓存数量:</span>
            <span className="font-mono">{apiStatus.size}</span>
          </div>
          <div className="flex justify-between">
            <span>活跃请求:</span>
            <span className="font-mono text-blue-600">{apiStatus.keys.length}</span>
          </div>
        </div>
      </div>

      {/* 图片加载状态 */}
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          <ImageIcon className="w-4 h-4 text-purple-500" />
          <span className="text-sm font-medium text-gray-700">图片加载</span>
        </div>
        <div className="bg-gray-50 rounded p-2 text-xs">
          <div className="flex justify-between">
            <span>总缓存:</span>
            <span className="font-mono">{imageStatus.size}</span>
          </div>
          <div className="flex justify-between">
            <span>已加载:</span>
            <span className="font-mono text-green-600">{imageStatus.loaded}</span>
          </div>
          <div className="flex justify-between">
            <span>加载中:</span>
            <span className="font-mono text-blue-600">{imageStatus.loading}</span>
          </div>
          <div className="flex justify-between">
            <span>失败:</span>
            <span className="font-mono text-red-600">{imageStatus.error}</span>
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex space-x-2">
        <button
          onClick={() => {
            apiManager.clearCache();
            imageManager.clearCache();
            updateStatus();
          }}
          className="flex-1 px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          清理缓存
        </button>
        <button
          onClick={updateStatus}
          className="flex-1 px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          刷新状态
        </button>
      </div>

      {/* 详细信息 */}
      {showDetails && apiStatus.keys.length > 0 && (
        <div className="mt-4 pt-3 border-t">
          <div className="text-xs font-medium text-gray-700 mb-2">活跃请求:</div>
          <div className="max-h-32 overflow-y-auto">
            {apiStatus.keys.map((key, index) => (
              <div key={index} className="text-xs text-gray-600 truncate mb-1">
                {key}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// 全局错误提示组件
export function GlobalErrorToast() {
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      const errorMessage = event.error?.message || event.message || '未知错误';

      // 过滤掉一些不重要的错误
      if (errorMessage.includes('ResizeObserver') ||
          errorMessage.includes('Non-Error promise rejection')) {
        return;
      }

      setErrors(prev => [...prev.slice(-2), errorMessage]); // 最多保留3个错误

      // 5秒后自动清除错误
      setTimeout(() => {
        setErrors(prev => prev.slice(1));
      }, 5000);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', (event) => {
      handleError({
        error: event.reason,
        message: event.reason?.message || '未处理的Promise拒绝',
      } as ErrorEvent);
    });

    return () => {
      window.removeEventListener('error', handleError);
    };
  }, []);

  if (errors.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 space-y-2">
      {errors.map((error, index) => (
        <div
          key={index}
          className="bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 max-w-md"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm truncate">{error}</span>
          <button
            onClick={() => setErrors(prev => prev.filter((_, i) => i !== index))}
            className="text-white hover:text-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
