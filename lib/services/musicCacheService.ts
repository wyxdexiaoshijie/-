import { globalCache } from './cacheService'

interface MusicData {
  _id: string
  title: string
  artist: string
  duration: string
  cover: string
  url: string
  category: string
  playCount?: number
  createdAt?: string
  updatedAt?: string
  isLocal?: boolean // 标识是否为本地文件
  localPath?: string // 本地文件路径
}

interface MusicAPIResponse {
  code: number
  data: {
    name: string
    artistsname: string
    picurl: string
    url: string
  }
}

export class MusicCacheService {
  private static readonly CACHE_DURATION = 60 * 1000 // 1分钟缓存
  private static readonly API_BASE_URL = 'https://api.uomg.com/api/rand.music'

  // 音乐分类
  private static readonly MUSIC_CATEGORIES = ['热歌榜', '新歌榜', '飙升榜', '抖音榜']

  /**
   * 获取缓存的音乐数据
   */
  static getCachedMusic(): MusicData[] | null {
    return globalCache.get<MusicData[]>('music_api_data')
  }

  /**
   * 设置音乐数据缓存
   */
  static setCachedMusic(musicData: MusicData[]): void {
    globalCache.set('music_api_data', musicData, this.CACHE_DURATION)
    console.log(`🎵 音乐数据已缓存，缓存时长: ${this.CACHE_DURATION / 1000}秒`)
  }

  /**
   * 检查是否有有效的音乐缓存
   */
  static hasValidMusicCache(): boolean {
    return globalCache.has('music_api_data')
  }

  /**
   * 获取音乐缓存剩余时间
   */
  static getMusicCacheRemainingTime(): number {
    return globalCache.getRemainingTime('music_api_data')
  }

  /**
   * 清除音乐缓存
   */
  static clearMusicCache(): void {
    globalCache.delete('music_api_data')
    console.log('🗑️ 音乐缓存已清除')
  }


  /**
   * 从API获取单首音乐
   */
  private static async fetchSingleMusic(category: string, retryCount = 0): Promise<MusicData | null> {
    const maxRetries = 2

    try {
      console.log(`🎵 正在请求${category}音乐...`)

      // 手动超时处理
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), 8000)
      )

      const fetchPromise = fetch(
        `${this.API_BASE_URL}?sort=${encodeURIComponent(category)}&format=json`,
        {
          method: 'GET',
          redirect: 'follow', // 明确支持重定向
          credentials: 'omit' // 不发送cookies避免CORS问题
        }
      )

      const response = await Promise.race([fetchPromise, timeoutPromise]) as Response

      console.log(`📡 ${category}音乐请求响应: ${response.status} ${response.statusText}`)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data: MusicAPIResponse = await response.json()
      console.log(`✅ ${category}音乐数据获取成功:`, data.data?.name || '未知歌曲')

      if (data.code === 1 && data.data) {
        return {
          _id: `music_${category}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          title: data.data.name || '未知歌曲',
          artist: data.data.artistsname || '网易云音乐',
          duration: '3:30', // 默认时长
          cover: data.data.picurl || 'http://music.163.com/song/media/outer/url?id=158655',
          url: data.data.url || 'http://music.163.com/song/media/outer/url?id=158655',
          category: category,
          playCount: Math.floor(Math.random() * 100000),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      }

      return null
    } catch (error) {
      console.warn(`⚠️ 获取${category}音乐失败:`, error)

      // 重试机制
      if (retryCount < maxRetries) {
        console.log(`🔄 重试获取${category}音乐 (${retryCount + 1}/${maxRetries})`)
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)))
        return this.fetchSingleMusic(category, retryCount + 1)
      }

      // 返回默认音乐数据
      return {
        _id: `default_music_${category}_${Date.now()}`,
        title: `${category}推荐歌曲`,
        artist: '网易云音乐',
        duration: '3:30',
        cover: 'http:\/\/music.163.com\/song\/media\/outer\/url?id=862101001.mp3',
        url: 'http:\/\/music.163.com\/song\/media\/outer\/url?id=862101001.mp3', // 空URL，使用模拟播放
        category: category,
        playCount: Math.floor(Math.random() * 100000),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    }
  }

  /**
   * 获取音乐数据（优先使用缓存）
   */
  static async getMusicData(): Promise<MusicData[]> {
    // 检查缓存
    const cachedMusic = this.getCachedMusic()
    if (cachedMusic && cachedMusic.length > 0) {
      const remainingTime = this.getMusicCacheRemainingTime()
      console.log(`🎵 使用缓存的音乐数据，剩余时间: ${remainingTime}秒`)
      return cachedMusic
    }

    console.log('🔄 缓存已过期或不存在，正在获取新的音乐数据...')

    // 获取新数据
    const musicList: MusicData[] = []
    const fetchPromises: Promise<void>[] = []

    // 并发请求所有分类的音乐，但限制并发数
    for (let i = 0; i < this.MUSIC_CATEGORIES.length; i++) {
      const category = this.MUSIC_CATEGORIES[i]

      const fetchPromise = (async () => {
        // 添加延迟避免请求过快
        if (i > 0) {
          await new Promise(resolve => setTimeout(resolve, 300 * i))
        }

        const music = await this.fetchSingleMusic(category)
        if (music) {
          musicList.push(music)
        }
      })()

      fetchPromises.push(fetchPromise)
    }

    // 等待所有请求完成
    await Promise.allSettled(fetchPromises)

    // 如果没有获取到任何音乐，使用默认数据
    if (musicList.length === 0) {
      console.warn('⚠️ 未能获取任何音乐数据，使用默认数据')
      const defaultMusic = this.getDefaultMusicData()
      this.setCachedMusic(defaultMusic)
      return defaultMusic
    }

    // 按分类顺序排序
    musicList.sort((a, b) => {
      const aIndex = this.MUSIC_CATEGORIES.indexOf(a.category)
      const bIndex = this.MUSIC_CATEGORIES.indexOf(b.category)
      return aIndex - bIndex
    })

    console.log(`✅ 成功获取 ${musicList.length} 首音乐`)

    // 缓存数据
    this.setCachedMusic(musicList)

    return musicList
  }

  /**
   * 获取默认音乐数据（当API不可用时使用）
   */
  private static getDefaultMusicData(): MusicData[] {
    return this.MUSIC_CATEGORIES.map((category, index) => ({
      _id: `default_music_${index}_${Date.now()}`,
      title: `${category}精选歌曲`,
      artist: '网易云音乐',
      duration: '3:30',
      cover: '/placeholder.svg?height=60&width=60&text=音乐',
      url: '', // 空URL，使用模拟播放
      category: category,
      playCount: Math.floor(Math.random() * 100000),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }))
  }

  /**
   * 强制刷新音乐数据
   */
  static async refreshMusicData(): Promise<MusicData[]> {
    console.log('🔄 强制刷新音乐数据...')
    this.clearMusicCache()
    return await this.getMusicData()
  }

  /**
   * 获取特定分类的音乐
   */
  static async getMusicByCategory(category: string): Promise<MusicData | null> {
    const cacheKey = `music_category_${category}`

    // 检查分类缓存
    const cachedMusic = globalCache.get<MusicData>(cacheKey)
    if (cachedMusic) {
      console.log(`🎵 使用缓存的${category}音乐`)
      return cachedMusic
    }

    // 获取新数据
    const music = await this.fetchSingleMusic(category)
    if (music) {
      globalCache.set(cacheKey, music, this.CACHE_DURATION)
    }

    return music
  }

  /**
   * 预加载音乐数据
   */
  static async preloadMusicData(): Promise<void> {
    if (!this.hasValidMusicCache()) {
      console.log('🚀 预加载音乐数据...')
      await this.getMusicData()
    }
  }

  /**
   * 获取缓存统计信息
   */
  static getCacheStats(): {
    hasCache: boolean
    remainingTime: number
    cacheSize: number
  } {
    const hasCache = this.hasValidMusicCache()
    const remainingTime = this.getMusicCacheRemainingTime()
    const cachedMusic = this.getCachedMusic()

    return {
      hasCache,
      remainingTime,
      cacheSize: cachedMusic?.length || 0
    }
  }
}

export default MusicCacheService
