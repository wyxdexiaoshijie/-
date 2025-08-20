import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  content: string;
  user: string;
  userId: mongoose.Types.ObjectId;
  avatar: string;
  dreamId: mongoose.Types.ObjectId;
  likes: number;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema: Schema = new Schema({
  content: {
    type: String,
    required: true,
    maxlength: 500
  },
  user: {
    type: String,
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  avatar: {
    type: String,
    required: true
  },
  dreamId: {
    type: Schema.Types.ObjectId,
    ref: 'Dream',
    required: true
  },
  likes: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// 创建索引
CommentSchema.index({ dreamId: 1 });
CommentSchema.index({ userId: 1 });
CommentSchema.index({ createdAt: -1 });

export default mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
