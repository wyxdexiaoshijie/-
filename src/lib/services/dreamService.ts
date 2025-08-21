import { IDream } from '../models/Dream';

export interface DreamListParams {
  page?: number;
  limit?: number;
  search?: string;
  tag?: string;
}

export interface CreateDreamParams {
  title: string;
  images: string[];
  description: string;
  content: string;
  tags: string[];
  interpretation?: string;
  author: string;
  authorId: string;
}

export interface DreamListResponse {
  success: boolean;
  data: IDream[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DreamResponse {
  success: boolean;
  data: IDream;
  message?: string;
}

export class DreamService {
  private static baseUrl = '/api/dreams';

  // 获取梦境列表
  static async getDreams(params: DreamListParams = {}): Promise<DreamListResponse> {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.search) searchParams.append('search', params.search);
    if (params.tag) searchParams.append('tag', params.tag);

    const response = await fetch(`${this.baseUrl}?${searchParams.toString()}`);
    return response.json();
  }

  // 获取单个梦境详情
  static async getDream(id: string): Promise<DreamResponse> {
    const response = await fetch(`${this.baseUrl}/${id}`);
    return response.json();
  }

  // 创建新梦境
  static async createDream(dreamData: CreateDreamParams): Promise<DreamResponse> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dreamData),
    });
    return response.json();
  }

  // 更新梦境
  static async updateDream(id: string, dreamData: Partial<CreateDreamParams>): Promise<DreamResponse> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dreamData),
    });
    return response.json();
  }

  // 删除梦境
  static async deleteDream(id: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  }

  // 点赞/取消点赞梦境
  static async toggleLike(id: string, action: 'like' | 'unlike'): Promise<{ success: boolean; data: { likes: number }; message: string }> {
    const response = await fetch(`${this.baseUrl}/${id}/like`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action }),
    });
    return response.json();
  }
}
