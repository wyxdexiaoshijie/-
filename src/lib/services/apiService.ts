// API服务统一管理
import { ResourceApiService, ApiResponse, QueryParams } from './baseApiService';

// 定义数据类型
export interface Dream {
  _id: string;
  id: number;
  title: string;
  description: string;
  content: string;
  images: string[];
  tags: string[];
  author: string;
  authorId: {
    _id: string;
    username: string;
    avatar: string;
  };
  interpretation: string;
  isFollowing: boolean;
  likes: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  dreamCount: number;
  isVip: boolean;
  badges: string[];
  createdAt: string;
}
  
export interface Music {
  _id: string;
  title: string;
  artist: string;
  duration: string;
  cover: string;
  url: string;
  category: string;
  tags: string[];
  plays: number;
  likes: number;
  createdAt: string;
}

export interface SleepMaster {
  _id: string;
  name: string;
  avatar: string;
  rating: number;
  price: string;
  specialty: string;
  bio: string;
  online: boolean;
  totalSessions: number;
  experience: string;
  tags: string[];
  createdAt: string;
}

export interface Comment {
  _id: string;
  dreamId: string;
  userId: string;
  content: string;
  likes: number;
  replies: Array<{
    userId: string;
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
}

export interface TreeHoleMessage {
  _id: string;
  content: string;
  userId: string;
  anonymous: boolean;
  likes: number;
  replies: number;
  tags: string[];
  createdAt: string;
}

// 创建各种资源的API服务实例
class DreamApiService extends ResourceApiService<Dream> {
  constructor() {
    super('dreams');
  }

  // 梦境特有的方法
  async getDreams(params?: QueryParams & { tag?: string }): Promise<ApiResponse<{ dreams: Dream[] }>> {
    const response = await this.getList(params);
    return {
      ...response,
      data: { dreams: response.data || [] }
    };
  }

  async likeDream(id: string): Promise<ApiResponse<void>> {
    return this.post(`/dreams/${id}/like`);
  }

  async unlikeDream(id: string): Promise<ApiResponse<void>> {
    return this.post(`/dreams/${id}/unlike`);
  }

  async followAuthor(authorId: string): Promise<ApiResponse<void>> {
    return this.post(`/dreams/follow/${authorId}`);
  }

  async unfollowAuthor(authorId: string): Promise<ApiResponse<void>> {
    return this.post(`/dreams/unfollow/${authorId}`);
  }

  async getDreamsByTag(tag: string, params?: QueryParams): Promise<ApiResponse<Dream[]>> {
    return this.get(`/dreams/tag/${tag}`, params);
  }

  async getTrendingDreams(params?: QueryParams): Promise<ApiResponse<Dream[]>> {
    return this.get('/dreams/trending', params);
  }
}

class UserApiService extends ResourceApiService<User> {
  constructor() {
    super('users');
  }
    
  async login(credentials: { username: string; password: string }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.post('/users/login', credentials);
  }
    
  async register(userData: Partial<User> & { password: string }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.post('/users/register', userData);
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.get('/users/me');
  }

  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    return this.patch('/users/me', data);
  }

  async followUser(userId: string): Promise<ApiResponse<void>> {
    return this.post(`/users/${userId}/follow`);
  }

  async unfollowUser(userId: string): Promise<ApiResponse<void>> {
    return this.post(`/users/${userId}/unfollow`);
  }

  async getUserFollowers(userId: string, params?: QueryParams): Promise<ApiResponse<User[]>> {
    return this.get(`/users/${userId}/followers`, params);
  }

  async getUserFollowing(userId: string, params?: QueryParams): Promise<ApiResponse<User[]>> {
    return this.get(`/users/${userId}/following`, params);
  }
}
    
class MusicApiService extends ResourceApiService<Music> {
  constructor() {
    super('music');
  }

  async getMusicByCategory(category: string, params?: QueryParams): Promise<ApiResponse<Music[]>> {
    return this.get(`/music/category/${category}`, params);
  }

  async playMusic(id: string): Promise<ApiResponse<void>> {
    return this.post(`/music/${id}/play`);
  }
    
  async likeMusic(id: string): Promise<ApiResponse<void>> {
    return this.post(`/music/${id}/like`);
  }
    
  async unlikeMusic(id: string): Promise<ApiResponse<void>> {
    return this.post(`/music/${id}/unlike`);
  }

  async getFavoriteMusic(params?: QueryParams): Promise<ApiResponse<Music[]>> {
    return this.get('/music/favorites', params);
  }
}

class SleepMasterApiService extends ResourceApiService<SleepMaster> {
  constructor() {
    super('sleep-masters');
  }
    
  async getOnlineMasters(params?: QueryParams): Promise<ApiResponse<SleepMaster[]>> {
    return this.get('/sleep-masters/online', params);
  }
    
  async bookSession(masterId: string, sessionData: any): Promise<ApiResponse<any>> {
    return this.post(`/sleep-masters/${masterId}/book`, sessionData);
  }

  async rateMaster(masterId: string, rating: number, comment?: string): Promise<ApiResponse<void>> {
    return this.post(`/sleep-masters/${masterId}/rate`, { rating, comment });
  }

  async getMasterReviews(masterId: string, params?: QueryParams): Promise<ApiResponse<any[]>> {
    return this.get(`/sleep-masters/${masterId}/reviews`, params);
  }
}
    
class CommentApiService extends ResourceApiService<Comment> {
  constructor() {
    super('comments');
  }
    
  async getCommentsByDream(dreamId: string, params?: QueryParams): Promise<ApiResponse<Comment[]>> {
    return this.get(`/comments/dream/${dreamId}`, params);
  }

  async likeComment(id: string): Promise<ApiResponse<void>> {
    return this.post(`/comments/${id}/like`);
  }

  async replyToComment(id: string, content: string): Promise<ApiResponse<Comment>> {
    return this.post(`/comments/${id}/reply`, { content });
  }
}

class TreeHoleApiService extends ResourceApiService<TreeHoleMessage> {
  constructor() {
    super('tree-hole');
  }

  async getMessages(params?: QueryParams): Promise<ApiResponse<{ messages: TreeHoleMessage[] }>> {
    const response = await this.getList(params);
    return {
      ...response,
      data: { messages: response.data || [] }
    };
  }

  async postMessage(content: string, anonymous: boolean = true, tags?: string[]): Promise<ApiResponse<TreeHoleMessage>> {
    return this.create({ content, anonymous, tags });
  }

  async likeMessage(id: string): Promise<ApiResponse<void>> {
    return this.post(`/tree-hole/${id}/like`);
  }

  async replyToMessage(id: string, content: string): Promise<ApiResponse<void>> {
    return this.post(`/tree-hole/${id}/reply`, { content });
  }
}

// 导出API服务实例
export const dreamAPI = new DreamApiService();
export const userAPI = new UserApiService();
export const musicAPI = new MusicApiService();
export const sleepMasterAPI = new SleepMasterApiService();
export const commentAPI = new CommentApiService();
export const treeHoleAPI = new TreeHoleApiService();

// 导出类型和基类供其他地方使用
export { ResourceApiService };
export type { ApiResponse, QueryParams };
