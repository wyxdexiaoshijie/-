"use client"

import { useState, useEffect } from 'react'
import { ArrowLeft, Download, Trash2, RefreshCw, Music, HardDrive, Cloud, CheckCircle, XCircle } from 'lucide-react'

interface MusicManagerPageProps {
  onBack: () => void
}

interface DownloadStats {
  totalFiles: number
  totalSize: number
  totalSizeMB: number
}

interface LocalFile {
  fileName: string
  filePath: string
  sizeMB: number
}

interface DownloadResult {
  id: string
  title: string
  artist: string
  success: boolean
  localPath?: string
  coverLocalPath?: string
}

export function MusicManagerPage({ onBack }: MusicManagerPageProps) {
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [stats, setStats] = useState<DownloadStats | null>(null)
  const [localFiles, setLocalFiles] = useState<LocalFile[]>([])
  const [downloadResults, setDownloadResults] = useState<DownloadResult[]>([])
  const [error, setError] = useState<string | null>(null)

  // 获取下载状态和统计信息
  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/music/download')
      const data = await response.json()

      if (data.success) {
        setStats(data.data.stats)
        setLocalFiles(data.data.localFiles)
      } else {
        setError(data.message || '获取状态失败')
      }
    } catch (err) {
      setError('获取状态失败')
      console.error('获取下载状态失败:', err)
    } finally {
      setLoading(false)
    }
  }

  // 下载所有音乐
  const downloadAllMusic = async () => {
    if (!confirm('确定要下载所有音乐到本地吗？这可能需要一些时间。')) {
      return
    }

    try {
      setDownloading(true)
      setError(null)
      setDownloadResults([])

      const response = await fetch('/api/music/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'download-all',
          concurrency: 3
        })
      })

      const data = await response.json()

      if (data.success) {
        setDownloadResults(data.data.results)
        await fetchStats() // 刷新统计信息
      } else {
        setError(data.message || '下载失败')
      }
    } catch (err) {
      setError('下载失败')
      console.error('下载音乐失败:', err)
    } finally {
      setDownloading(false)
    }
  }

  // 清理无效文件
  const cleanupFiles = async () => {
    if (!confirm('确定要清理无效文件吗？')) {
      return
    }

    try {
      setLoading(true)
      const response = await fetch('/api/music/download', {
        method: 'DELETE'
      })

      const data = await response.json()

      if (data.success) {
        await fetchStats() // 刷新统计信息
      } else {
        setError(data.message || '清理失败')
      }
    } catch (err) {
      setError('清理失败')
      console.error('清理文件失败:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">音乐资源管理</h1>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="p-2 hover:bg-slate-700/50 rounded-full transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 text-white ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="p-4 space-y-6">
        {/* 错误提示 */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400">{error}</span>
            </div>
          </div>
        )}

        {/* 统计信息 */}
        <div className="bg-slate-800/30 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
            <HardDrive className="w-6 h-6" />
            <span>存储统计</span>
          </h2>

          {stats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-700/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">{stats.totalFiles}</div>
                <div className="text-slate-300 text-sm">本地文件数</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-400">{stats.totalSizeMB} MB</div>
                <div className="text-slate-300 text-sm">总存储大小</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-400">
                  {stats.totalFiles > 0 ? (stats.totalSizeMB / stats.totalFiles).toFixed(1) : 0} MB
                </div>
                <div className="text-slate-300 text-sm">平均文件大小</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-slate-400">加载统计信息...</p>
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={downloadAllMusic}
            disabled={downloading || loading}
            className="flex items-center justify-center space-x-2 p-4 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 text-white rounded-xl transition-colors"
          >
            {downloading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>下载中...</span>
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                <span>下载所有音乐</span>
              </>
            )}
          </button>

          <button
            onClick={cleanupFiles}
            disabled={loading || downloading}
            className="flex items-center justify-center space-x-2 p-4 bg-red-500 hover:bg-red-600 disabled:bg-red-500/50 text-white rounded-xl transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            <span>清理无效文件</span>
          </button>
        </div>

        {/* 下载结果 */}
        {downloadResults.length > 0 && (
          <div className="bg-slate-800/30 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
              <Cloud className="w-6 h-6" />
              <span>下载结果</span>
            </h2>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {downloadResults.map((result, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="text-white font-medium">{result.title}</div>
                    <div className="text-slate-400 text-sm">{result.artist}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {result.success ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400" />
                    )}
                    <span className={`text-sm ${result.success ? 'text-green-400' : 'text-red-400'}`}>
                      {result.success ? '成功' : '失败'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-slate-700/20 rounded-lg">
              <div className="text-center text-slate-300">
                成功: {downloadResults.filter(r => r.success).length} /
                总计: {downloadResults.length}
              </div>
            </div>
          </div>
        )}

        {/* 本地文件列表 */}
        <div className="bg-slate-800/30 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
            <Music className="w-6 h-6" />
            <span>本地音乐文件</span>
          </h2>

          {localFiles.length > 0 ? (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {localFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="text-white font-medium">{file.fileName}</div>
                    <div className="text-slate-400 text-sm">{file.filePath}</div>
                  </div>
                  <div className="text-slate-300 text-sm">
                    {file.sizeMB} MB
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Music className="w-12 h-12 mx-auto mb-4 text-slate-500" />
              <p className="text-slate-400">暂无本地音乐文件</p>
              <p className="text-slate-500 text-sm mt-2">点击"下载所有音乐"开始下载</p>
            </div>
          )}
        </div>

        {/* 使用说明 */}
        <div className="bg-slate-800/30 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">使用说明</h2>
          <div className="text-slate-300 space-y-2 text-sm">
            <p>• <strong>下载所有音乐</strong>：将远程音乐资源下载到本地 <code className="bg-slate-700 px-1 rounded">public/music/</code> 目录</p>
            <p>• <strong>本地优先</strong>：系统会优先使用本地音乐文件，提高播放稳定性</p>
            <p>• <strong>自动封面</strong>：下载音乐时会同时下载封面图片到 <code className="bg-slate-700 px-1 rounded">public/music/covers/</code></p>
            <p>• <strong>清理功能</strong>：自动清理损坏或无效的音乐文件</p>
            <p>• <strong>文件格式</strong>：支持 MP3、WAV、M4A、OGG、FLAC 等格式</p>
          </div>
        </div>
      </div>
    </div>
  )
}
