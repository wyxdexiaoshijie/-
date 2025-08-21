// 全局类型定义

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// 梦境相关类型
export interface Dream {
  _id: string;
  title: string;
  images: string[];
  description: string;
  content: string;
  likes: number;
  comments: number;
  author: string;
  authorId: User | string;
  tags: string[];
  interpretation: string;
  isFollowing: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDreamRequest {
  title: string;
  images: string[];
  description: string;
  content: string;
  tags: string[];
  interpretation?: string;
  author: string;
  authorId: string;
}

export interface UpdateDreamRequest {
  title?: string;
  images?: string[];
  description?: string;
  content?: string;
  tags?: string[];
  interpretation?: string;
}

// 用户相关类型
export interface User {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  isVIP: boolean;
  badges: Badge[] | string[];
  followers: User[] | string[];
  following: User[] | string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  avatar?: string;
}

// 评论相关类型
export interface Comment {
  _id: string;
  content: string;
  user: string;
  userId: User | string;
  avatar: string;
  dreamId: string;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentRequest {
  content: string;
  user: string;
  userId: string;
  avatar: string;
  dreamId: string;
}

// 音乐相关类型
export interface Music {
  _id: string;
  title: string;
  artist: string;
  duration: string;
  cover: string;
  url: string;
  category: string;
  playCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMusicRequest {
  title: string;
  artist: string;
  duration: string;
  cover: string;
  url: string;
  category?: string;
}

// 助眠师相关类型
export interface SleepMaster {
  _id: string;
  name: string;
  avatar: string;
  rating: number;
  price: string;
  specialty: string;
  online: boolean;
  description?: string;
  experience: number;
  languages: string[];
  availableTime: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateSleepMasterRequest {
  name: string;
  avatar: string;
  rating?: number;
  price: string;
  specialty: string;
  description?: string;
  experience?: number;
  languages?: string[];
  availableTime?: string[];
}

// 徽章相关类型
export interface Badge {
  _id: string;
  name: string;
  icon: string;
  description: string;
  requirement: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

// 查询参数类型
export interface DreamListParams {
  page?: number;
  limit?: number;
  search?: string;
  tag?: string;
}

export interface UserListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface MusicListParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
}

export interface SleepMasterListParams {
  page?: number;
  limit?: number;
  online?: boolean;
  specialty?: string;
  search?: string;
}

export interface CommentListParams {
  dreamId: string;
  page?: number;
  limit?: number;
}

// 点赞操作类型
export interface LikeRequest {
  action: 'like' | 'unlike';
}

// 响应类型
export interface DreamListResponse extends ApiResponse<Dream[]> {}
export interface DreamResponse extends ApiResponse<Dream> {}
export interface UserListResponse extends ApiResponse<User[]> {}
export interface UserResponse extends ApiResponse<User> {}
export interface CommentListResponse extends ApiResponse<Comment[]> {}
export interface CommentResponse extends ApiResponse<Comment> {}
export interface MusicListResponse extends ApiResponse<Music[]> {}
export interface MusicResponse extends ApiResponse<Music> {}
export interface SleepMasterListResponse extends ApiResponse<SleepMaster[]> {}
export interface SleepMasterResponse extends ApiResponse<SleepMaster> {}
export interface BadgeListResponse extends ApiResponse<Badge[]> {}
export interface BadgeResponse extends ApiResponse<Badge> {}

// 通用响应类型
export interface SuccessResponse {
  success: boolean;
  message: string;
}

export interface LikeResponse {
  success: boolean;
  data: { likes: number };
  message: string;
}
