"use client"

import React from 'react';
import Image from 'next/image';
import { useImage } from '@/lib/hooks/useImage';
import { ImageLoadConfig } from '@/lib/utils/imageManager';

interface SmartImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fallbackSrc?: string;
  placeholder?: React.ReactNode;
  errorPlaceholder?: React.ReactNode;
  showRetryButton?: boolean;
  config?: ImageLoadConfig;
  onLoad?: () => void;
  onError?: (error: Error) => void;
  // Next.js Image props
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  quality?: number;
  style?: React.CSSProperties;
}

export function SmartImage({
  src,
  alt,
  width,
  height,
  className,
  fallbackSrc = '/placeholder-image.jpg',
  placeholder,
  errorPlaceholder,
  showRetryButton = true,
  config = {},
  onLoad,
  onError,
  fill,
  sizes,
  priority,
  quality,
  style,
  ...props
}: SmartImageProps) {
  const { src: loadedSrc, loading, error, retry } = useImage(src, {
    fallbackUrl: fallbackSrc,
    maxRetries: 2,
    timeout: 8000,
    ...config,
    onError: (err) => {
      onError?.(err);
      config.onError?.(err);
    }
  });

  // 加载中状态
  if (loading) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 ${className}`}
        style={{ width, height, ...style }}
      >
        {placeholder || (
          <div className="flex flex-col items-center space-y-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            <span className="text-xs text-gray-500">加载中...</span>
          </div>
        )}
      </div>
    );
  }

  // 错误状态
  if (error && !loadedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gray-100 text-gray-500 ${className}`}
        style={{ width, height, ...style }}
      >
        {errorPlaceholder || (
          <>
            <div className="text-2xl mb-2">🖼️</div>
            <span className="text-xs text-center mb-2">图片加载失败</span>
            {showRetryButton && (
              <button
                onClick={retry}
                className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
              >
                重试
              </button>
            )}
          </>
        )}
      </div>
    );
  }

  // 成功加载
  if (loadedSrc) {
    const imageProps = {
      src: loadedSrc,
      alt,
      className,
      onLoad,
      style,
      quality,
      priority,
      ...props
    };

    if (fill) {
      return (
        <Image
          {...imageProps}
          fill
          sizes={sizes}
        />
      );
    }

    return (
      <Image
        {...imageProps}
        width={width || 0}
        height={height || 0}
        sizes={sizes}
      />
    );
  }

  // 默认状态（不应该到达这里）
  return (
    <div
      className={`flex items-center justify-center bg-gray-100 ${className}`}
      style={{ width, height, ...style }}
    >
      <span className="text-xs text-gray-500">无图片</span>
    </div>
  );
}

// 简化版本，用于头像等小图片
export function SmartAvatar({
  src,
  alt,
  size = 40,
  className = "",
  fallbackSrc = "/default-avatar.jpg",
  ...props
}: {
  src: string;
  alt: string;
  size?: number;
  className?: string;
  fallbackSrc?: string;
} & Omit<SmartImageProps, 'width' | 'height' | 'src' | 'alt'>) {
  return (
    <SmartImage
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`rounded-full ${className}`}
      fallbackSrc={fallbackSrc}
      config={{
        maxRetries: 1,
        timeout: 5000
      }}
      showRetryButton={false}
      placeholder={
        <div className="animate-pulse bg-gray-300 rounded-full w-full h-full"></div>
      }
      errorPlaceholder={
        <div className="bg-gray-300 rounded-full w-full h-full flex items-center justify-center">
          <span className="text-gray-500 text-xs">👤</span>
        </div>
      }
      {...props}
    />
  );
}
