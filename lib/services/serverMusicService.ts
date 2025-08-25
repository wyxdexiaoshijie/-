import fs from 'fs'
import path from 'path'
import { MusicCacheService } from './musicCacheService'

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
  isLocal?: boolean
  localPath?: string
}

export class ServerMusicService {
  private static readonly MUSIC_DIR = path.join(process.cwd(), 'public', 'music')
  private static readonly COVERS_DIR = path.join(process.cwd(), 'public', 'music', 'covers')

  /**
   * 获取本地音乐文件列表
   */
  static getLocalMusicFiles(): MusicData[] {
    try {
      if (!fs.existsSync(this.MUSIC_DIR)) {
        return []
      }

      const musicFiles = fs.readdirSync(this.MUSIC_DIR)
        .filter(file => ['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(path.extname(file).toLowerCase()))

      const localMusic: MusicData[] = musicFiles.map((file, index) => {
        const filePath = path.join(this.MUSIC_DIR, file)
        const stats = fs.statSync(filePath)

        // 尝试从文件名解析信息 (格式: artist_title_id.ext)
        const nameWithoutExt = path.parse(file).name
        const parts = nameWithoutExt.split('_')

        let artist = '本地音乐'
        let title = nameWithoutExt
        let id = `local_${index}_${Date.now()}`

        if (parts.length >= 3) {
          artist = parts[0] || '本地音乐'
          title = parts.slice(1, -1).join('_') || file
          id = parts[parts.length - 1] || `local_${index}_${Date.now()}`
        } else if (parts.length === 2) {
          artist = parts[0] || '本地音乐'
          title = parts[1] || file
        }

        // 查找对应的封面文件
        const coverFileName = `${nameWithoutExt}.jpg`
        const coverPath = path.join(this.COVERS_DIR, coverFileName)
        const hasCover = fs.existsSync(coverPath)

        return {
          _id: `local_${id}`,
          title: title,
          artist: artist,
          duration: '3:30', // 默认时长，实际播放时会获取真实时长
          cover: hasCover ? `/music/covers/${coverFileName}` : '/placeholder.svg?height=60&width=60&text=音乐',
          url: `/music/${file}`,
          category: '本地音乐',
          playCount: 0,
          createdAt: new Date(stats.ctime).toISOString(),
          updatedAt: new Date(stats.mtime).toISOString(),
          isLocal: true,
          localPath: `/music/${file}`
        }
      })

      console.log(`📁 发现 ${localMusic.length} 个本地音乐文件`)
      return localMusic

    } catch (error) {
      console.error('读取本地音乐文件失败:', error)
      return []
    }
  }

  /**
   * 合并本地音乐和远程音乐
   */
  static mergeLocalAndRemoteMusic(localMusic: MusicData[], remoteMusic: MusicData[]): MusicData[] {
    // 本地音乐优先，然后是远程音乐
    const mergedMusic = [...localMusic, ...remoteMusic]

    console.log(`🎵 合并音乐: ${localMusic.length} 本地 + ${remoteMusic.length} 远程 = ${mergedMusic.length} 总计`)

    return mergedMusic
  }

  /**
   * 获取音乐数据（优先使用本地文件）
   */
  static async getMusicData(): Promise<MusicData[]> {
    // 首先获取本地音乐文件
    const localMusic = this.getLocalMusicFiles()

    // 如果有本地音乐文件，优先使用本地音乐
    if (localMusic.length > 0) {
      console.log(`🎵 优先使用 ${localMusic.length} 个本地音乐文件`)

      // 异步获取远程音乐作为补充，但不等待
      this.fetchRemoteMusicInBackground()
      return localMusic
    }

    // 如果没有本地音乐，使用远程音乐
    console.log('📁 未发现本地音乐文件，使用远程音乐源')
    return await MusicCacheService.getMusicData()
  }

  /**
   * 后台异步获取远程音乐（不阻塞主流程）
   */
  private static async fetchRemoteMusicInBackground(): Promise<void> {
    try {
      console.log('🔄 后台获取远程音乐数据...')
      await MusicCacheService.getMusicData()
      console.log(`✅ 后台获取远程音乐完成`)
    } catch (error) {
      console.warn('⚠️ 后台获取远程音乐失败:', error)
    }
  }

  /**
   * 获取完整的音乐数据（本地+远程）
   */
  static async getFullMusicData(): Promise<MusicData[]> {
    const localMusic = this.getLocalMusicFiles()
    const remoteMusic = await MusicCacheService.getMusicData()

    return this.mergeLocalAndRemoteMusic(localMusic, remoteMusic)
  }

  /**
   * 检查目录是否存在
   */
  static ensureDirectories(): void {
    if (!fs.existsSync(this.MUSIC_DIR)) {
      fs.mkdirSync(this.MUSIC_DIR, { recursive: true })
    }
    if (!fs.existsSync(this.COVERS_DIR)) {
      fs.mkdirSync(this.COVERS_DIR, { recursive: true })
    }
  }

  /**
   * 获取存储统计信息
   */
  static getStorageStats(): { totalFiles: number, totalSize: number, totalSizeMB: number } {
    try {
      if (!fs.existsSync(this.MUSIC_DIR)) {
        return { totalFiles: 0, totalSize: 0, totalSizeMB: 0 }
      }

      const musicFiles = fs.readdirSync(this.MUSIC_DIR)
        .filter(file => ['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(path.extname(file).toLowerCase()))

      let totalSize = 0
      for (const file of musicFiles) {
        const filePath = path.join(this.MUSIC_DIR, file)
        const stats = fs.statSync(filePath)
        totalSize += stats.size
      }

      return {
        totalFiles: musicFiles.length,
        totalSize,
        totalSizeMB: Math.round(totalSize / 1024 / 1024 * 100) / 100
      }
    } catch (error) {
      console.error('获取存储统计失败:', error)
      return { totalFiles: 0, totalSize: 0, totalSizeMB: 0 }
    }
  }

  /**
   * 获取本地文件详情
   */
  static getLocalFileDetails(): Array<{ fileName: string, filePath: string, size: number, sizeMB: number }> {
    try {
      if (!fs.existsSync(this.MUSIC_DIR)) {
        return []
      }

      const musicFiles = fs.readdirSync(this.MUSIC_DIR)
        .filter(file => ['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(path.extname(file).toLowerCase()))

      return musicFiles.map(file => {
        const filePath = path.join(this.MUSIC_DIR, file)
        const stats = fs.statSync(filePath)
        return {
          fileName: file,
          filePath: `/music/${file}`,
          size: stats.size,
          sizeMB: Math.round(stats.size / 1024 / 1024 * 100) / 100
        }
      })
    } catch (error) {
      console.error('获取本地文件详情失败:', error)
      return []
    }
  }
}
