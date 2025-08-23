import mongoose, { Schema, Document } from 'mongoose';

export interface IDreamVideo extends Document {
  userId: mongoose.Types.ObjectId;
  username: string;
  dreamContent: string;
  dreamTitle: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  status: "pending" | "generating" | "completed" | "failed";
  generationParams?: {
    model: string;
    prompt: string;
    duration?: number;
    resolution?: string;
  };
  errorMessage?: string;
  generationTime?: number; // 生成耗时（秒）
  fileSize?: number; // 文件大小（字节）
  duration?: number; // 视频时长（秒）
  tags: string[];
  isPublic: boolean;
  likes: number;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const DreamVideoSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: {
    type: String,
    required: true
  },
  dreamContent: {
    type: String,
    required: true,
    maxlength: 2000
  },
  dreamTitle: {
    type: String,
    required: true,
    maxlength: 100
  },
  videoUrl: {
    type: String
  },
  thumbnailUrl: {
    type: String
  },
  status: {
    type: String,
    enum: ["pending", "generating", "completed", "failed"],
    default: "pending"
  },
  generationParams: {
    model: {
      type: String,
      default: "sora"
    },
    prompt: {
      type: String,
      maxlength: 1000
    },
    duration: {
      type: Number,
      default: 10
    },
    resolution: {
      type: String,
      default: "1280x720"
    }
  },
  errorMessage: {
    type: String,
    maxlength: 500
  },
  generationTime: {
    type: Number,
    default: 0
  },
  fileSize: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  likes: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// 创建索引
DreamVideoSchema.index({ userId: 1 });
DreamVideoSchema.index({ status: 1 });
DreamVideoSchema.index({ createdAt: -1 });
DreamVideoSchema.index({ isPublic: 1 });
DreamVideoSchema.index({ tags: 1 });
DreamVideoSchema.index({ likes: -1 });
DreamVideoSchema.index({ views: -1 });

export default mongoose.models.DreamVideo || mongoose.model<IDreamVideo>('DreamVideo', DreamVideoSchema);
