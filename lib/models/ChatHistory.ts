import mongoose, { Schema, Document } from 'mongoose';

export interface IChatMessage {
  id: number;
  text: string;
  sender: "user" | "other";
  time: string;
  isStreaming?: boolean;
}

export interface IChatHistory extends Document {
  userId: mongoose.Types.ObjectId;
  username: string;
  chatType: "tree-hole" | "star-map" | "sleep-master";
  title: string;
  customChatId?: string; // 自定义聊天ID，用于关联特定的聊天会话
  messages: IChatMessage[];
  startTime: Date;
  endTime?: Date;
  duration?: number; // 聊天时长（秒）
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema: Schema = new Schema({
  id: {
    type: Number,
    required: true
  },
  text: {
    type: String,
    required: true,
    maxlength: 2000
  },
  sender: {
    type: String,
    enum: ["user", "other"],
    required: true
  },
  time: {
    type: String,
    required: true
  },
  isStreaming: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const ChatHistorySchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: {
    type: String,
    required: true
  },
  chatType: {
    type: String,
    enum: ["tree-hole", "star-map", "sleep-master"],
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  customChatId: {
    type: String,
    maxlength: 100,
    index: true // 添加索引以提高查询性能
  },
  messages: [ChatMessageSchema],
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date
  },
  duration: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// 创建索引
ChatHistorySchema.index({ userId: 1 });
ChatHistorySchema.index({ chatType: 1 });
ChatHistorySchema.index({ createdAt: -1 });
ChatHistorySchema.index({ startTime: -1 });

export default mongoose.models.ChatHistory || mongoose.model<IChatHistory>('ChatHistory', ChatHistorySchema);
