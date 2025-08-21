// 通用API服务基类
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  [key: string]: any;
}

class BaseApiService {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  // 通用请求方法
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API请求错误 [${endpoint}]:`, error);
      throw error;
    }
  }

  // GET请求
  protected async get<T>(endpoint: string, params?: QueryParams): Promise<ApiResponse<T>> {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;

    return this.request<T>(url, { method: 'GET' });
  }

  // POST请求
  protected async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT请求
  protected async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE请求
  protected async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // PATCH请求
  protected async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
}

// 通用资源服务类
export class ResourceApiService<T = any> extends BaseApiService {
  private resourcePath: string;

  constructor(resourcePath: string) {
    super();
    this.resourcePath = resourcePath;
  }

  // 获取资源列表
  async getList(params?: QueryParams): Promise<ApiResponse<T[]>> {
    return this.get<T[]>(`/${this.resourcePath}`, params);
  }

  // 获取单个资源
  async getById(id: string): Promise<ApiResponse<T>> {
    return this.get<T>(`/${this.resourcePath}/${id}`);
  }

  // 创建资源
  async create(data: Partial<T>): Promise<ApiResponse<T>> {
    return this.post<T>(`/${this.resourcePath}`, data);
  }

  // 更新资源
  async update(id: string, data: Partial<T>): Promise<ApiResponse<T>> {
    return this.put<T>(`/${this.resourcePath}/${id}`, data);
  }

  // 部分更新资源
  async patch(id: string, data: Partial<T>): Promise<ApiResponse<T>> {
    return this.patch<T>(`/${this.resourcePath}/${id}`, data);
  }

  // 删除资源
  async delete(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/${this.resourcePath}/${id}`);
  }

  // 批量操作
  async batchDelete(ids: string[]): Promise<ApiResponse<void>> {
    return this.post<void>(`/${this.resourcePath}/batch-delete`, { ids });
  }

  // 搜索资源
  async search(query: string, params?: QueryParams): Promise<ApiResponse<T[]>> {
    return this.get<T[]>(`/${this.resourcePath}/search`, { ...params, q: query });
  }

  // 获取统计信息
  async getStats(): Promise<ApiResponse<any>> {
    return this.get<any>(`/${this.resourcePath}/stats`);
  }
}

export default BaseApiService;
