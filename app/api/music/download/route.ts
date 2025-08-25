import { NextRequest, NextResponse } from 'next/server'
import { MusicDownloadService } from '@/lib/services/musicDownloadService'
import { MusicCacheService } from '@/lib/services/musicCacheService'
import { ServerMusicService } from '@/lib/services/serverMusicService'

// POST /api/music/download - 下载音乐到本地
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, musicIds, concurrency = 3 } = body

    if (action === 'download-all') {
      // 获取所有音乐数据
      const musicList = await MusicCacheService.getMusicData()

      // 转换为下载格式
      const downloadList = musicList.map(music => ({
        _id: music._id || music.id || `music_${Date.now()}_${Math.random()}`,
        title: music.title || music.name || '未知标题',
        artist: music.artist || '未知艺术家',
        url: music.url,
        cover: music.cover || music.picurl || '',
        originalUrl: music.url
      }))

      console.log(`🎵 准备下载 ${downloadList.length} 首音乐`)

      // 批量下载
      const results = await MusicDownloadService.downloadMusicBatch(downloadList, concurrency)

      const successCount = results.filter(r => r.localPath).length
      const failedCount = results.length - successCount

      return NextResponse.json({
        success: true,
        message: `下载完成: ${successCount} 成功, ${failedCount} 失败`,
        data: {
          total: results.length,
          success: successCount,
          failed: failedCount,
          results: results.map(r => ({
            id: r._id,
            title: r.title,
            artist: r.artist,
            success: !!r.localPath,
            localPath: r.localPath,
            coverLocalPath: r.coverLocalPath
          }))
        }
      })
    }

    if (action === 'download-selected' && musicIds && Array.isArray(musicIds)) {
      // 获取指定音乐数据
      const allMusic = await MusicCacheService.getMusicData()
      const selectedMusic = allMusic.filter(music =>
        musicIds.includes(music._id || music.id)
      )

      if (selectedMusic.length === 0) {
        return NextResponse.json({
          success: false,
          message: '未找到指定的音乐'
        }, { status: 404 })
      }

      // 转换为下载格式
      const downloadList = selectedMusic.map(music => ({
        _id: music._id || music.id || `music_${Date.now()}_${Math.random()}`,
        title: music.title || music.name || '未知标题',
        artist: music.artist || '未知艺术家',
        url: music.url,
        cover: music.cover || music.picurl || '',
        originalUrl: music.url
      }))

      // 批量下载
      const results = await MusicDownloadService.downloadMusicBatch(downloadList, concurrency)

      const successCount = results.filter(r => r.localPath).length
      const failedCount = results.length - successCount

      return NextResponse.json({
        success: true,
        message: `下载完成: ${successCount} 成功, ${failedCount} 失败`,
        data: {
          total: results.length,
          success: successCount,
          failed: failedCount,
          results: results.map(r => ({
            id: r._id,
            title: r.title,
            artist: r.artist,
            success: !!r.localPath,
            localPath: r.localPath,
            coverLocalPath: r.coverLocalPath
          }))
        }
      })
    }

    return NextResponse.json({
      success: false,
      message: '无效的操作类型'
    }, { status: 400 })

  } catch (error) {
    console.error('音乐下载失败:', error)
    return NextResponse.json({
      success: false,
      message: '音乐下载失败',
      error: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 })
  }
}

// GET /api/music/download - 获取下载状态和统计信息
export async function GET() {
  try {
    // 获取存储统计信息
    const stats = ServerMusicService.getStorageStats()

    // 获取本地文件列表
    const localFiles = ServerMusicService.getLocalFileDetails()

    return NextResponse.json({
      success: true,
      data: {
        stats,
        localFiles: localFiles.map(file => ({
          fileName: file.fileName,
          filePath: file.filePath,
          sizeMB: file.sizeMB
        }))
      }
    })

  } catch (error) {
    console.error('获取下载状态失败:', error)
    return NextResponse.json({
      success: false,
      message: '获取下载状态失败',
      error: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 })
  }
}

// DELETE /api/music/download - 清理无效文件
export async function DELETE() {
  try {
    await MusicDownloadService.cleanupInvalidFiles()

    const stats = MusicDownloadService.getStorageStats()

    return NextResponse.json({
      success: true,
      message: '清理完成',
      data: { stats }
    })

  } catch (error) {
    console.error('清理文件失败:', error)
    return NextResponse.json({
      success: false,
      message: '清理文件失败',
      error: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 })
  }
}
