import fs from 'fs'
import path from 'path'
import https from 'https'
import http from 'http'
import { URL } from 'url'

interface DownloadResult {
  success: boolean
  localPath?: string
  error?: string
}

interface MusicDownloadInfo {
  _id: string
  title: string
  artist: string
  url: string
  cover: string
  originalUrl: string
  localPath?: string
  coverLocalPath?: string
}

export class MusicDownloadService {
  private static readonly MUSIC_DIR = path.join(process.cwd(), 'public', 'music')
  private static readonly COVERS_DIR = path.join(process.cwd(), 'public', 'music', 'covers')
  private static readonly MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
  private static readonly TIMEOUT = 30000 // 30秒超时

  // 确保目录存在
  private static ensureDirectories() {
    if (!fs.existsSync(this.MUSIC_DIR)) {
      fs.mkdirSync(this.MUSIC_DIR, { recursive: true })
    }
    if (!fs.existsSync(this.COVERS_DIR)) {
      fs.mkdirSync(this.COVERS_DIR, { recursive: true })
    }
  }

  // 获取文件扩展名
  private static getFileExtension(url: string, contentType?: string): string {
    // 从URL获取扩展名
    const urlPath = new URL(url).pathname
    const urlExt = path.extname(urlPath).toLowerCase()

    if (urlExt && ['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(urlExt)) {
      return urlExt
    }

    // 从Content-Type获取扩展名
    if (contentType) {
      const typeMap: { [key: string]: string } = {
        'audio/mpeg': '.mp3',
        'audio/mp3': '.mp3',
        'audio/wav': '.wav',
        'audio/wave': '.wav',
        'audio/x-wav': '.wav',
        'audio/mp4': '.m4a',
        'audio/m4a': '.m4a',
        'audio/ogg': '.ogg',
        'audio/flac': '.flac',
        'image/jpeg': '.jpg',
        'image/jpg': '.jpg',
        'image/png': '.png',
        'image/webp': '.webp'
      }
      return typeMap[contentType.toLowerCase()] || '.mp3'
    }

    return '.mp3' // 默认扩展名
  }

  // 生成安全的文件名
  private static generateSafeFileName(title: string, artist: string, id: string): string {
    const safeName = `${artist}_${title}_${id}`
      .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')
      .replace(/_+/g, '_')
      .substring(0, 100) // 限制长度
    return safeName
  }

  // 下载文件
  private static downloadFile(url: string, outputPath: string): Promise<DownloadResult> {
    return new Promise((resolve) => {
      try {
        const parsedUrl = new URL(url)
        const client = parsedUrl.protocol === 'https:' ? https : http

        const request = client.get(url, {
          timeout: this.TIMEOUT,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        }, (response) => {
          // 检查响应状态
          if (response.statusCode !== 200) {
            resolve({
              success: false,
              error: `HTTP ${response.statusCode}: ${response.statusMessage}`
            })
            return
          }

          // 检查文件大小
          const contentLength = parseInt(response.headers['content-length'] || '0')
          if (contentLength > this.MAX_FILE_SIZE) {
            resolve({
              success: false,
              error: `文件过大: ${Math.round(contentLength / 1024 / 1024)}MB`
            })
            return
          }

          // 获取正确的文件扩展名
          const contentType = response.headers['content-type']
          const extension = this.getFileExtension(url, contentType)
          const finalPath = outputPath.replace(/\.[^.]*$/, extension)

          const writeStream = fs.createWriteStream(finalPath)
          let downloadedBytes = 0

          response.on('data', (chunk) => {
            downloadedBytes += chunk.length
            if (downloadedBytes > this.MAX_FILE_SIZE) {
              writeStream.destroy()
              fs.unlink(finalPath, () => {})
              resolve({
                success: false,
                error: '下载过程中文件大小超限'
              })
              return
            }
          })

          response.pipe(writeStream)

          writeStream.on('finish', () => {
            resolve({
              success: true,
              localPath: finalPath
            })
          })

          writeStream.on('error', (error) => {
            fs.unlink(finalPath, () => {})
            resolve({
              success: false,
              error: `写入失败: ${error.message}`
            })
          })
        })

        request.on('timeout', () => {
          request.destroy()
          resolve({
            success: false,
            error: '下载超时'
          })
        })

        request.on('error', (error) => {
          resolve({
            success: false,
            error: `请求失败: ${error.message}`
          })
        })

      } catch (error) {
        resolve({
          success: false,
          error: `下载异常: ${error instanceof Error ? error.message : '未知错误'}`
        })
      }
    })
  }

  // 下载单个音乐文件
  static async downloadMusic(musicInfo: MusicDownloadInfo): Promise<MusicDownloadInfo> {
    this.ensureDirectories()

    const safeFileName = this.generateSafeFileName(musicInfo.title, musicInfo.artist, musicInfo._id)
    const musicPath = path.join(this.MUSIC_DIR, `${safeFileName}.mp3`)
    const coverPath = path.join(this.COVERS_DIR, `${safeFileName}.jpg`)

    console.log(`🎵 开始下载音乐: ${musicInfo.title} - ${musicInfo.artist}`)

    // 检查文件是否已存在
    if (fs.existsSync(musicPath)) {
      console.log(`✅ 音乐文件已存在: ${musicInfo.title}`)
      return {
        ...musicInfo,
        localPath: `/music/${path.basename(musicPath)}`,
        coverLocalPath: fs.existsSync(coverPath) ? `/music/covers/${path.basename(coverPath)}` : undefined
      }
    }

    // 下载音乐文件
    const musicResult = await this.downloadFile(musicInfo.url, musicPath)
    if (!musicResult.success) {
      console.error(`❌ 音乐下载失败: ${musicInfo.title} - ${musicResult.error}`)
      return {
        ...musicInfo,
        localPath: undefined
      }
    }

    console.log(`✅ 音乐下载成功: ${musicInfo.title}`)

    // 下载封面图片
    let coverLocalPath: string | undefined
    if (musicInfo.cover && !fs.existsSync(coverPath)) {
      const coverResult = await this.downloadFile(musicInfo.cover, coverPath)
      if (coverResult.success) {
        coverLocalPath = `/music/covers/${path.basename(coverResult.localPath!)}`
        console.log(`✅ 封面下载成功: ${musicInfo.title}`)
      } else {
        console.warn(`⚠️ 封面下载失败: ${musicInfo.title} - ${coverResult.error}`)
      }
    } else if (fs.existsSync(coverPath)) {
      coverLocalPath = `/music/covers/${path.basename(coverPath)}`
    }

    return {
      ...musicInfo,
      localPath: `/music/${path.basename(musicResult.localPath!)}`,
      coverLocalPath
    }
  }

  // 批量下载音乐
  static async downloadMusicBatch(musicList: MusicDownloadInfo[], concurrency = 3): Promise<MusicDownloadInfo[]> {
    console.log(`🎵 开始批量下载 ${musicList.length} 首音乐，并发数: ${concurrency}`)

    const results: MusicDownloadInfo[] = []

    // 分批处理，控制并发数
    for (let i = 0; i < musicList.length; i += concurrency) {
      const batch = musicList.slice(i, i + concurrency)
      const batchPromises = batch.map(music => this.downloadMusic(music))
      const batchResults = await Promise.all(batchPromises)
      results.push(...batchResults)

      // 显示进度
      console.log(`📊 下载进度: ${Math.min(i + concurrency, musicList.length)}/${musicList.length}`)
    }

    const successCount = results.filter(r => r.localPath).length
    console.log(`🎉 批量下载完成: ${successCount}/${musicList.length} 成功`)

    return results
  }

  // 清理无效的本地文件
  static async cleanupInvalidFiles(): Promise<void> {
    this.ensureDirectories()

    const musicFiles = fs.readdirSync(this.MUSIC_DIR).filter(file =>
      ['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(path.extname(file).toLowerCase())
    )

    const coverFiles = fs.readdirSync(this.COVERS_DIR).filter(file =>
      ['.jpg', '.jpeg', '.png', '.webp'].includes(path.extname(file).toLowerCase())
    )

    console.log(`🧹 开始清理，发现 ${musicFiles.length} 个音乐文件，${coverFiles.length} 个封面文件`)

    // 检查并删除损坏的音乐文件（小于1KB的文件可能是损坏的）
    let cleanedCount = 0
    for (const file of musicFiles) {
      const filePath = path.join(this.MUSIC_DIR, file)
      const stats = fs.statSync(filePath)
      if (stats.size < 1024) { // 小于1KB
        fs.unlinkSync(filePath)
        cleanedCount++
        console.log(`🗑️ 删除损坏文件: ${file}`)
      }
    }

    console.log(`✅ 清理完成，删除了 ${cleanedCount} 个损坏文件`)
  }

  // 获取本地音乐文件列表
  static getLocalMusicFiles(): Array<{ fileName: string, filePath: string, size: number }> {
    this.ensureDirectories()

    const musicFiles = fs.readdirSync(this.MUSIC_DIR)
      .filter(file => ['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(path.extname(file).toLowerCase()))
      .map(file => {
        const filePath = path.join(this.MUSIC_DIR, file)
        const stats = fs.statSync(filePath)
        return {
          fileName: file,
          filePath: `/music/${file}`,
          size: stats.size
        }
      })

    return musicFiles
  }

  // 获取存储统计信息
  static getStorageStats(): { totalFiles: number, totalSize: number, totalSizeMB: number } {
    const localFiles = this.getLocalMusicFiles()
    const totalSize = localFiles.reduce((sum, file) => sum + file.size, 0)

    return {
      totalFiles: localFiles.length,
      totalSize,
      totalSizeMB: Math.round(totalSize / 1024 / 1024 * 100) / 100
    }
  }
}
