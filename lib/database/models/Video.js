const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  // 基本信息
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },

  // 视频文件信息
  videoUrl: {
    type: String,
    required: true
  },
  thumbnailUrl: {
    type: String,
    required: true
  },
  duration: {
    type: String, // 格式: "8:30"
    required: true
  },
  fileSize: {
    type: Number, // 文件大小，单位：字节
  },
  resolution: {
    type: String, // 分辨率，如 "1920x1080"
    default: "1280x720"
  },
  format: {
    type: String, // 视频格式，如 "mp4", "webm"
    default: "mp4"
  },

  // 梦境相关信息
  dreamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dream',
    required: true
  },
  dreamTitle: {
    type: String,
    required: true
  },
  dreamDescription: {
    type: String
  },

  // 生成信息
  generationType: {
    type: String,
    enum: ['ai_generated', 'template_based', 'custom_upload'],
    default: 'ai_generated'
  },
  generationModel: {
    type: String, // AI模型名称，如 "stable-video-diffusion"
  },
  generationPrompt: {
    type: String // 生成视频时使用的提示词
  },
  generationParams: {
    type: mongoose.Schema.Types.Mixed // 生成参数，如风格、时长等
  },

  // 分类和标签
  category: {
    type: String,
    enum: ['梦境科普', '梦境还原', '象征解析', '心理分析', '冥想引导'],
    default: '梦境还原'
  },
  tags: [{
    type: String,
    trim: true
  }],

  // 用户信息
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    required: true
  },

  // 状态信息
  status: {
    type: String,
    enum: ['generating', 'completed', 'failed', 'processing'],
    default: 'generating'
  },
  isPublic: {
    type: Boolean,
    default: false // 是否公开显示
  },
  isApproved: {
    type: Boolean,
    default: false // 是否通过审核
  },

  // 统计信息
  viewCount: {
    type: Number,
    default: 0
  },
  likeCount: {
    type: Number,
    default: 0
  },
  shareCount: {
    type: Number,
    default: 0
  },

  // 技术信息
  processingTime: {
    type: Number // 生成耗时，单位：秒
  },
  errorMessage: {
    type: String // 生成失败时的错误信息
  },

  // 存储信息
  storageProvider: {
    type: String,
    enum: ['local', 'oss', 'cos', 's3'],
    default: 'oss'
  },
  storagePath: {
    type: String // 存储路径
  },

  // 时间戳
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date // 生成完成时间
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 索引
videoSchema.index({ userId: 1, createdAt: -1 });
videoSchema.index({ dreamId: 1 });
videoSchema.index({ status: 1 });
videoSchema.index({ category: 1, isPublic: 1, isApproved: 1 });
videoSchema.index({ tags: 1 });
videoSchema.index({ createdAt: -1 });

// 虚拟字段
videoSchema.virtual('isReady').get(function() {
  return this.status === 'completed' && this.videoUrl;
});

videoSchema.virtual('displayDuration').get(function() {
  return this.duration || '未知';
});

// 中间件
videoSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (this.status === 'completed' && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

// 静态方法
videoSchema.statics.findByDream = function(dreamId) {
  return this.find({ dreamId, status: 'completed' }).sort({ createdAt: -1 });
};

videoSchema.statics.findPublicVideos = function(category = null, limit = 10) {
  const query = { isPublic: true, isApproved: true, status: 'completed' };
  if (category) {
    query.category = category;
  }
  return this.find(query).sort({ createdAt: -1 }).limit(limit);
};

videoSchema.statics.findByUser = function(userId, limit = 20) {
  return this.find({ userId }).sort({ createdAt: -1 }).limit(limit);
};

// 实例方法
videoSchema.methods.incrementView = function() {
  this.viewCount += 1;
  return this.save();
};

videoSchema.methods.incrementLike = function() {
  this.likeCount += 1;
  return this.save();
};

videoSchema.methods.incrementShare = function() {
  this.shareCount += 1;
  return this.save();
};

videoSchema.methods.markAsCompleted = function(videoUrl, thumbnailUrl) {
  this.status = 'completed';
  this.videoUrl = videoUrl;
  this.thumbnailUrl = thumbnailUrl;
  this.completedAt = new Date();
  return this.save();
};

videoSchema.methods.markAsFailed = function(errorMessage) {
  this.status = 'failed';
  this.errorMessage = errorMessage;
  return this.save();
};

const Video = mongoose.model('Video', videoSchema);

module.exports = Video;
