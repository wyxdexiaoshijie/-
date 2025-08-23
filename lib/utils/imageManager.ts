// 图片加载管理器
// 处理外部图片请求的重试限制、缓存和错误处理

interface ImageLoadConfig {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
  fallbackUrl?: string;
  onError?: (error: Error) => void;
}

interface ImageCacheItem {
  url: string;
  status: 'loading' | 'loaded' | 'error';
  timestamp: number;
  retryCount: number;
  element?: HTMLImageElement;
}

class ImageManager {
  private cache = new Map<string, ImageCacheItem>();
  private loadingPromises = new Map<string, Promise<string>>();

  // 默认配置
  private defaultConfig: Required<Omit<ImageLoadConfig, 'fallbackUrl' | 'onError'>> = {
    maxRetries: 2, // 最多重试2次
    retryDelay: 1000,
    timeout: 8000
  };

  // 清理过期缓存
  private cleanExpiredCache(): void {
    const now = Date.now();
    const expireTime = 300000; // 5分钟过期

    for (const [url, item] of this.cache.entries()) {
      if (now - item.timestamp > expireTime) {
        this.cache.delete(url);
      }
    }
  }

  // 创建带超时的图片加载
  private createTimeoutImageLoad(url: string, timeout: number): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const timeoutId = setTimeout(() => {
        reject(new Error(`图片加载超时: ${url}`));
      }, timeout);

      img.onload = () => {
        clearTimeout(timeoutId);
        resolve(img);
      };

      img.onerror = () => {
        clearTimeout(timeoutId);
        reject(new Error(`图片加载失败: ${url}`));
      };

      // 设置跨域属性
      img.crossOrigin = 'anonymous';
      img.src = url;
    });
  }

  // 执行单次图片加载
  private async executeImageLoad(url: string, config: Required<Omit<ImageLoadConfig, 'fallbackUrl' | 'onError'>>): Promise<HTMLImageElement> {
    try {
      const img = await this.createTimeoutImageLoad(url, config.timeout);
      return img;
    } catch (error) {
      throw error;
    }
  }

  // 带重试的图片加载
  private async loadImageWithRetry(url: string, config: ImageLoadConfig): Promise<string> {
    const finalConfig = { ...this.defaultConfig, ...config };
    let lastError: Error;

    for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
      try {
        console.log(`🖼️ 加载图片 (尝试 ${attempt + 1}/${finalConfig.maxRetries + 1}): ${url}`);

        const img = await this.executeImageLoad(url, finalConfig);

        // 更新缓存
        this.cache.set(url, {
          url,
          status: 'loaded',
          timestamp: Date.now(),
          retryCount: attempt,
          element: img
        });

        if (attempt > 0) {
          console.log(`✅ 图片重试加载成功: ${url}`);
        }

        return url;
      } catch (error: any) {
        lastError = error;

        // 更新缓存状态
        this.cache.set(url, {
          url,
          status: 'error',
          timestamp: Date.now(),
          retryCount: attempt + 1
        });

        // 检查是否应该重试
        if (attempt < finalConfig.maxRetries) {
          const delay = finalConfig.retryDelay * Math.pow(2, attempt);
          console.warn(`⚠️ 图片加载失败，${delay}ms后重试 (${attempt + 1}/${finalConfig.maxRetries}): ${error.message}`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }

        console.error(`❌ 图片加载最终失败: ${url}`, error.message);
        break;
      }
    }

    // 如果有fallback URL，尝试加载fallback
    if (config.fallbackUrl && config.fallbackUrl !== url) {
      console.log(`🔄 尝试加载备用图片: ${config.fallbackUrl}`);
      try {
        return await this.loadImageWithRetry(config.fallbackUrl, {
          ...config,
          fallbackUrl: undefined, // 避免无限递归
          maxRetries: 1 // 备用图片只重试1次
        });
      } catch (fallbackError) {
        console.error('备用图片也加载失败:', fallbackError);
      }
    }

    // 调用错误回调
    if (config.onError) {
      config.onError(lastError!);
    }

    throw lastError!;
  }

  // 主要的图片加载方法
  async loadImage(url: string, config: ImageLoadConfig = {}): Promise<string> {
    // 清理过期缓存
    this.cleanExpiredCache();

    // 检查缓存
    const cached = this.cache.get(url);
    if (cached) {
      if (cached.status === 'loaded') {
        console.log(`🔄 使用缓存图片: ${url}`);
        return url;
      } else if (cached.status === 'error' && cached.retryCount >= (config.maxRetries || this.defaultConfig.maxRetries)) {
        throw new Error(`图片加载失败（已达到最大重试次数）: ${url}`);
      }
    }

    // 检查是否正在加载
    if (this.loadingPromises.has(url)) {
      console.log(`⏳ 等待图片加载完成: ${url}`);
      return this.loadingPromises.get(url)!;
    }

    // 开始加载
    const loadingPromise = this.loadImageWithRetry(url, config);
    this.loadingPromises.set(url, loadingPromise);

    // 加载完成后清理Promise缓存
    loadingPromise.finally(() => {
      this.loadingPromises.delete(url);
    });

    return loadingPromise;
  }

  // 预加载图片
  async preloadImage(url: string, config: ImageLoadConfig = {}): Promise<void> {
    try {
      await this.loadImage(url, config);
    } catch (error) {
      console.warn('图片预加载失败:', error);
    }
  }

  // 批量预加载图片
  async preloadImages(urls: string[], config: ImageLoadConfig = {}): Promise<void> {
    const promises = urls.map(url => this.preloadImage(url, config));
    await Promise.allSettled(promises);
  }

  // 检查图片是否已缓存
  isImageCached(url: string): boolean {
    const cached = this.cache.get(url);
    return cached?.status === 'loaded' || false;
  }

  // 获取缓存状态
  getCacheStatus(): { size: number; loaded: number; error: number; loading: number } {
    let loaded = 0, error = 0, loading = 0;

    for (const item of this.cache.values()) {
      switch (item.status) {
        case 'loaded': loaded++; break;
        case 'error': error++; break;
        case 'loading': loading++; break;
      }
    }

    return {
      size: this.cache.size,
      loaded,
      error,
      loading: loading + this.loadingPromises.size
    };
  }

  // 清理缓存
  clearCache(): void {
    this.cache.clear();
    this.loadingPromises.clear();
  }

  // 移除特定图片的缓存
  removeFromCache(url: string): void {
    this.cache.delete(url);
    this.loadingPromises.delete(url);
  }
}

// 创建全局实例
export const imageManager = new ImageManager();

// 导出类型
export type { ImageLoadConfig };
export default imageManager;
