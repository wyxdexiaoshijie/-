// 统一API请求管理器
// 包含重试限制、错误处理、请求去重、频率限制等功能

interface RequestConfig {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
  retryCondition?: (error: any) => boolean;
  onRetry?: (attempt: number, error: any) => void;
  dedupe?: boolean; // 是否去重相同请求
}

interface RequestCacheItem {
  promise: Promise<any>;
  timestamp: number;
  retryCount: number;
}

class APIManager {
  private requestCache = new Map<string, RequestCacheItem>();
  private rateLimitMap = new Map<string, number>();

  // 默认配置
  private defaultConfig: Required<RequestConfig> = {
    maxRetries: 3,
    retryDelay: 1000,
    timeout: 10000,
    retryCondition: (error: any) => {
      // 默认重试条件：网络错误、5xx错误、超时
      if (error.name === 'AbortError' || error.name === 'TimeoutError') return true;
      if (error.status >= 500) return true;
      if (error.message?.includes('fetch')) return true;
      return false;
    },
    onRetry: () => {},
    dedupe: true
  };

  // 生成请求缓存键
  private getCacheKey(url: string, options: RequestInit): string {
    const method = options.method || 'GET';
    const body = options.body ? JSON.stringify(options.body) : '';
    return `${method}:${url}:${body}`;
  }

  // 清理过期的缓存
  private cleanExpiredCache(): void {
    const now = Date.now();
    const expireTime = 30000; // 30秒过期

    for (const [key, item] of this.requestCache.entries()) {
      if (now - item.timestamp > expireTime) {
        this.requestCache.delete(key);
      }
    }
  }

  // 检查频率限制
  private checkRateLimit(url: string): boolean {
    const now = Date.now();
    const lastRequest = this.rateLimitMap.get(url);
    const minInterval = 1000; // 最小间隔1秒

    if (lastRequest && now - lastRequest < minInterval) {
      return false;
    }

    this.rateLimitMap.set(url, now);
    return true;
  }

  // 创建带超时的fetch
  private createTimeoutFetch(url: string, options: RequestInit, timeout: number): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    return fetch(url, {
      ...options,
      signal: controller.signal
    }).finally(() => {
      clearTimeout(timeoutId);
    });
  }

  // 执行单次请求
  private async executeRequest(url: string, options: RequestInit, config: Required<RequestConfig>): Promise<any> {
    try {
      const response = await this.createTimeoutFetch(url, options, config.timeout);

      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
        (error as any).status = response.status;
        (error as any).response = response;
        throw error;
      }

      // 尝试解析JSON，如果失败则返回text
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else {
        return await response.text();
      }
    } catch (error: any) {
      // 统一错误处理
      if (error.name === 'AbortError') {
        const timeoutError = new Error('请求超时');
        timeoutError.name = 'TimeoutError';
        throw timeoutError;
      }
      throw error;
    }
  }

  // 主要的请求方法
  async request<T = any>(url: string, options: RequestInit = {}, config: RequestConfig = {}): Promise<T> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const cacheKey = this.getCacheKey(url, options);

    // 清理过期缓存
    this.cleanExpiredCache();

    // 检查是否需要去重
    if (finalConfig.dedupe && this.requestCache.has(cacheKey)) {
      const cached = this.requestCache.get(cacheKey)!;
      console.log(`🔄 使用缓存请求: ${url}`);
      return cached.promise;
    }

    // 检查频率限制
    if (!this.checkRateLimit(url)) {
      throw new Error('请求频率过高，请稍后再试');
    }

    // 创建请求Promise
    const requestPromise = this.executeWithRetry<T>(url, options, finalConfig);

    // 缓存请求
    if (finalConfig.dedupe) {
      this.requestCache.set(cacheKey, {
        promise: requestPromise,
        timestamp: Date.now(),
        retryCount: 0
      });

      // 请求完成后清理缓存
      requestPromise.finally(() => {
        setTimeout(() => {
          this.requestCache.delete(cacheKey);
        }, 5000); // 5秒后清理
      });
    }

    return requestPromise;
  }

  // 带重试的请求执行
  private async executeWithRetry<T>(url: string, options: RequestInit, config: Required<RequestConfig>): Promise<T> {
    let lastError: any;

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        console.log(`📡 API请求 (尝试 ${attempt + 1}/${config.maxRetries + 1}): ${url}`);
        const result = await this.executeRequest(url, options, config);

        if (attempt > 0) {
          console.log(`✅ 重试成功: ${url}`);
        }

        return result;
      } catch (error: any) {
        lastError = error;

        // 检查是否应该重试
        if (attempt < config.maxRetries && config.retryCondition(error)) {
          const delay = config.retryDelay * Math.pow(2, attempt); // 指数退避
          console.warn(`⚠️ 请求失败，${delay}ms后重试 (${attempt + 1}/${config.maxRetries}): ${error.message}`);

          config.onRetry(attempt + 1, error);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }

        // 不重试的情况
        console.error(`❌ 请求最终失败: ${url}`, error.message);
        break;
      }
    }

    throw lastError;
  }

  // 便捷方法
  async get<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, { method: 'GET' }, config);
  }

  async post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: data ? JSON.stringify(data) : undefined,
    }, config);
  }

  async put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: data ? JSON.stringify(data) : undefined,
    }, config);
  }

  async delete<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, { method: 'DELETE' }, config);
  }

  // 清理所有缓存
  clearCache(): void {
    this.requestCache.clear();
    this.rateLimitMap.clear();
  }

  // 获取缓存状态
  getCacheStatus(): { size: number; keys: string[] } {
    return {
      size: this.requestCache.size,
      keys: Array.from(this.requestCache.keys())
    };
  }
}

// 创建全局实例
export const apiManager = new APIManager();

// 导出类型
export type { RequestConfig };
export default apiManager;
