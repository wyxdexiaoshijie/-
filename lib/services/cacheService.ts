interface CacheItem<T> {
  data: T
  timestamp: number
  expiry: number
}

interface ContentPageCache {
  music: any[]
  videos: any[]
  sleepMasters: any[]
}

class CacheService {
  private cache = new Map<string, CacheItem<any>>()
  private readonly DEFAULT_CACHE_DURATION = 60 * 1000 // 1分钟

  /**
   * 设置缓存
   * @param key 缓存键
   * @param data 缓存数据
   * @param duration 缓存时长（毫秒），默认1分钟
   */
  set<T>(key: string, data: T, duration: number = this.DEFAULT_CACHE_DURATION): void {
    const now = Date.now()
    const cacheItem: CacheItem<T> = {
      data,
      timestamp: now,
      expiry: now + duration
    }
    this.cache.set(key, cacheItem)
  }

  /**
   * 获取缓存
   * @param key 缓存键
   * @returns 缓存数据或null
   */
  get<T>(key: string): T | null {
    const cacheItem = this.cache.get(key)

    if (!cacheItem) {
      return null
    }

    const now = Date.now()

    // 检查是否过期
    if (now > cacheItem.expiry) {
      this.cache.delete(key)
      return null
    }

    return cacheItem.data as T
  }

  /**
   * 检查缓存是否存在且未过期
   * @param key 缓存键
   * @returns 是否有效
   */
  has(key: string): boolean {
    const cacheItem = this.cache.get(key)

    if (!cacheItem) {
      return false
    }

    const now = Date.now()

    if (now > cacheItem.expiry) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  /**
   * 删除缓存
   * @param key 缓存键
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * 获取缓存剩余时间（秒）
   * @param key 缓存键
   * @returns 剩余时间（秒）或-1（不存在或已过期）
   */
  getRemainingTime(key: string): number {
    const cacheItem = this.cache.get(key)

    if (!cacheItem) {
      return -1
    }

    const now = Date.now()

    if (now > cacheItem.expiry) {
      this.cache.delete(key)
      return -1
    }

    return Math.ceil((cacheItem.expiry - now) / 1000)
  }

  /**
   * 清理过期缓存
   */
  cleanup(): void {
    const now = Date.now()

    for (const [key, cacheItem] of this.cache.entries()) {
      if (now > cacheItem.expiry) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): { total: number; expired: number; active: number } {
    const now = Date.now()
    let expired = 0
    let active = 0

    for (const cacheItem of this.cache.values()) {
      if (now > cacheItem.expiry) {
        expired++
      } else {
        active++
      }
    }

    return {
      total: this.cache.size,
      expired,
      active
    }
  }
}

// 创建全局缓存实例
export const globalCache = new CacheService()

// 内容页专用缓存键
export const CONTENT_CACHE_KEYS = {
  MUSIC: 'content_page_music',
  VIDEOS: 'content_page_videos',
  SLEEP_MASTERS: 'content_page_sleep_masters',
  ALL_CONTENT: 'content_page_all_data'
} as const

// 内容页缓存管理器
export class ContentPageCacheManager {
  private static readonly CACHE_DURATION = 60 * 1000 // 1分钟

  /**
   * 获取内容页所有缓存数据
   */
  static getAllCachedData(): ContentPageCache | null {
    return globalCache.get<ContentPageCache>(CONTENT_CACHE_KEYS.ALL_CONTENT)
  }

  /**
   * 设置内容页所有缓存数据
   */
  static setAllCachedData(data: ContentPageCache): void {
    globalCache.set(CONTENT_CACHE_KEYS.ALL_CONTENT, data, this.CACHE_DURATION)

    // 同时设置单独的缓存
    globalCache.set(CONTENT_CACHE_KEYS.MUSIC, data.music, this.CACHE_DURATION)
    globalCache.set(CONTENT_CACHE_KEYS.VIDEOS, data.videos, this.CACHE_DURATION)
    globalCache.set(CONTENT_CACHE_KEYS.SLEEP_MASTERS, data.sleepMasters, this.CACHE_DURATION)
  }

  /**
   * 获取音乐缓存
   */
  static getMusicCache(): any[] | null {
    return globalCache.get<any[]>(CONTENT_CACHE_KEYS.MUSIC)
  }

  /**
   * 设置音乐缓存
   */
  static setMusicCache(music: any[]): void {
    globalCache.set(CONTENT_CACHE_KEYS.MUSIC, music, this.CACHE_DURATION)
  }

  /**
   * 获取视频缓存
   */
  static getVideosCache(): any[] | null {
    return globalCache.get<any[]>(CONTENT_CACHE_KEYS.VIDEOS)
  }

  /**
   * 设置视频缓存
   */
  static setVideosCache(videos: any[]): void {
    globalCache.set(CONTENT_CACHE_KEYS.VIDEOS, videos, this.CACHE_DURATION)
  }

  /**
   * 获取助眠师缓存
   */
  static getSleepMastersCache(): any[] | null {
    return globalCache.get<any[]>(CONTENT_CACHE_KEYS.SLEEP_MASTERS)
  }

  /**
   * 设置助眠师缓存
   */
  static setSleepMastersCache(sleepMasters: any[]): void {
    globalCache.set(CONTENT_CACHE_KEYS.SLEEP_MASTERS, sleepMasters, this.CACHE_DURATION)
  }

  /**
   * 检查是否有有效缓存
   */
  static hasValidCache(): boolean {
    return globalCache.has(CONTENT_CACHE_KEYS.ALL_CONTENT)
  }

  /**
   * 获取缓存剩余时间
   */
  static getCacheRemainingTime(): number {
    return globalCache.getRemainingTime(CONTENT_CACHE_KEYS.ALL_CONTENT)
  }

  /**
   * 清除内容页缓存
   */
  static clearCache(): void {
    globalCache.delete(CONTENT_CACHE_KEYS.ALL_CONTENT)
    globalCache.delete(CONTENT_CACHE_KEYS.MUSIC)
    globalCache.delete(CONTENT_CACHE_KEYS.VIDEOS)
    globalCache.delete(CONTENT_CACHE_KEYS.SLEEP_MASTERS)
  }

  /**
   * 强制刷新缓存
   */
  static async refreshCache(): Promise<ContentPageCache | null> {
    this.clearCache()
    // 这里可以触发重新获取数据的逻辑
    return null
  }
}

// 定期清理过期缓存（每5分钟执行一次）
if (typeof window !== 'undefined') {
  setInterval(() => {
    globalCache.cleanup()
  }, 5 * 60 * 1000)
}

export default CacheService
