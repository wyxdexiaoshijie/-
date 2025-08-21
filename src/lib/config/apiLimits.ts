// API限制配置
export const API_LIMITS = {
  // 视频生成API限制 - 简化为"请求一次，等待间隔"策略
  VIDEO_GENERATION: {
    // veo-2.0-generate-001 模型限制
    'veo-2.0-generate-001': {
      MIN_INTERVAL: 12000, // 12秒间隔 (每分钟5次 = 每12秒1次)
      POLL_INTERVAL: 10000,
      MAX_WAIT_TIME: 300000,
      RETRY_ATTEMPTS: 3,
      BASE_DELAY: 2000,
    },
    // veo-3.0-generate-preview 模型限制
    'veo-3.0-generate-preview': {
      MIN_INTERVAL: 60000, // 1分钟间隔 (每分钟1次)
      POLL_INTERVAL: 15000,
      MAX_WAIT_TIME: 300000,
      RETRY_ATTEMPTS: 3,
      BASE_DELAY: 3000,
    },
    // Sora模型限制
    'sora': {
      MIN_INTERVAL: 30000, // 30秒间隔 (每分钟2次)
      POLL_INTERVAL: 8000,  // 8秒轮询一次
      MAX_WAIT_TIME: 600000, // 10分钟最大等待时间
      RETRY_ATTEMPTS: 5,     // 更多重试次数
      BASE_DELAY: 2000,
    },
    // 默认配置
    DEFAULT: {
      MIN_INTERVAL: 60000, // 默认1分钟间隔
      POLL_INTERVAL: 12000,
      MAX_WAIT_TIME: 300000,
      RETRY_ATTEMPTS: 3,
      BASE_DELAY: 2500,
    }
  },
  
  // 通用API限制 - 考虑TPM和RPM
  GENERAL: {
    // 应用级别的限制
    APP_LEVEL: {
      MAX_REQUESTS_PER_MINUTE: 10, // 保守设置，避免TPM/RPM超限
      MAX_TOKENS_PER_MINUTE: 50000, // 假设的TPM限制
      RATE_LIMIT_WINDOW: 60000, // 1分钟
    },
    // 全局限制
    GLOBAL: {
      MAX_CONCURRENT_REQUESTS: 2, // 最多同时2个请求
      MIN_INTERVAL_BETWEEN_REQUESTS: 30000, // 全局最小30秒间隔
    }
  }
};

// 错误消息
export const ERROR_MESSAGES = {
  RATE_LIMIT: 'API请求频率过高，请稍后再试（间隔限制）',
  RATE_LIMIT_VEO2: 'veo-2.0模型需要等待12秒后才能发起新请求',
  RATE_LIMIT_VEO3: 'veo-3.0模型需要等待1分钟后才能发起新请求',
  TPM_LIMIT: 'TPM（每分钟令牌数）超限，请稍后再试',
  RPM_LIMIT: 'RPM（每分钟请求数）超限，请稍后再试',
  APP_LEVEL_LIMIT: '应用级别限制，请稍后再试',
  TIMEOUT: '请求超时，请稍后重试',
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  API_ERROR: 'API服务暂时不可用，请稍后重试',
  UNKNOWN_ERROR: '发生未知错误，请稍后重试'
};

// 重试策略
export const RETRY_STRATEGIES = {
  EXPONENTIAL_BACKOFF: {
    baseDelay: 1000,
    maxDelay: 30000,
    multiplier: 2,
  },
  
  LINEAR_BACKOFF: {
    baseDelay: 2000,
    maxDelay: 10000,
    increment: 1000,
  }
};
