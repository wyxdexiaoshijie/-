// API服务统一管理

const API_BASE = '/api';

// 通用请求函数
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
}

// 梦境相关API
export const dreamAPI = {
  // 获取梦境列表
  getDreams: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    tag?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.tag) searchParams.append('tag', params.tag);
    
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/dreams?${queryString}` : '/dreams';
    
    return apiRequest(endpoint);
  },

  // 获取单个梦境详情
  getDream: async (id: string) => {
    return apiRequest(`/dreams/${id}`);
  },

  // 创建新梦境
  createDream: async (dreamData: {
    title: string;
    images?: string[];
    description: string;
    content: string;
    tags?: string[];
    interpretation?: string;
    author: string;
    authorId: string;
  }) => {
    return apiRequest('/dreams', {
      method: 'POST',
      body: JSON.stringify(dreamData),
    });
  },

  // 更新梦境
  updateDream: async (id: string, updateData: Partial<{
    title: string;
    description: string;
    content: string;
    tags: string[];
    interpretation: string;
  }>) => {
    return apiRequest(`/dreams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  },

  // 删除梦境
  deleteDream: async (id: string) => {
    return apiRequest(`/dreams/${id}`, {
      method: 'DELETE',
    });
  },

  // 点赞/取消点赞梦境
  likeDream: async (id: string, action: 'like' | 'unlike') => {
    return apiRequest(`/dreams/${id}/like`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
  },
};

// 评论相关API
export const commentAPI = {
  // 获取评论列表
  getComments: async (params: {
    dreamId: string;
    page?: number;
    limit?: number;
  }) => {
    const searchParams = new URLSearchParams();
    searchParams.append('dreamId', params.dreamId);
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    
    return apiRequest(`/comments?${searchParams.toString()}`);
  },

  // 创建新评论
  createComment: async (commentData: {
    content: string;
    user: string;
    userId: string;
    avatar: string;
    dreamId: string;
  }) => {
    return apiRequest('/comments', {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  },
};

// 用户相关API
export const userAPI = {
  // 获取用户列表
  getUsers: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/users?${queryString}` : '/users';
    
    return apiRequest(endpoint);
  },

  // 创建新用户
  createUser: async (userData: {
    username: string;
    email: string;
    avatar?: string;
  }) => {
    return apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
};

// 音乐相关API
export const musicAPI = {
  // 获取音乐列表
  getMusic: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.category) searchParams.append('category', params.category);
    if (params?.search) searchParams.append('search', params.search);
    
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/music?${queryString}` : '/music';
    
    return apiRequest(endpoint);
  },

  // 创建新音乐
  createMusic: async (musicData: {
    title: string;
    artist: string;
    duration: string;
    cover: string;
    url: string;
    category?: string;
  }) => {
    return apiRequest('/music', {
      method: 'POST',
      body: JSON.stringify(musicData),
    });
  },
};

// 助眠师相关API
export const sleepMasterAPI = {
  // 获取助眠师列表
  getSleepMasters: async (params?: {
    page?: number;
    limit?: number;
    online?: boolean;
    specialty?: string;
    search?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.online !== undefined) searchParams.append('online', params.online.toString());
    if (params?.specialty) searchParams.append('specialty', params.specialty);
    if (params?.search) searchParams.append('search', params.search);
    
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/sleep-masters?${queryString}` : '/sleep-masters';
    
    return apiRequest(endpoint);
  },

  // 创建新助眠师
  createSleepMaster: async (masterData: {
    name: string;
    avatar: string;
    rating?: number;
    price: string;
    specialty: string;
    description?: string;
    experience?: number;
    languages?: string[];
    availableTime?: string[];
  }) => {
    return apiRequest('/sleep-masters', {
      method: 'POST',
      body: JSON.stringify(masterData),
    });
  },
};

// 徽章相关API（从数据库获取）
export const badgeAPI = {
  // 获取徽章列表
  getBadges: async () => {
    // 徽章数据暂时从本地获取，后续可以创建API
    return [
      { id: 1, name: "梦境探索者", icon: "🔍", description: "解析了10个梦境", unlocked: true },
      { id: 2, name: "星空漫步者", icon: "⭐", description: "在星图中聊天100次", unlocked: true },
      { id: 3, name: "树洞倾听者", icon: "💝", description: "在树洞中分享50条秘密", unlocked: true },
      { id: 4, name: "音乐爱好者", icon: "🎵", description: "收听音乐累计10小时", unlocked: false },
      { id: 5, name: "社交达人", icon: "👥", description: "邀请10位好友加入", unlocked: false },
      { id: 6, name: "VIP会员", icon: "👑", description: "成为VIP会员", unlocked: true },
    ];
  },
};

// 导出所有API
export default {
  dream: dreamAPI,
  comment: commentAPI,
  user: userAPI,
  music: musicAPI,
  sleepMaster: sleepMasterAPI,
  badge: badgeAPI,
};
