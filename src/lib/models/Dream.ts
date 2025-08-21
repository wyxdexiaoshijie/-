import mongoose, { Schema, Document } from 'mongoose';

export interface IDream extends Document {
  title: string;
  images: string[];
  description: string;
  content: string;
  likes: number;
  comments: number;
  author: string;
  authorId: mongoose.Types.ObjectId;
  tags: string[];
  interpretation: string;
  isFollowing: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DreamSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  images: [{
    type: String,
    required: true
  }],
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  likes: {
    type: Number,
    default: 0
  },
  comments: {
    type: Number,
    default: 0
  },
  author: {
    type: String,
    required: true
  },
  authorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  interpretation: {
    type: String,
    maxlength: 1000
  },
  isFollowing: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// 创建索引
DreamSchema.index({ title: 'text', description: 'text', content: 'text' });
DreamSchema.index({ authorId: 1 });
DreamSchema.index({ tags: 1 });
DreamSchema.index({ createdAt: -1 });

export default mongoose.models.Dream || mongoose.model<IDream>('Dream', DreamSchema);
