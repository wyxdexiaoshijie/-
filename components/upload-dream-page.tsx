"use client"

import type React from "react"

import { useState } from "react"
import { ArrowLeft, Camera, Video } from "lucide-react"
import Image from "next/image"

interface UploadDreamPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function UploadDreamPage({ onBack, onNavigate }: UploadDreamPageProps) {
  const [dreamText, setDreamText] = useState("")
  const [selectedImages, setSelectedImages] = useState<string[]>([])
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)
  const [dreamTitle, setDreamTitle] = useState("")
  const [dreamTags, setDreamTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState("")

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      const newImages = Array.from(files).map((file) => URL.createObjectURL(file))
      setSelectedImages((prev) => [...prev, ...newImages].slice(0, 9)) // 最多9张图片
    }
  }

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedVideo(URL.createObjectURL(file))
    }
  }

  const addTag = () => {
    if (newTag.trim() && !dreamTags.includes(newTag.trim()) && dreamTags.length < 5) {
      setDreamTags((prev) => [...prev, newTag.trim()])
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setDreamTags((prev) => prev.filter((tag) => tag !== tagToRemove))
  }

  const handleSubmit = () => {
    if (!dreamTitle.trim() || !dreamText.trim()) {
      alert("请填写梦境标题和内容")
      return
    }

    // 模拟上传成功
    alert("梦境上传成功！")
    onBack()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">分享梦境</h1>
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          发布
        </button>
      </div>

      <div className="p-4 space-y-6">
        {/* 梦境标题 */}
        <div>
          <label className="block text-white font-medium mb-2">梦境标题</label>
          <input
            type="text"
            value={dreamTitle}
            onChange={(e) => setDreamTitle(e.target.value)}
            placeholder="给你的梦境起个标题..."
            className="w-full p-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={50}
          />
          <div className="text-right text-slate-400 text-sm mt-1">{dreamTitle.length}/50</div>
        </div>

        {/* 梦境内容 */}
        <div>
          <label className="block text-white font-medium mb-2">梦境描述</label>
          <textarea
            value={dreamText}
            onChange={(e) => setDreamText(e.target.value)}
            placeholder="详细描述你的梦境..."
            className="w-full h-32 p-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={500}
          />
          <div className="text-right text-slate-400 text-sm mt-1">{dreamText.length}/500</div>
        </div>

        {/* 媒体上传 */}
        <div>
          <label className="block text-white font-medium mb-2">添加媒体</label>
          <div className="flex space-x-3">
            <label className="flex-1 flex items-center justify-center p-4 bg-slate-800/30 border-2 border-dashed border-slate-600 rounded-xl hover:border-slate-500 transition-colors cursor-pointer">
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
              <div className="text-center">
                <Camera className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <span className="text-slate-300 text-sm">添加图片</span>
                <div className="text-slate-500 text-xs">最多9张</div>
              </div>
            </label>

            <label className="flex-1 flex items-center justify-center p-4 bg-slate-800/30 border-2 border-dashed border-slate-600 rounded-xl hover:border-slate-500 transition-colors cursor-pointer">
              <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
              <div className="text-center">
                <Video className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <span className="text-slate-300 text-sm">添加视频</span>
                <div className="text-slate-500 text-xs">单个视频</div>
              </div>
            </label>
          </div>
        </div>

        {/* 已选择的图片预览 */}
        {selectedImages.length > 0 && (
          <div>
            <label className="block text-white font-medium mb-2">已选择图片</label>
            <div className="grid grid-cols-3 gap-2">
              {selectedImages.map((image, index) => (
                <div key={index} className="relative">
                  <Image
                    src={image || "/placeholder.svg"}
                    alt={`梦境图片 ${index + 1}`}
                    width={100}
                    height={100}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <button
                    onClick={() => setSelectedImages((prev) => prev.filter((_, i) => i !== index))}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 已选择的视频预览 */}
        {selectedVideo && (
          <div>
            <label className="block text-white font-medium mb-2">已选择视频</label>
            <div className="relative">
              <video src={selectedVideo} className="w-full aspect-video rounded-lg" controls />
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* 标签 */}
        <div>
          <label className="block text-white font-medium mb-2">梦境标签</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {dreamTags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm flex items-center space-x-1"
              >
                <span>#{tag}</span>
                <button onClick={() => removeTag(tag)} className="text-blue-300 hover:text-red-400 transition-colors">
                  ×
                </button>
              </span>
            ))}
          </div>
          {dreamTags.length < 5 && (
            <div className="flex space-x-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="添加标签..."
                className="flex-1 p-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === "Enter" && addTag()}
                maxLength={10}
              />
              <button
                onClick={addTag}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                添加
              </button>
            </div>
          )}
          <div className="text-slate-400 text-sm mt-1">最多5个标签，每个标签最多10个字符</div>
        </div>

        {/* 推荐标签 */}
        <div>
          <label className="block text-white font-medium mb-2">推荐标签</label>
          <div className="flex flex-wrap gap-2">
            {["飞行梦", "追逐梦", "考试梦", "亲人梦", "动物梦", "水梦", "火梦", "奇幻梦"].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  if (!dreamTags.includes(tag) && dreamTags.length < 5) {
                    setDreamTags((prev) => [...prev, tag])
                  }
                }}
                className="px-3 py-1 bg-slate-700/50 text-slate-300 rounded-full text-sm hover:bg-slate-600/50 transition-colors"
                disabled={dreamTags.includes(tag) || dreamTags.length >= 5}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
