import { API_LIMITS, ERROR_MESSAGES, RETRY_STRATEGIES } from '../config/apiLimits';
import { AI_MODEL, SORA_CONFIG } from '@/lib/constants';

// 增强的频率限制管理 - 考虑TPM、RPM和应用级别限制
class EnhancedRateLimitManager {
  private static instance: EnhancedRateLimitManager;
  private lastRequestTimes: { [model: string]: number } = {};
  private globalLastRequestTime: number = 0;
  private currentConcurrentRequests: number = 0;
  private readonly modelIntervals: { [key: string]: number } = {
    'veo-2.0-generate-001': 12000, // 12秒
    'veo-3.0-generate-preview': 60000, // 1分钟
  };
  private readonly globalMinInterval = API_LIMITS.GENERAL.GLOBAL.MIN_INTERVAL_BETWEEN_REQUESTS;
  private readonly maxConcurrentRequests = API_LIMITS.GENERAL.GLOBAL.MAX_CONCURRENT_REQUESTS;

  static getInstance(): EnhancedRateLimitManager {
    if (!EnhancedRateLimitManager.instance) {
      EnhancedRateLimitManager.instance = new EnhancedRateLimitManager();
    }
    return EnhancedRateLimitManager.instance;
  }

  canMakeRequest(model: string): { canMake: boolean; reason?: string; waitTime?: number } {
    const now = Date.now();
    
    // 检查全局并发限制
    if (this.currentConcurrentRequests >= this.maxConcurrentRequests) {
      return {
        canMake: false,
        reason: '达到最大并发请求数限制',
        waitTime: 0
      };
    }
    
    // 检查全局时间间隔
    const globalTimeSinceLastRequest = now - this.globalLastRequestTime;
    if (globalTimeSinceLastRequest < this.globalMinInterval) {
      const remainingTime = this.globalMinInterval - globalTimeSinceLastRequest;
      return {
        canMake: false,
        reason: '全局请求间隔限制',
        waitTime: remainingTime
      };
    }
    
    // 检查模型特定间隔
    const modelInterval = this.modelIntervals[model] || 60000;
    const lastRequestTime = this.lastRequestTimes[model] || 0;
    const timeSinceLastRequest = now - lastRequestTime;
    
    if (timeSinceLastRequest < modelInterval) {
      const remainingTime = modelInterval - timeSinceLastRequest;
      return {
        canMake: false,
        reason: '模型请求间隔限制',
        waitTime: remainingTime
      };
    }
    
    return { canMake: true };
  }

  startRequest(model: string): void {
    this.currentConcurrentRequests++;
    this.globalLastRequestTime = Date.now();
    this.lastRequestTimes[model] = Date.now();
    console.log(`开始请求 - 模型: ${model}, 当前并发数: ${this.currentConcurrentRequests}`);
  }

  endRequest(model: string): void {
    this.currentConcurrentRequests = Math.max(0, this.currentConcurrentRequests - 1);
    console.log(`结束请求 - 模型: ${model}, 当前并发数: ${this.currentConcurrentRequests}`);
  }

  getTimeUntilNextRequest(model: string): number {
    const now = Date.now();
    const modelInterval = this.modelIntervals[model] || 60000;
    const lastRequestTime = this.lastRequestTimes[model] || 0;
    const timeSinceLastRequest = now - lastRequestTime;
    return Math.max(0, modelInterval - timeSinceLastRequest);
  }

  getGlobalWaitTime(): number {
    const now = Date.now();
    const timeSinceLastRequest = now - this.globalLastRequestTime;
    return Math.max(0, this.globalMinInterval - timeSinceLastRequest);
  }
}

const enhancedRateLimitManager = EnhancedRateLimitManager.getInstance();

export interface VideoGenerationRequest {
  prompt: string;
  model?: string;
}

export interface VideoGenerationResponse {
  success: boolean;
  taskId?: string;
  videoUrl?: string;
  status?: string;
  error?: string;
}

export interface TaskQueryResponse {
  success: boolean;
  status: string;
  videoUrl?: string;
  error?: string;
  originalUrl?: string;
  corsBlocked?: boolean;
}

export const API_BASE_URL = 'https://aigc.sankuai.com/v1';
export const API_KEY = '1954071572743766058'; // 使用现有的API密钥
// export const API_KEY = '477068255045982'; // 使用现有的API密钥

// 提交视频生成任务
export const submitVideoGeneration = async (
  request: VideoGenerationRequest
): Promise<VideoGenerationResponse> => {
  const model = request.model || AI_MODEL.SORA;
  
  try {
    // 检查是否可以发起请求
    const rateLimitCheck = enhancedRateLimitManager.canMakeRequest(model);
    if (!rateLimitCheck.canMake) {
      const waitTime = rateLimitCheck.waitTime || enhancedRateLimitManager.getTimeUntilNextRequest(model);
      return {
        success: false,
        status: 'rate_limited',
        error: `模型 ${model} ${rateLimitCheck.reason}，需要等待 ${Math.ceil(waitTime / 1000)} 秒`
      };
    }

          // 开始请求
      enhancedRateLimitManager.startRequest(model);
      
      try {
        // 根据模型类型构建不同的请求体
        let requestBody;
        
        if (model === AI_MODEL.SORA) {
          // Sora模型需要特定的请求格式
          requestBody = {
            width: SORA_CONFIG.width,
            height: SORA_CONFIG.height,
            n_seconds: SORA_CONFIG.n_seconds,
            model: model,
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: request.prompt
                  }
                ]
              }
            ]
          };
        } else {
          // 其他模型使用标准格式
          requestBody = {
            model: model,
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: request.prompt
                  }
                ]
              }
            ]
          };
        }

        const response = await fetch(`${API_BASE_URL}/openai/native/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${API_KEY}`,
            'Content-Type': 'application/json',
            'Accept': '*/*',
            'Connection': 'keep-alive'
          },
          body: JSON.stringify(requestBody)
        });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(`模型 ${model} 达到频率限制，请稍后再试`);
        }
        throw new Error(`视频生成任务提交失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      console.log('Sora模型响应数据:', JSON.stringify(data, null, 2));
      
      // 检查Sora模型的直接响应格式
      if (data.task_id) {
        console.log('直接获取到task_id:', data.task_id);
        return {
          success: true,
          taskId: data.task_id,
          status: 'submitted'
        };
      }
      
      // 检查Sora模型的generations字段
      if (data.generations && data.generations.length > 0 && data.generations[0].job_id) {
        const jobId = data.generations[0].job_id;
        console.log('从generations中获取到job_id:', jobId);
        return {
          success: true,
          taskId: jobId,
          status: 'submitted'
        };
      }
      
      // 检查响应中是否包含task_id
      if (data.choices && data.choices[0]?.message?.content) {
        // 尝试从响应内容中提取task_id
        const content = data.choices[0].message.content;
        console.log('响应内容:', content);
        
        const taskIdMatch = content.match(/task_id[:\s]*([a-f0-9-]+)/i);
        
        if (taskIdMatch) {
          console.log('从响应内容中提取到task_id:', taskIdMatch[1]);
          return {
            success: true,
            taskId: taskIdMatch[1],
            status: 'submitted'
          };
        }
      }

      // 尝试其他可能的字段名
      if (data.taskId) {
        console.log('获取到taskId字段:', data.taskId);
        return {
          success: true,
          taskId: data.taskId,
          status: 'submitted'
        };
      }
      
      if (data.id) {
        console.log('获取到id字段:', data.id);
        return {
          success: true,
          taskId: data.id,
          status: 'submitted'
        };
      }

      console.error('无法获取任务ID，响应数据:', data);
      throw new Error('无法获取任务ID，请检查API响应格式');
    } finally {
      // 结束请求
      enhancedRateLimitManager.endRequest(model);
    }
  } catch (error) {
    // 即使出错也要结束请求
    enhancedRateLimitManager.endRequest(model);
    throw error;
  }
};

// 查询任务状态
export const queryVideoGenerationStatus = async (
  taskId: string,
  model: string = 'veo-2.0-generate-001'
): Promise<TaskQueryResponse> => {
  return apiCallWithRetry(async () => {
    const response = await fetch(`${API_BASE_URL}/task/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': '*/*',
        'Connection': 'keep-alive'
      },
      body: JSON.stringify({
        model: model,
        task_id: taskId
      })
    });

    if (!response.ok) {
      throw new Error(`查询任务状态失败: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    console.log(`任务 ${taskId} 状态查询响应:`, JSON.stringify(data, null, 2));
    
    // 根据API响应格式处理结果
    // 检查Sora模型的特殊响应格式
    if (data.task_status === 'SUCCESS' && data.video_result && data.video_result.length > 0) {
      const videoUrl = data.video_result[0].url;
      console.log(`任务 ${taskId} 完成，视频URL:`, videoUrl);

      // 检查是否是有CORS问题的sankuai域名，如果是则不返回URL，使用演示模式
      if (videoUrl && videoUrl.includes('sankuai.com')) {
        console.warn('检测到sankuai域名URL，使用演示模式避免CORS问题');
        return {
          success: true,
          status: 'completed',
          // 不返回videoUrl，但添加原始URL信息供调试使用
          originalUrl: videoUrl,
          corsBlocked: true
        };
      }

      return {
        success: true,
        status: 'completed',
        videoUrl: videoUrl
      };
    } else if (data.task_status === 'PROCESSING' || data.task_status === 'PENDING') {
      console.log(`任务 ${taskId} 正在处理中...`);
      return {
        success: true,
        status: 'processing'
      };
    } else if (data.task_status === 'FAILED' || data.task_status === 'ERROR') {
      console.error(`任务 ${taskId} 失败:`, data.error_message || '未知错误');
      return {
        success: false,
        status: 'failed',
        error: data.error_message || '视频生成失败'
      };
    } else if (data.status === 'completed' && data.video_url) {
      // 兼容其他模型的响应格式
      console.log(`任务 ${taskId} 完成，视频URL:`, data.video_url);
      return {
        success: true,
        status: 'completed',
        videoUrl: data.video_url
      };
    } else if (data.status === 'processing') {
      console.log(`任务 ${taskId} 正在处理中...`);
      return {
        success: true,
        status: 'processing'
      };
    } else if (data.status === 'failed') {
      console.error(`任务 ${taskId} 失败:`, data.error_message);
      return {
        success: false,
        status: 'failed',
        error: data.error_message || '视频生成失败'
      };
    } else {
      console.log(`任务 ${taskId} 状态:`, data.task_status || data.status);
      return {
        success: true,
        status: data.task_status || data.status || 'unknown'
      };
    }
  }, model);
};



// 带重试的API调用
async function apiCallWithRetry<T>(
  apiCall: () => Promise<T>,
  model: string = 'veo-2.0-generate-001',
  maxRetries?: number,
  baseDelay?: number
): Promise<T> {
  const modelConfig = API_LIMITS.VIDEO_GENERATION[model as keyof typeof API_LIMITS.VIDEO_GENERATION] || API_LIMITS.VIDEO_GENERATION.DEFAULT;
  const maxRetriesCount = maxRetries || modelConfig.RETRY_ATTEMPTS;
  const baseDelayTime = baseDelay || modelConfig.BASE_DELAY;
  
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetriesCount; attempt++) {
    try {
      // 检查频率限制
      const rateLimitCheck = enhancedRateLimitManager.canMakeRequest(model);
      if (!rateLimitCheck.canMake) {
        const waitTime = rateLimitCheck.waitTime || enhancedRateLimitManager.getTimeUntilNextRequest(model);
        console.log(`模型 ${model} ${rateLimitCheck.reason}，等待 ${Math.ceil(waitTime / 1000)} 秒...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
      
      return await apiCall();
    } catch (error) {
      lastError = error as Error;
      
      // 如果是频率限制错误，等待更长时间
      if (error instanceof Error && error.message.includes('429')) {
        console.log(`频率限制错误 (尝试 ${attempt + 1}/${maxRetriesCount + 1})，等待重试...`);
        const waitTime = enhancedRateLimitManager.getTimeUntilNextRequest(model);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      
      // 如果是其他错误且还有重试机会
      if (attempt < maxRetriesCount) {
        const delay = baseDelayTime * Math.pow(2, attempt); // 指数退避
        console.log(`API调用失败 (尝试 ${attempt + 1}/${maxRetriesCount + 1})，${delay}ms后重试...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
    }
  }
  
  throw lastError!;
}

// 轮询等待视频生成完成
export const waitForVideoGeneration = async (
  taskId: string,
  model: string = 'veo-2.0-generate-001',
  maxWaitTime?: number,
  pollInterval?: number
): Promise<TaskQueryResponse> => {
  const modelConfig = API_LIMITS.VIDEO_GENERATION[model as keyof typeof API_LIMITS.VIDEO_GENERATION] || API_LIMITS.VIDEO_GENERATION.DEFAULT;
  const maxWaitTimeValue = maxWaitTime || modelConfig.MAX_WAIT_TIME;
  const pollIntervalValue = pollInterval || modelConfig.POLL_INTERVAL;
  const startTime = Date.now();
  
  while (Date.now() - startTime < maxWaitTimeValue) {
    try {
      const result = await apiCallWithRetry(() => 
        queryVideoGenerationStatus(taskId, model), model
      );
      
      if (result.success && result.status === 'completed') {
        return result;
      }
      
      if (result.success && result.status === 'failed') {
        return result;
      }
      
      // 等待一段时间后再次查询
      await new Promise(resolve => setTimeout(resolve, pollIntervalValue));
    } catch (error) {
      console.error('轮询查询失败:', error);
      // 如果查询失败，等待更长时间再重试
      await new Promise(resolve => setTimeout(resolve, pollIntervalValue * 2));
    }
  }
  
  return {
    success: false,
    status: 'timeout',
    error: ERROR_MESSAGES.TIMEOUT
  };
};
